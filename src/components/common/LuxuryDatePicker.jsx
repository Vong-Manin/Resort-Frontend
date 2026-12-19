'use client';

/**
 * Custom check-in / check-out range calendar picker.
 * Disables past dates, highlights the selected range, and shows night count.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { RESORT_TODAY_ISO, parseIsoDate, toIsoDate, formatShortDate } from '../../utils/helpers';

export function LuxuryDatePicker({ checkIn, checkOut, onChangeRange, checkInLabel, checkOutLabel, isDark }) {
  const [openField, setOpenField] = useState(null);
  const [viewMonth, setViewMonth] = useState(() => {
    const d = parseIsoDate(checkIn || RESORT_TODAY_ISO);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const containerRef = useRef(null);

  useEffect(() => {
    if (!openField) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenField(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpenField(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openField]);

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const diff = Math.round((parseIsoDate(checkOut) - parseIsoDate(checkIn)) / 86400000);
    return Math.max(1, diff);
  }, [checkIn, checkOut]);

  const monthDate = new Date(viewMonth.year, viewMonth.month, 1);
  const monthLabel = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const firstDayOffset = monthDate.getDay();
  const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();

  const shiftMonth = (delta) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleDaySelect = (iso) => {
    if (iso < RESORT_TODAY_ISO) return;
    if (openField === 'in' || !checkIn || (checkIn && checkOut && openField !== 'out')) {
      if (checkOut && iso < checkOut && openField === 'in') {
        onChangeRange(iso, checkOut);
        setOpenField('out');
      } else {
        const nextDay = parseIsoDate(iso);
        nextDay.setDate(nextDay.getDate() + 1);
        onChangeRange(iso, toIsoDate(nextDay));
        setOpenField('out');
      }
    } else if (openField === 'out') {
      if (iso <= checkIn) {
        const nextDay = parseIsoDate(iso);
        nextDay.setDate(nextDay.getDate() + 1);
        onChangeRange(iso, toIsoDate(nextDay));
      } else {
        onChangeRange(checkIn, iso);
      }
    }
  };

  const fieldTriggerClass = (active) =>
    `w-full h-11 px-3.5 rounded-xl border text-left flex items-center justify-between gap-2 text-sm font-mono-code transition-colors cursor-pointer ${
      active
        ? isDark
          ? 'bg-[#0b1215] border-[#d4b475] ring-2 ring-[#d4b475]/25 text-white'
          : 'bg-white border-[#c9a96e] ring-2 ring-[#c9a96e]/20 text-[#102A34]'
        : isDark
        ? 'bg-[#0b1215] border-white/15 text-slate-100 hover:border-[#c9a96e]/60'
        : 'bg-[#FAF8F5] border-[#DCD5C9] text-[#182026] hover:border-[#c9a96e]'
    }`;

  return (
    <div ref={containerRef} className="relative md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C89B4B] mb-1.5">
          {checkInLabel}
        </label>
        <button
          type="button"
          onClick={() => setOpenField((cur) => (cur === 'in' ? null : 'in'))}
          className={fieldTriggerClass(openField === 'in')}
        >
          <span className="truncate">{formatShortDate(checkIn)}</span>
          <CalendarDays className="w-4 h-4 text-[#C89B4B] shrink-0" />
        </button>
      </div>

      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C89B4B] mb-1.5">
          {checkOutLabel}
        </label>
        <button
          type="button"
          onClick={() => setOpenField((cur) => (cur === 'out' ? null : 'out'))}
          className={fieldTriggerClass(openField === 'out')}
        >
          <span className="truncate">{formatShortDate(checkOut)}</span>
          <CalendarDays className="w-4 h-4 text-[#C89B4B] shrink-0" />
        </button>
      </div>

      {openField && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 top-full mt-3 z-50 w-[calc(100vw-2rem)] sm:w-[348px] max-w-[calc(100vw-2rem)] rounded-2xl border p-4 sm:p-5 backdrop-blur-xl shadow-[0_24px_60px_rgba(15,23,42,0.2)] ${
            isDark
              ? 'bg-[#0f191e]/95 border-white/15 text-slate-100'
              : 'bg-white/95 border-stone-200/90 text-[#182026]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-500/15">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous Month"
              className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                isDark ? 'border-white/15 hover:border-[#d4b475] text-slate-200' : 'border-stone-200 hover:border-[#c9a96e] text-[#102A34]'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <div className="font-luxury text-xl font-semibold leading-none">{monthLabel}</div>
              <div className="text-[11px] opacity-65 mt-1">
                {openField === 'in' ? 'Select Check-In Date' : 'Select Check-Out Date'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next Month"
              className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                isDark ? 'border-white/15 hover:border-[#d4b475] text-slate-200' : 'border-stone-200 hover:border-[#c9a96e] text-[#102A34]'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider opacity-55 mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((wd) => (
              <div key={wd} className="py-1">{wd}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const dayNum = i + 1;
              const iso = toIsoDate(new Date(viewMonth.year, viewMonth.month, dayNum));
              const isPast = iso < RESORT_TODAY_ISO;
              const isToday = iso === RESORT_TODAY_ISO;
              const isStart = iso === checkIn;
              const isEnd = iso === checkOut;
              const isInRange = checkIn && checkOut && iso > checkIn && iso < checkOut;

              return (
                <div
                  key={iso}
                  className={`flex items-center justify-center py-0.5 ${
                    isInRange
                      ? 'bg-[#c9a96e]/15'
                      : isStart && checkOut && checkOut > checkIn
                      ? 'bg-gradient-to-r from-transparent via-[#c9a96e]/15 to-[#c9a96e]/15 rounded-l-full'
                      : isEnd && checkIn && checkOut > checkIn
                      ? 'bg-gradient-to-l from-transparent via-[#c9a96e]/15 to-[#c9a96e]/15 rounded-r-full'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    disabled={isPast}
                    onClick={() => handleDaySelect(iso)}
                    className={`w-9 h-9 rounded-full text-xs font-mono-code font-semibold flex items-center justify-center transition-all ${
                      isPast
                        ? 'opacity-25 cursor-not-allowed line-through'
                        : isStart || isEnd
                        ? isDark
                          ? 'bg-[#d4b475] text-[#0b1215] font-bold shadow-md cursor-pointer'
                          : 'bg-[#0b1215] text-white font-bold shadow-md cursor-pointer'
                        : isToday
                        ? 'ring-1 ring-[#c9a96e] text-[#c9a96e] hover:bg-[#c9a96e]/20 cursor-pointer'
                        : isDark
                        ? 'text-slate-100 hover:bg-white/10 cursor-pointer'
                        : 'text-[#182026] hover:bg-stone-100 cursor-pointer'
                    }`}
                  >
                    {dayNum}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-500/15 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full font-mono-code font-bold bg-[#c9a96e]/15 text-[#c9a96e]">
                {nights} {nights === 1 ? 'Night' : 'Nights'}
              </span>
              <span className="opacity-65 hidden sm:inline">
                {formatShortDate(checkIn).split(',')[0]} → {formatShortDate(checkOut).split(',')[0]}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpenField(null)}
              className="h-8 px-4 rounded-xl bg-[#102A34] hover:bg-[#19404F] dark:bg-[#d4b475] dark:hover:bg-[#e1c489] text-white dark:text-[#0b1215] text-xs font-bold cursor-pointer transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

