'use client';

/**
 * Dedicated Restaurant & Dining catalog page for guests.
 * Displays active items with category === 'Dining'.
 */

import React from 'react';
import { HERO_SLIDES } from '../../data/media';
import { PageHeroBanner } from '../../components/common/UIPrimitives';
import { ExperienceCard } from '../../components/cards/ShowcaseCards';

export function GuestRestaurant({ t, services, isDark, currency, onOpenService }) {
  // Show only active dining services
  const list = services.filter((s) => s.active && s.category === 'Dining');

  return (
    <div className="pb-20 space-y-10">
      <PageHeroBanner
        eyebrow="Culinary Journey · Kep Bay"
        title="Coastal Restaurant & Drinks"
        subtitle="Freshly landed Kep blue crab, organic Kampot peppercorn menus, and handcrafted sunset cocktails."
        image={HERO_SLIDES[5].url}
      />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 space-y-8">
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
            No dining options are currently available.
          </p>
        )}
      </div>
    </div>
  );
}