'use client';

/**
 * Editorial About page orchestrator for Sea Breeze Resort (Kep Bay).
 * Composes modular sections from ./about/ for clean maintainability
 * and isolated hero parallax & counter state.
 */

import React from 'react';
import { AboutHero } from './about/AboutHero';
import { AboutHeritage } from './about/AboutHeritage';
import { AboutPillars } from './about/AboutPillars';
import { AboutSanctuaryStandard } from './about/AboutSanctuaryStandard';
import { AboutTeam } from './about/AboutTeam';
import { AboutArrivalAndCta } from './about/AboutArrivalAndCta';

export function GuestAbout({ rooms = [], isDark, onNavigate, onBookNow }) {
  // Derive live suite count and average guest rating with sensible defaults
  const suiteCount = rooms.length > 0 ? rooms.length : 12;
  const avgRatingNum =
    rooms.length > 0
      ? Number(
          (
            rooms.reduce((sum, r) => sum + Number(r.rating || 4.96), 0) /
            rooms.length
          ).toFixed(2)
        )
      : 4.96;

  return (
    <div className="pb-16 sm:pb-24">
      {/* 1. Full-Bleed Parallax Hero & Floating KPI Bar */}
      <AboutHero
        isDark={isDark}
        suiteCount={suiteCount}
        avgRatingNum={avgRatingNum}
      />

      {/* 2. Heritage & Origin Story */}
      <AboutHeritage isDark={isDark} />

      {/* 3. Three Pillars & Coastal Stewardship */}
      <AboutPillars isDark={isDark} />

      {/* 4. The Sanctuary Standard */}
      <AboutSanctuaryStandard
        isDark={isDark}
        onBookNow={onBookNow}
        onNavigate={onNavigate}
      />

      {/* 5. The Engineering Team */}
      <AboutTeam isDark={isDark} />

      {/* 6. Recognition, Arrival Routes & Closing CTA */}
      <AboutArrivalAndCta
        isDark={isDark}
        suiteCount={suiteCount}
        onNavigate={onNavigate}
        onBookNow={onBookNow}
      />
    </div>
  );
}