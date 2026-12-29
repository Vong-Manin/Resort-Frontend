'use client';

/**
 * SuitesCatalog.jsx
 * --------------------------------------------------------------------------
 * Displays the accommodations catalog in one of three states:
 *   1. Default view (!hasActiveFilter): grouped into tier sections (VIP Villas,
 *      Signature Suites, Best Price Deluxe) with staggered scroll reveals.
 *   2. Empty state (hasActiveFilter && filteredRooms.length === 0): centered
 *      message with a pill button to reset all filters.
 *   3. Filtered view: flat 2-column responsive grid of matching SuiteCards.
 *
 * Note: Individual SuiteCard UI (price + Details / Reserve + / Add-to-Bag) is
 * defined in: src/components/cards/ShowcaseCards.jsx
 *
 * Props:
 *   - resultsRef:      Ref attached to the container for smooth scroll-to-results.
 *   - t:               Translation object passed to SuiteCard.
 *   - isDark:          Boolean for dark/light theme styling.
 *   - currency:        Active currency code/config.
 *   - nights:          Number of selected nights (0 if no dates selected).
 *   - allRooms:        Full list of available suites for grouped display.
 *   - filteredRooms:   Filtered list of suites when filters are active.
 *   - hasActiveFilter: Boolean indicating whether any filter is active.
 *   - filterKey:       Unique key string to re-trigger animations on filter change.
 *   - favs:            Array of wishlisted room IDs.
 *   - compareIds:      Array of room IDs selected for comparison.
 *   - onToggleFav:     Callback to toggle wishlist status.
 *   - onToggleCompare: Callback to toggle compare status.
 *   - onDetails:       Callback to open the suite details modal.
 *   - onReserve:       Callback to start reserving a suite.
 *   - onAddToCart:     Optional callback for quick Add-to-Bag icon button.
 *   - onResetAll:      Callback to clear active filters from the empty state.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React from 'react';
import { SuiteCard } from '../../../components/cards/ShowcaseCards';
import { BLOCK_META } from './suitesConfig';
import { SuiteReveal } from './SuiteReveal';

/* ==========================================================================
 * SECTION 2: SUITES CATALOG COMPONENT
 * ========================================================================== */
export function SuitesCatalog({
  resultsRef,
  t,
  isDark,
  currency,
  nights = 0,
  allRooms = [],
  filteredRooms = [],
  hasActiveFilter,
  filterKey,
  favs = [],
  compareIds = [],
  onToggleFav,
  onToggleCompare,
  onDetails,
  onReserve,
  onAddToCart, // Forwarded to SuiteCard for quick Add-to-Bag support
  onResetAll,
}) {
  return (
    <div
      ref={resultsRef}
      className="flex-1 min-w-0 w-full scroll-mt-24 space-y-10 sm:space-y-12"
    >
      {/* 1. Default Grouped Tier Sections */}
      {!hasActiveFilter ? (
        BLOCK_META.map((block) => {
          const items = allRooms.filter((r) => r.tier === block.tier);
          if (items.length === 0) return null;

          return (
            <div key={block.tier} className="space-y-5">
              {/* Section Header */}
              <SuiteReveal>
                <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                      {block.eyebrow}
                    </span>
                    <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                      {block.title}
                    </h2>
                    <p className="text-xs sm:text-sm opacity-75 mt-1">
                      {block.subtitle}
                    </p>
                  </div>
                  <span className="text-xs font-mono-code font-bold opacity-75">
                    {items.length} suites
                  </span>
                </div>
              </SuiteReveal>

              {/* 2-Column Suite Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {items.map((room, idx) => (
                  <SuiteReveal
                    key={room.id}
                    delay={(idx % 2) * 110}
                    className="h-full"
                  >
                    <SuiteCard
                      nights={nights}
                      room={room}
                      t={t}
                      isDark={isDark}
                      currency={currency}
                      favs={favs}
                      compareIds={compareIds}
                      onToggleFav={onToggleFav}
                      onToggleCompare={onToggleCompare}
                      onDetails={() => onDetails?.(room)}
                      onReserve={() => onReserve?.(room)}
                      onAddToCart={onAddToCart}
                    />
                  </SuiteReveal>
                ))}
              </div>
            </div>
          );
        })
      ) : filteredRooms.length === 0 ? (
        /* 2. Empty Filter State */
        <SuiteReveal direction="scale">
          <div
            className={`p-8 sm:p-12 rounded-3xl border text-center space-y-3 ${
              isDark
                ? 'bg-[#111c21] border-white/[0.08]'
                : 'bg-white border-stone-200/80'
            }`}
          >
            <h3 className="font-luxury text-2xl font-normal">
              No suites match your selection
            </h3>
            <p className="text-sm opacity-75">
              Try choosing another collection, bedroom count, or nightly rate.
            </p>
            <button
              type="button"
              onClick={onResetAll}
              className="h-10 px-6 rounded-full bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
            >
              Show All Suites
            </button>
          </div>
        </SuiteReveal>
      ) : (
        /* 3. Flat Filtered Results Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {filteredRooms.map((room, idx) => (
            <SuiteReveal
              key={`${filterKey}-${room.id}`}
              delay={(idx % 2) * 110}
              className="h-full"
            >
              <SuiteCard
                nights={nights}
                room={room}
                t={t}
                isDark={isDark}
                currency={currency}
                favs={favs}
                compareIds={compareIds}
                onToggleFav={onToggleFav}
                onToggleCompare={onToggleCompare}
                onDetails={() => onDetails?.(room)}
                onReserve={() => onReserve?.(room)}
                onAddToCart={onAddToCart}
              />
            </SuiteReveal>
          ))}
        </div>
      )}
    </div>
  );
}