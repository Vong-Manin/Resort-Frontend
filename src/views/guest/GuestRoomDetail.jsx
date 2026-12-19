'use client';

/**
 * Single suite detail page with image gallery slider, fullscreen lightbox,
 * amenities list, and sticky quick-booking estimator sidebar.
 */

import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { formatMoney } from '../../utils/helpers';
import { LuxuryTierBadge, StatusBadge } from '../../components/common/UIPrimitives';

export function GuestRoomDetail({ room, isDark, currency, onBack, onReserve }) {
  const [imgIdx, setImgIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [checkIn, setCheckIn] = useState('2026-12-18');
  const [checkOut, setCheckOut] = useState('2026-12-21');
  const [guests, setGuests] = useState(Math.min(2, room.capacity));
  const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000) || 1);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setImgIdx((i) => (i + 1) % room.gallery.length);
      if (e.key === 'ArrowLeft') setImgIdx((i) => (i - 1 + room.gallery.length) % room.gallery.length);
      if (e.key === 'Escape') setLightbox(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [room.gallery.length]);

  return (
    <div className="max-w-[1240px] mx-auto px-6 lg:px-8 py-10 space-y-8">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C89B4B] cursor-pointer"><ChevronLeft className="w-4 h-4" /> Back to Suites</button>

      <div className="relative rounded-3xl overflow-hidden aspect-[16/9] bg-black">
        <div className="flex h-full transition-transform duration-700" style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)', transform: `translateX(-${imgIdx * 100}%)` }}>
          {room.gallery.map((g, i) => (
            <img key={i} src={g.url} alt={g.label} className="w-full h-full object-cover shrink-0" />
          ))}
        </div>
        <span className="absolute bottom-4 left-4 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur text-white text-xs font-semibold">{room.gallery[imgIdx].label} · {imgIdx + 1} / {room.gallery.length}</span>
        <button onClick={() => setLightbox(true)} className="absolute top-4 right-4 h-9 px-3.5 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
          <Maximize2 className="w-3.5 h-3.5" /> Fullscreen Tour
        </button>
        <button onClick={() => setImgIdx((i) => (i - 1 + room.gallery.length) % room.gallery.length)} className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 hover:bg-[#C89B4B] hover:text-[#091217] text-white flex items-center justify-center cursor-pointer transition-colors"><ChevronLeft className="w-5 h-5" /></button>
        <button onClick={() => setImgIdx((i) => (i + 1) % room.gallery.length)} className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 hover:bg-[#C89B4B] hover:text-[#091217] text-white flex items-center justify-center cursor-pointer transition-colors"><ChevronRight className="w-5 h-5" /></button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        {room.gallery.map((g, i) => (
          <button key={i} onClick={() => setImgIdx(i)} className={`relative rounded-2xl overflow-hidden aspect-[16/10] border-2 cursor-pointer transition-all ${imgIdx === i ? 'border-[#C89B4B] scale-[1.02]' : 'border-transparent opacity-65 hover:opacity-100'}`}>
            <img src={g.url} alt={g.label} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3"><LuxuryTierBadge tier={room.tier} label={room.badge} /><span className="text-xs font-mono-code opacity-70">Suite {room.number}</span></div>
            <h1 className="font-luxury text-4xl sm:text-5xl font-semibold">{room.name}</h1>
            <p className={`text-base leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>{room.description}</p>
          </div>
          <div className={`grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl border ${isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#E5DFD5]'}`}>
            <div><div className="text-xs opacity-60">Suite Area</div><div className="font-bold mt-0.5">{room.size} m²</div></div>
            <div><div className="text-xs opacity-60">Bedding</div><div className="font-bold mt-0.5">{room.bed}</div></div>
            <div><div className="text-xs opacity-60">Max Guests</div><div className="font-bold mt-0.5">{room.capacity} Guests</div></div>
            <div><div className="text-xs opacity-60">View</div><div className="font-bold mt-0.5">{room.view}</div></div>
          </div>
          <div className="space-y-3">
            <h3 className="font-luxury text-2xl font-semibold">Included Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {room.amenities.map((a) => (
                <div key={a} className={`px-4 py-3 rounded-xl border text-sm flex items-center gap-2 ${isDark ? 'bg-[#111c21] border-white/[0.08]' : 'bg-white border-[#E5DFD5]'}`}>
                  <Check className="w-4 h-4 text-[#C89B4B] shrink-0" /> {a}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className={`sticky top-24 p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#E5DFD5] shadow-lg'}`}>
            <div className="flex items-baseline justify-between">
              <div><span className="font-mono-code text-2xl font-bold text-[#C89B4B]">{formatMoney(room.price, currency)}</span><span className="text-xs opacity-65"> / night</span></div>
              <StatusBadge status={room.status} isDark={isDark} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase opacity-70">Check-In</label>
                <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={`w-full h-10 px-3 mt-1 rounded-xl border text-xs font-mono-code ${isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'}`} />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase opacity-70">Check-Out</label>
                <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className={`w-full h-10 px-3 mt-1 rounded-xl border text-xs font-mono-code ${isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'}`} />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase opacity-70">Guests (Max {room.capacity})</label>
              <div className="flex items-center justify-between h-11 px-4 mt-1 rounded-xl border border-slate-500/20">
                <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="p-1 cursor-pointer"><Minus className="w-4 h-4" /></button>
                <span className="text-sm font-bold">{guests} Guest{guests > 1 ? 's' : ''}</span>
                <button type="button" onClick={() => setGuests((g) => Math.min(room.capacity, g + 1))} className="p-1 cursor-pointer"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-500/15 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="opacity-70">{nights} nights × {formatMoney(room.price, currency)}</span><span className="font-mono-code font-semibold">{formatMoney(nights * room.price, currency)}</span></div>
              <div className="flex justify-between"><span className="opacity-70">10% Coastal VAT</span><span className="font-mono-code">{formatMoney(nights * room.price * 0.1, currency)}</span></div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-500/15"><span>Estimated Total</span><span className="font-mono-code text-[#C89B4B]">{formatMoney(nights * room.price * 1.1, currency)}</span></div>
            </div>
            <button onClick={() => onReserve(room, checkIn, checkOut, guests)} className="w-full h-12 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-sm font-bold cursor-pointer">
              Reserve This Suite →
            </button>
          </div>
        </div>
      </div>

      {lightbox && (
        <div onClick={() => setLightbox(false)} className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-5xl w-full space-y-3">
            <div className="flex justify-between items-center text-white text-sm">
              <span className="font-semibold">{room.name} — {room.gallery[imgIdx].label} ({imgIdx + 1}/{room.gallery.length})</span>
              <button onClick={() => setLightbox(false)} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="relative rounded-2xl overflow-hidden aspect-[16/9] bg-black">
              <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${imgIdx * 100}%)` }}>
                {room.gallery.map((g, i) => <img key={i} src={g.url} alt={g.label} className="w-full h-full object-contain shrink-0" />)}
              </div>
              <button onClick={() => setImgIdx((i) => (i - 1 + room.gallery.length) % room.gallery.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"><ChevronLeft className="w-5 h-5" /></button>
              <button onClick={() => setImgIdx((i) => (i + 1) % room.gallery.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"><ChevronRight className="w-5 h-5" /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

