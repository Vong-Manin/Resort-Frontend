'use client';

/**
 * Resort story page outlining architecture, local sourcing, and service pillars.
 */

import React from 'react';
import { TERRACE_IMG_2 } from '../../data/media';
import { PageHeroBanner } from '../../components/common/UIPrimitives';

export function GuestAbout({ isDark }) {
  return (
    <div className="pb-20 space-y-12">
      <PageHeroBanner eyebrow="Our Story" title="Crafted Around Sea Air & Stone" subtitle="An independent coastal sanctuary designed to honor Kampot craft, unhurried hospitality, and natural stillness." image={TERRACE_IMG_2} />
      <div className="max-w-[1100px] mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { t: '1. Architectural Calm', d: 'Low-rise limestone pavilions oriented toward natural ocean breezes with zero visual clutter.' },
          { t: '2. Local Coastal Sourcing', d: 'Daily Kep crab, organic Kampot peppercorn, and hand-woven textiles crafted by local artisans.' },
          { t: '3. Seamless Hospitality', d: 'Express QR check-in, private concierge messaging, and transparent nightly rates.' },
        ].map((p) => (
          <div key={p.t} className={`p-7 rounded-3xl border space-y-2 ${isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#E5DFD5]'}`}>
            <h3 className="font-luxury text-2xl font-semibold text-[#C89B4B]">{p.t}</h3>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>{p.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

