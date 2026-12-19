'use client';

/**
 * Full Suites & Villas listing page with collection tier and bed filters.
 * Supports wishlist saving, side-by-side comparison, details, and booking.
 */

import React, { useState } from 'react';
import { HERO_SLIDES } from '../../data/media';
import { PageHeroBanner } from '../../components/common/UIPrimitives';
import { SuiteCard } from '../../components/cards/ShowcaseCards';

export function GuestSuites({ t, isDark, currency, rooms, favs, compareIds, searchCriteria, onClearSearch, onToggleFav, onToggleCompare, onDetails, onReserve }) {
  const [tier, setTier] = useState('all');
  const [beds, setBeds] = useState('all');
  const list = rooms.filter((r) => (tier === 'all' || r.tier === tier) && (beds === 'all' || String(r.beds) === beds));

  return (
    <div className="pb-20 space-y-10">
      <PageHeroBanner eyebrow="Accommodations" title="Suites & Private Villas" subtitle="Choose by coastal collection or bed configuration — every stay includes express QR check-in and beachfront access." image={HERO_SLIDES[0].url} />
      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 space-y-8">
        {searchCriteria && (
          <div
            className={`px-5 py-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs ${
              isDark
                ? 'bg-[#111c21] border-[#C89B4B]/35 text-slate-200'
                : 'bg-[#F8F3EA] border-[#C89B4B]/35 text-[#102A34]'
            }`}
          >
            <span>
              Availability for{' '}
              <strong className="font-mono-code text-[#C89B4B]">
                {searchCriteria.checkIn} → {searchCriteria.checkOut}
              </strong>{' '}
              ({searchCriteria.nights} {searchCriteria.nights === 1 ? 'night' : 'nights'} ·{' '}
              {searchCriteria.adults + searchCriteria.children} guests)
            </span>
            {onClearSearch && (
              <button
                type="button"
                onClick={onClearSearch}
                className="font-bold text-[#C89B4B] hover:underline cursor-pointer"
              >
                Clear dates
              </button>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', l: 'All Collections' },
              { id: 'vip', l: 'VIP Villas' },
              { id: 'suite', l: 'Signature Suites' },
              { id: 'best', l: 'Best Price Deluxe' },
            ].map((c) => (
              <button key={c.id} onClick={() => setTier(c.id)} className={`h-10 px-4 rounded-xl text-xs font-bold border cursor-pointer ${tier === c.id ? 'bg-[#C89B4B] text-[#091217] border-[#C89B4B]' : isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#DCD5C9]'}`}>
                {c.l}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {['all', '1', '2', '3'].map((b) => (
              <button key={b} onClick={() => setBeds(b)} className={`h-10 px-3.5 rounded-xl text-xs font-bold border cursor-pointer ${beds === b ? 'bg-[#102A34] text-white border-[#102A34]' : isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#DCD5C9]'}`}>
                {b === 'all' ? 'Any Beds' : `${b} Bed${b > '1' ? 's' : ''}`}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((r) => <SuiteCard key={r.id} room={r} t={t} isDark={isDark} currency={currency} favs={favs} compareIds={compareIds} onToggleFav={onToggleFav} onToggleCompare={onToggleCompare} onDetails={() => onDetails(r)} onReserve={() => onReserve(r)} />)}
        </div>
      </div>
    </div>
  );
}

