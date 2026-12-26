'use client';

/**
 * Modern two-month Check-In / Check-Out availability bar with live hover
 * range preview, quick stay presets, night counter, and guest selector.
 * Responsive layout:
 *   - Mobile (<640px): single column stack
 *   - Tablet (640px–1023px): balanced 2x2 grid (prevents CTA squishing)
 *   - Desktop (1024px+): 4 equal 3-col blocks inside 12-col bar
 */

// === SECTION 1: IMPORTS & DATE HELPERS ===
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  RESORT_TODAY_ISO,
  parseIsoDate,
  toIsoDate,
  addDaysIso,
} from '../../utils/helpers';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function diffNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(0, Math.round((end - start) / msPerDay));
}

function formatDisplayDate(iso) {
  if (!iso) return 'Select date';
  return parseIsoDate(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(toIsoDate(new Date(year, month, d)));
  }
  return cells;
}

// === SECTION 2: DATE RANGE PICKER COMPONENT ===
export function LuxuryDateRangePicker({ isDark, onSearch }) {
  // --- 2A. State & Refs ---
  const [checkIn, setCheckIn] = useState(RESORT_TODAY_ISO);
  const [checkOut, setCheckOut] = useState(() => addDaysIso(RESORT_TODAY_ISO, 2));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  // Active popover: 'dates' | 'guests' | null
  const [activePanel, setActivePanel] = useState(null);
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [hoverIso, setHoverIso] = useState(null);

  const [baseMonth, setBaseMonth] = useState(() => {
    const d = parseIsoDate(RESORT_TODAY_ISO);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const barRef = useRef(null);

  // --- 2B. Close Popover on Outside Click / Touch / Escape ---
  useEffect(() => {
    if (!activePanel) return;
    const onPointerDown = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setActivePanel(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActivePanel(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activePanel]);

  // --- 2C. Derived Calendar Months & Selection Handlers ---
  const months = useMemo(() => {
    const first = { year: baseMonth.year, month: baseMonth.month };
    const nextDate = new Date(baseMonth.year, baseMonth.month + 1, 1);
    const second = { year: nextDate.getFullYear(), month: nextDate.getMonth() };
    return [first, second].map((m) => ({
      ...m,
      label: new Date(m.year, m.month, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      cells: buildMonthGrid(m.year, m.month),
    }));
  }, [baseMonth]);

  const nights = diffNights(checkIn, checkOut);
  const totalGuests = adults + children;

  const shiftMonth = (delta) => {
    setBaseMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleDayClick = (iso) => {
    if (iso < RESORT_TODAY_ISO) return;
    if (!selectingEnd || !checkIn || iso <= checkIn) {
      setCheckIn(iso);
      setCheckOut('');
      setSelectingEnd(true);
    } else {
      setCheckOut(iso);
      setSelectingEnd(false);
      setHoverIso(null);
    }
  };

  const applyPreset = (startOffset, stayNights) => {
    const start = addDaysIso(RESORT_TODAY_ISO, startOffset);
    const end = addDaysIso(start, stayNights);
    setCheckIn(start);
    setCheckOut(end);
    setSelectingEnd(false);
    setHoverIso(null);
  };

  const effectiveEnd =
    checkOut || (selectingEnd && hoverIso && hoverIso > checkIn ? hoverIso : '');

  const handleSubmit = () => {
    const finalOut = checkOut || addDaysIso(checkIn, 1);
    if (!checkOut) setCheckOut(finalOut);
    setActivePanel(null);
    onSearch?.({
      checkIn,
      checkOut: finalOut,
      adults,
      children,
      nights: diffNights(checkIn, finalOut),
    });
  };

  // === SECTION 3: RENDER BAR & POPOVERS ===
  return (
    <div ref={barRef} className="relative z-40">
      {/* --- 3A. Responsive Availability Bar (1-col Mobile | 2x2 Tablet | 4-col Desktop) --- */}
      <div
        className={`rounded-3xl border p-2.5 sm:p-3 transition-all duration-300 ${
          isDark
            ? 'bg-[#111c21]/95 backdrop-blur-xl border-white/12 shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
            : 'bg-white/95 backdrop-blur-xl border-stone-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.10)]'
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 items-center">
          {/* Check-In trigger */}
          <button
            type="button"
            onClick={() => {
              setActivePanel(activePanel === 'dates' ? null : 'dates');
              setSelectingEnd(false);
            }}
            className={`lg:col-span-3 flex items-center gap-3 px-3.5 sm:px-4 py-3 rounded-2xl text-left transition-colors cursor-pointer ${
              activePanel === 'dates' && !selectingEnd
                ? isDark
                  ? 'bg-[#C89B4B]/15 ring-1 ring-[#C89B4B]/60'
                  : 'bg-[#F8F3EA] ring-1 ring-[#C89B4B]/60'
                : isDark
                ? 'hover:bg-white/5'
                : 'hover:bg-[#FAF8F5]'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-65">
                Check-In
              </div>
              <div className="text-sm font-bold truncate mt-0.5">
                {formatDisplayDate(checkIn)}
              </div>
            </div>
          </button>

          {/* Check-Out trigger + live nights badge */}
          <button
            type="button"
            onClick={() => {
              setActivePanel('dates');
              setSelectingEnd(true);
            }}
            className={`lg:col-span-3 flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 rounded-2xl text-left transition-colors cursor-pointer ${
              activePanel === 'dates' && selectingEnd
                ? isDark
                  ? 'bg-[#C89B4B]/15 ring-1 ring-[#C89B4B]/60'
                  : 'bg-[#F8F3EA] ring-1 ring-[#C89B4B]/60'
                : isDark
                ? 'hover:bg-white/5'
                : 'hover:bg-[#FAF8F5]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0">
                <CalendarDays className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-65">
                  Check-Out
                </div>
                <div className="text-sm font-bold truncate mt-0.5">
                  {checkOut ? formatDisplayDate(checkOut) : 'Choose departure'}
                </div>
              </div>
            </div>

            {nights > 0 && (
              <span className="px-2 py-1 rounded-full bg-[#102A34] dark:bg-[#C89B4B]/20 text-[#F1D399] text-[10px] sm:text-[11px] font-mono-code font-bold whitespace-nowrap shrink-0">
                {nights}N
              </span>
            )}
          </button>

          {/* Guests trigger */}
          <button
            type="button"
            onClick={() => setActivePanel(activePanel === 'guests' ? null : 'guests')}
            className={`lg:col-span-3 flex items-center gap-3 px-3.5 sm:px-4 py-3 rounded-2xl text-left transition-colors cursor-pointer ${
              activePanel === 'guests'
                ? isDark
                  ? 'bg-[#C89B4B]/15 ring-1 ring-[#C89B4B]/60'
                  : 'bg-[#F8F3EA] ring-1 ring-[#C89B4B]/60'
                : isDark
                ? 'hover:bg-white/5'
                : 'hover:bg-[#FAF8F5]'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-65">
                Guests
              </div>
              <div className="text-sm font-bold truncate mt-0.5">
                {totalGuests} {totalGuests === 1 ? 'Guest' : 'Guests'}
                {children > 0 ? ` · ${children} Child` : ''}
              </div>
            </div>
          </button>

          {/* Search CTA (full width on Mobile, half on Tablet, 3-col on Desktop) */}
          <div className="lg:col-span-3">
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full h-12 sm:h-14 px-4 rounded-2xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>Check Availability</span>
            </button>
          </div>
        </div>
      </div>

      {/* --- 3B. Two-Month Calendar Popover (Scroll-safe on small screens) --- */}
      {activePanel === 'dates' && (
        <div
          className={`absolute left-0 right-0 mt-3 rounded-3xl border p-3.5 sm:p-6 shadow-2xl z-50 max-h-[80vh] overflow-y-auto ${
            isDark
              ? 'bg-[#0f1a20] border-white/15 text-slate-100'
              : 'bg-white border-stone-200 text-[#182026]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 sm:mb-5 border-b border-slate-500/15">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C89B4B] mr-1">
                <Sparkles className="w-3.5 h-3.5" /> Quick Stay
              </span>
              {[
                { label: 'Tonight (1N)', offset: 0, span: 1 },
                { label: 'Weekend (2N)', offset: 1, span: 2 },
                { label: '3-Night Escape', offset: 2, span: 3 },
                { label: '5-Night Retreat', offset: 3, span: 5 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.offset, p.span)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#16242c] border-white/10 hover:border-[#C89B4B] text-slate-200'
                      : 'bg-[#FAF8F5] border-stone-200 hover:border-[#C89B4B] text-[#102A34]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                  isDark ? 'border-white/15 hover:border-[#C89B4B]' : 'border-stone-200 hover:border-[#C89B4B]'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                  isDark ? 'border-white/15 hover:border-[#C89B4B]' : 'border-stone-200 hover:border-[#C89B4B]'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Close calendar"
                onClick={() => setActivePanel(null)}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center cursor-pointer ml-0.5 ${
                  isDark ? 'hover:bg-white/10' : 'hover:bg-stone-100'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {months.map((m, mIdx) => (
              <div key={m.label} className={mIdx === 1 ? 'hidden md:block' : ''}>
                <div className="font-luxury text-lg sm:text-xl font-semibold text-center mb-3">
                  {m.label}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {WEEKDAYS.map((wd) => (
                    <div key={wd} className="text-[11px] font-bold uppercase tracking-wider opacity-50 py-1">
                      {wd}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-y-1">
                  {m.cells.map((iso, idx) => {
                    if (!iso) return <div key={`empty-${idx}`} className="h-9 sm:h-10" />;

                    const disabled = iso < RESORT_TODAY_ISO;
                    const isStart = iso === checkIn;
                    const isEnd = iso === effectiveEnd;
                    const inRange = checkIn && effectiveEnd && iso > checkIn && iso < effectiveEnd;
                    const dayNum = Number(iso.slice(-2));

                    return (
                      <div
                        key={iso}
                        className={`relative h-9 sm:h-10 flex items-center justify-center ${
                          inRange ? (isDark ? 'bg-[#C89B4B]/20' : 'bg-[#F4EFE6]') : ''
                        } ${isStart && effectiveEnd ? 'rounded-l-full' : ''} ${
                          isEnd ? 'rounded-r-full' : ''
                        }`}
                      >
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => handleDayClick(iso)}
                          onMouseEnter={() => selectingEnd && !disabled && setHoverIso(iso)}
                          onMouseLeave={() => selectingEnd && setHoverIso(null)}
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full text-xs font-mono-code font-semibold transition-all ${
                            disabled
                              ? 'opacity-25 cursor-not-allowed'
                              : isStart || isEnd
                              ? 'bg-[#102A34] dark:bg-[#C89B4B] text-white dark:text-[#091217] font-bold shadow-md scale-105 cursor-pointer'
                              : inRange
                              ? 'text-[#102A34] dark:text-[#F1D399] hover:bg-[#C89B4B]/30 cursor-pointer'
                              : 'hover:bg-[#C89B4B]/20 cursor-pointer'
                          }`}
                        >
                          {dayNum}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs opacity-80">
              {selectingEnd ? (
                <span>Select your check-out date to complete your stay range.</span>
              ) : (
                <span>
                  Selected:{' '}
                  <strong className="text-[#C89B4B]">
                    {formatDisplayDate(checkIn)} → {formatDisplayDate(checkOut)}
                  </strong>{' '}
                  ({nights} {nights === 1 ? 'night' : 'nights'})
                </span>
              )}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => applyPreset(0, 2)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold opacity-75 hover:opacity-100 cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                className="px-5 py-2 rounded-xl bg-[#102A34] dark:bg-[#C89B4B] text-white dark:text-[#091217] text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- 3C. Guests Selector Popover --- */}
      {activePanel === 'guests' && (
        <div
          className={`absolute left-0 right-0 sm:left-auto sm:right-0 mt-3 w-full sm:w-80 rounded-3xl border p-5 shadow-2xl z-50 space-y-4 ${
            isDark
              ? 'bg-[#0f1a20] border-white/15 text-slate-100'
              : 'bg-white border-stone-200 text-[#182026]'
          }`}
        >
          {[
            { label: 'Adults', sub: 'Ages 13 or above', value: adults, min: 1, max: 6, set: setAdults },
            { label: 'Children', sub: 'Ages 2–12', value: children, min: 0, max: 4, set: setChildren },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold">{row.label}</div>
                <div className="text-[11px] opacity-65">{row.sub}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => row.set((v) => Math.max(row.min, v - 1))}
                  disabled={row.value <= row.min}
                  className="w-8 h-8 rounded-full border border-slate-500/25 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label={row.label}
                  value={row.value}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    if (!digits) {
                      row.set(row.min);
                      return;
                    }
                    const parsed = parseInt(digits, 10);
                    row.set(Math.min(row.max, Math.max(row.min, parsed)));
                  }}
                  className={`w-10 h-8 rounded-lg border text-center font-mono-code text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#C89B4B]/60 ${
                    isDark
                      ? 'bg-[#16242c] border-white/15 text-white'
                      : 'bg-[#FAF8F5] border-stone-200 text-[#182026]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => row.set((v) => Math.min(row.max, v + 1))}
                  disabled={row.value >= row.max}
                  className="w-8 h-8 rounded-full border border-slate-500/25 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setActivePanel(null)}
            className="w-full h-10 rounded-xl bg-[#102A34] dark:bg-[#C89B4B] text-white dark:text-[#091217] text-xs font-bold cursor-pointer"
          >
            Apply Guests
          </button>
        </div>
      )}
    </div>
  );
}