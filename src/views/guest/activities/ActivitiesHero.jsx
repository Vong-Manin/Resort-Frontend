'use client';

import React from 'react';
import { HERO_SLIDES } from '../../../data/media';

/**
 * Activities & Spa Rituals page hero banner.
 */
export function ActivitiesHero({ t }) {
  const heroImg = HERO_SLIDES[2]?.url || HERO_SLIDES[0]?.url;

  return (
    <section className="relative h-[240px] sm:h-[310px] lg:h-[340px] flex items-end overflow-hidden">
      <img
        src={heroImg}
        alt="Activities & Spa Rituals"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1215]/85 via-[#0b1215]/45 to-[#0b1215]/30 pointer-events-none" />
      <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-7 sm:pb-10 text-white space-y-2">
        <div className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5C17B]">
          WELLNESS &amp; ISLAND ADVENTURE
        </div>
        <h1 className="font-luxury text-3xl sm:text-5xl font-normal tracking-tight">
          {t?.nav?.activities || 'Activities & Spa Rituals'}
        </h1>
        <p className="text-xs sm:text-base text-slate-200 max-w-2xl">
          Traditional Kru Khmer botanical spa rituals, cliffside sunrise yoga,
          island excursions, and private charters.
        </p>
      </div>
    </section>
  );
}
