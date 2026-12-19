'use client';

/**
 * Dedicated Activities & Spa catalog page for guests.
 * Displays active 'Spa' and 'Excursions' items with category filter pills.
 */

import React, { useState } from 'react';
import { HERO_SLIDES } from '../../data/media';
import { PageHeroBanner } from '../../components/common/UIPrimitives';
import { ExperienceCard } from '../../components/cards/ShowcaseCards';

const ACTIVITY_FILTERS = ['All', 'Spa', 'Excursions'];

export function GuestActivities({ t, services, isDark, currency, onOpenService }) {
  const [cat, setCat] = useState('All');

  // Filter active Spa and Excursions services based on the selected tab
  const list = services.filter((s) => {
    if (!s.active) return false;
    if (cat === 'All') return s.category === 'Spa' || s.category === 'Excursions';
    return s.category === cat;
  });

  return (
    <div className="pb-20 space-y-10">
      <PageHeroBanner
        eyebrow="Wellness & Island Adventure"
        title="Activities & Spa Rituals"
        subtitle="Traditional Kru Khmer botanical spa rituals, cliffside sunrise yoga, and private Koh Tonsay yacht charters."
        image={HERO_SLIDES[1].url}
      />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 space-y-8">
        {/* Sub-category filter pills */}
        <div className="flex flex-wrap gap-2">
          {ACTIVITY_FILTERS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`h-10 px-5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                cat === c
                  ? 'bg-[#C89B4B] text-[#091217] border-[#C89B4B]'
                  : isDark
                  ? 'bg-[#111c21] border-white/10 hover:border-[#C89B4B]/50'
                  : 'bg-white border-[#DCD5C9] hover:border-[#C89B4B]/50'
              }`}
            >
              {c === 'All' ? 'All Activities' : c}
            </button>
          ))}
        </div>

        {list.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((s) => (
              <ExperienceCard
                key={s.id}
                srv={s}
                t={t}
                isDark={isDark}
                currency={currency}
                onOpen={() => onOpenService(s)}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-sm opacity-70 py-12">
            No activities found in this category.
          </p>
        )}
      </div>
    </div>
  );
}