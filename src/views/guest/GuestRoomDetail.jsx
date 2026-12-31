'use client';

/**
 * src/views/guest/GuestRoomDetail.jsx
 * --------------------------------------------------------------------------
 * Reviewer Overview:
 * Single-suite detail view with photo carousel, fullscreen lightbox, amenities,
 * dynamic availability blocking, and a sticky stay-cost estimator sidebar.
 *
 * Key Details:
 *   - Uses `RESORT_TODAY_ISO` and `addDaysIso()` instead of hardcoded dates.
 *   - Treats both `available` and `clean` statuses as bookable to stay synced
 *     with `suitesConfig.js` and `ShowcaseCards.jsx`.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React, { useState, useEffect } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import {
  RESORT_TODAY_ISO,
  addDaysIso,
  formatMoney,
} from '../../utils/helpers';
import { LuxuryTierBadge, StatusBadge } from '../../components/common/UIPrimitives';

// === SECTION 2: MAIN COMPONENT ===
export function GuestRoomDetail({ room, isDark, currency, onBack, onReserve }) {
  // Defensive array checks so missing API fields never throw runtime errors
  const gallery = Array.isArray(room?.gallery) && room.gallery.length > 0 ? room.gallery : [];
  const amenities = Array.isArray(room?.amenities) ? room.amenities : [];
  const galleryLength = gallery.length;

  // --- Gallery, lightbox & estimator form state ---
  const [imgIdx, setImgIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  // Dynamic local dates prevent expired hardcoded defaults over time
  const [checkIn, setCheckIn] = useState(RESORT_TODAY_ISO);
  const [checkOut, setCheckOut] = useState(addDaysIso(RESORT_TODAY_ISO, 2));
  const [guests, setGuests] = useState(Math.min(2, Number(room?.capacity || 2)));

  // Minimum 1 night prevents zero/negative totals if dates match
  const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000) || 1);

  // Clamp carousel index safely in case a different room has fewer photos
  const safeIdx = galleryLength > 0 ? Math.min(imgIdx, galleryLength - 1) : 0;
  const currentImg = gallery[safeIdx] || null;
  const roomPrice = Number(room?.price ?? room?.price_per_night ?? 0);
  const maxCapacity = Number(room?.capacity || 2);

  // --- Real DB status check (matches Available Only filter & SuiteCard) ---
  // Why: Prevents guests from clicking Reserve on Dirty, Maintenance, or Occupied rooms
  const normalizedStatus = String(room?.status || 'Available').toLowerCase();
  const isAvailable = normalizedStatus === 'available' || normalizedStatus === 'clean';
  const unavailableLabel =
    normalizedStatus === 'dirty'
      ? 'Currently Cleaning — Unavailable'
      : normalizedStatus === 'maintenance'
        ? 'Under Maintenance — Unavailable'
        : normalizedStatus === 'occupied' || normalizedStatus === 'booked'
          ? 'Currently Occupied — Unavailable'
          : 'Currently Unavailable';

  // === SECTION 3: SIDE EFFECTS ===

  // Reset image slider back to cover photo whenever the user inspects a new suite
  useEffect(() => {
    setImgIdx(0);
  }, [room?.id]);

  // Keyboard navigation (ArrowLeft / ArrowRight for photos, Escape to close lightbox)
  useEffect(() => {
    const onKey = (e) => {
      if (galleryLength > 1) {
        if (e.key === 'ArrowRight') setImgIdx((i) => (i + 1) % galleryLength);
        if (e.key === 'ArrowLeft') setImgIdx((i) => (i - 1 + galleryLength) % galleryLength);
      }
      if (e.key === 'Escape') setLightbox(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [galleryLength]);

  // Guard clause if navigated without a selected room
  if (!room) return null;

  // === SECTION 4: RENDER ===
  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C89B4B] cursor-pointer">
        <ChevronLeft className="w-4 h-4" /> Back to Suites
      </button>

      {/* --- 4A. Hero Gallery Carousel & Thumbnail Strip --- */}
      {galleryLength > 0 && (
        <>
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[4/3] sm:aspect-[16/9] bg-black">
            {/* Horizontal track shifted via CSS translateX for smooth GPU-accelerated slides */}
            <div
              className="flex h-full transition-transform duration-700"
              style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)', transform: `translateX(-${safeIdx * 100}%)` }}
            >
              {gallery.map((g, i) => (
                <img
                  key={i}
                  src={g?.url || null}
                  alt={g?.label || room.name}
                  className="w-full h-full object-cover shrink-0"
                />
              ))}
            </div>
            <span className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-black/65 backdrop-blur text-white text-[11px] sm:text-xs font-semibold">
              {currentImg?.label || room.name} · {safeIdx + 1} / {galleryLength}
            </span>
            <button
              type="button"
              onClick={() => setLightbox(true)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 h-8 sm:h-9 px-3 sm:px-3.5 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur text-white text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" /> Fullscreen Tour
            </button>
            {galleryLength > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setImgIdx((i) => (i - 1 + galleryLength) % galleryLength)}
                  className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/55 hover:bg-[#C89B4B] hover:text-[#091217] text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setImgIdx((i) => (i + 1) % galleryLength)}
                  className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/55 hover:bg-[#C89B4B] hover:text-[#091217] text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </>
            )}
          </div>

          {galleryLength > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
              {gallery.map((g, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  className={`relative rounded-xl sm:rounded-2xl overflow-hidden aspect-[16/10] border-2 cursor-pointer transition-all ${
                    safeIdx === i ? 'border-[#C89B4B] scale-[1.02]' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={g?.url || null} alt={g?.label || room.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* --- 4B. Two-Column Details (Left) & Sticky Estimator Sidebar (Right) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        <div className="lg:col-span-8 space-y-5 sm:space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <LuxuryTierBadge tier={room.tier} label={room.badge} />
              <span className="text-xs font-mono-code opacity-70">Suite {room.number || room.code}</span>
            </div>
            <h1 className="font-luxury text-3xl sm:text-5xl font-semibold leading-tight">{room.name}</h1>
            <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>{room.description}</p>
          </div>

          {/* Core suite specifications */}
          <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 p-4 sm:p-5 rounded-2xl border ${isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#E5DFD5]'}`}>
            <div><div className="text-[11px] sm:text-xs opacity-60">Suite Area</div><div className="font-bold text-sm sm:text-base mt-0.5">{room.size} m²</div></div>
            <div><div className="text-[11px] sm:text-xs opacity-60">Bedding</div><div className="font-bold text-sm sm:text-base mt-0.5">{room.bed}</div></div>
            <div><div className="text-[11px] sm:text-xs opacity-60">Max Guests</div><div className="font-bold text-sm sm:text-base mt-0.5">{maxCapacity} Guests</div></div>
            <div><div className="text-[11px] sm:text-xs opacity-60">View</div><div className="font-bold text-sm sm:text-base mt-0.5">{room.view}</div></div>
          </div>

          {/* Included amenities list from room JSON/array */}
          {amenities.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-luxury text-xl sm:text-2xl font-semibold">Included Amenities</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
                {amenities.map((a) => (
                  <div key={a} className={`px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border text-xs sm:text-sm flex items-center gap-2 ${isDark ? 'bg-[#111c21] border-white/[0.08]' : 'bg-white border-[#E5DFD5]'}`}>
                    <Check className="w-4 h-4 text-[#C89B4B] shrink-0" /> {a}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Stay Price Estimator & Status-Locked Reserve CTA */}
        <div className="lg:col-span-4">
          <div className={`lg:sticky lg:top-24 p-5 sm:p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#E5DFD5] shadow-lg'}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="font-mono-code text-2xl font-bold text-[#C89B4B]">{formatMoney(roomPrice, currency)}</span>
                <span className="text-xs opacity-65"> / night</span>
              </div>
              <StatusBadge status={room.status} isDark={isDark} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase opacity-70">Check-In</label>
                <input
                  type="date"
                  value={checkIn}
                  min={RESORT_TODAY_ISO}
                  onChange={(e) => {
                    const nextIn = e.target.value;
                    setCheckIn(nextIn);
                    // Automatically push check-out forward 1 day if it would precede check-in
                    if (checkOut <= nextIn) setCheckOut(addDaysIso(nextIn, 1));
                  }}
                  className={`w-full h-10 px-3 mt-1 rounded-xl border text-xs font-mono-code ${isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'}`}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase opacity-70">Check-Out</label>
                <input
                  type="date"
                  value={checkOut}
                  min={addDaysIso(checkIn, 1)}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className={`w-full h-10 px-3 mt-1 rounded-xl border text-xs font-mono-code ${isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'}`}
                />
              </div>
            </div>

            {/* Guest count stepper clamped between 1 and suite `maxCapacity` */}
            <div>
              <label className="text-[11px] font-bold uppercase opacity-70">Guests (Max {maxCapacity})</label>
              <div className="flex items-center justify-between h-11 px-4 mt-1 rounded-xl border border-slate-500/20">
                <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="p-1 cursor-pointer"><Minus className="w-4 h-4" /></button>
                <span className="text-sm font-bold">{guests} Guest{guests > 1 ? 's' : ''}</span>
                <button type="button" onClick={() => setGuests((g) => Math.min(maxCapacity, g + 1))} className="p-1 cursor-pointer"><Plus className="w-4 h-4" /></button>
              </div>
            </div>

            {/* Estimated pricing summary including 10% Coastal VAT */}
            <div className="pt-3 border-t border-slate-500/15 space-y-1.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="opacity-70">{nights} nights × {formatMoney(roomPrice, currency)}</span>
                <span className="font-mono-code font-semibold shrink-0">{formatMoney(nights * roomPrice, currency)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="opacity-70">10% Coastal VAT</span>
                <span className="font-mono-code shrink-0">{formatMoney(nights * roomPrice * 0.1, currency)}</span>
              </div>
              <div className="flex justify-between gap-2 font-bold text-base pt-2 border-t border-slate-500/15">
                <span>Estimated Total</span>
                <span className="font-mono-code text-[#C89B4B] shrink-0">{formatMoney(nights * roomPrice * 1.1, currency)}</span>
              </div>
            </div>

            {/* Disabled when suite status is not `Available` or `Clean` */}
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => isAvailable && onReserve(room, checkIn, checkOut, guests)}
              className={`w-full h-12 rounded-xl text-sm font-bold transition-colors ${
                isAvailable
                  ? 'bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] cursor-pointer'
                  : 'bg-slate-400/30 text-slate-500 dark:text-slate-400 cursor-not-allowed'
              }`}
            >
              {isAvailable ? 'Reserve This Suite →' : unavailableLabel}
            </button>
          </div>
        </div>
      </div>

      {/* --- 4C. Fullscreen Lightbox Overlay --- */}
      {lightbox && galleryLength > 0 && (
        <div onClick={() => setLightbox(false)} className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-3 sm:p-4">
          {/* stopPropagation prevents clicks inside the viewer from dismissing the overlay */}
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-5xl w-full space-y-3">
            <div className="flex justify-between items-center text-white text-xs sm:text-sm gap-2">
              <span className="font-semibold truncate">{room.name} — {currentImg?.label || room.name} ({safeIdx + 1}/{galleryLength})</span>
              <button type="button" onClick={() => setLightbox(false)} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center cursor-pointer shrink-0"><X className="w-5 h-5" /></button>
            </div>
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/9] bg-black">
              <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${safeIdx * 100}%)` }}>
                {gallery.map((g, i) => <img key={i} src={g?.url || null} alt={g?.label || room.name} className="w-full h-full object-contain shrink-0" />)}
              </div>
              {galleryLength > 1 && (
                <>
                  <button type="button" onClick={() => setImgIdx((i) => (i - 1 + galleryLength) % galleryLength)} className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"><ChevronLeft className="w-5 h-5" /></button>
                  <button type="button" onClick={() => setImgIdx((i) => (i + 1) % galleryLength)} className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"><ChevronRight className="w-5 h-5" /></button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}