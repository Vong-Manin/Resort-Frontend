"use client";

/**
 * ActivitiesCatalog.jsx
 * --------------------------------------------------------------------------
 * Displays the activities catalog in one of four states:
 *   1. Loading state: subtle card while fetching from the MySQL-backed API.
 *   2. Error state: red-bordered card displaying the API error message.
 *   3. Empty state: centered message with a pill button to reset all filters.
 *   4. Grouped catalog view: category sections with RestaurantReveal headers
 *      and a staggered 3-column grid of ActivityCard items.
 *
 * Props:
 *   - resultsRef:    Ref attached to the container for smooth scroll-to-results.
 *   - loading:       Boolean indicating whether activities are still loading.
 *   - error:         Optional error string from the API request.
 *   - isDark:        Boolean for dark/light theme styling.
 *   - currency:      Active currency code/config passed to ActivityCard.
 *   - groupedBlocks: Array of category groups ({ id, eyebrow, title, subtitle, items }).
 *   - onOpenService: Callback fired when a user clicks a card or Reserve +.
 *   - onAddToCart:   Optional callback fired for quick Add-to-Bag button clicks.
 *   - onResetAll:    Callback to clear active filters from the empty state.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React from "react";
import { Compass } from "lucide-react";
import { ActivityCard } from "./ActivityCard";
import { RestaurantReveal } from "../restaurant/RestaurantReveal";

/* ==========================================================================
 * SECTION 2: ACTIVITIES CATALOG COMPONENT
 * ========================================================================== */
export function ActivitiesCatalog({
  resultsRef,
  loading,
  error,
  isDark,
  currency,
  groupedBlocks = [],
  onOpenService,
  onAddToCart, // Forwarded to ActivityCard for quick Add-to-Bag support
  onResetAll,
}) {
  return (
    <div
      ref={resultsRef}
      className="flex-1 min-w-0 w-full scroll-mt-24 space-y-10 sm:space-y-12"
    >
      {/* 1. Loading State */}
      {loading ? (
        <div
          className={`p-10 sm:p-12 rounded-3xl border text-center text-sm opacity-75 ${
            isDark
              ? "bg-[#111c21] border-white/[0.08]"
              : "bg-white border-stone-200/80"
          }`}
        >
          Loading activities from MySQL...
        </div>
      ) : error ? (
        /* 2. API Error State */
        <div
          className={`p-10 sm:p-12 rounded-3xl border text-center space-y-2 ${
            isDark
              ? "bg-[#111c21] border-red-500/40 text-red-300"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <h3 className="font-bold text-base">
            Failed to load activities from API
          </h3>
          <p className="text-xs font-mono-code">{error}</p>
        </div>
      ) : groupedBlocks.length === 0 ? (
        /* 3. Empty Filter State */
        <div
          className={`p-10 sm:p-12 rounded-3xl border text-center space-y-3 ${
            isDark
              ? "bg-[#111c21] border-white/[0.08]"
              : "bg-white border-stone-200/80"
          }`}
        >
          <h3 className="font-luxury text-2xl font-normal">
            No activities match your selection
          </h3>
          <p className="text-sm opacity-75">
            Try another category or price tier.
          </p>
          <button
            type="button"
            onClick={onResetAll}
            className="h-10 px-5 rounded-full bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
          >
            Show All Activities
          </button>
        </div>
      ) : (
        /* 4. Grouped Category Sections */
        groupedBlocks.map((group) => (
          <div key={group.id} className="space-y-5">
            {/* Section header reveals smoothly as you scroll into view */}
            <RestaurantReveal delay={0}>
              <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                    {group.eyebrow}
                  </span>
                  <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                    {group.title}
                  </h2>
                  <p className="text-xs sm:text-sm opacity-75 mt-1">
                    {group.subtitle}
                  </p>
                </div>

                {/* Activity count badge for this category */}
                <span className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold opacity-75">
                  <Compass className="w-3.5 h-3.5 text-[#C89B4B]" />
                  {group.items.length} activities
                </span>
              </div>
            </RestaurantReveal>

            {/* Staggered ActivityCard grid (index passed for 0ms / 100ms / 200ms delays) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
              {group.items.map((item, idx) => (
                <ActivityCard
                  key={item.id}
                  item={item}
                  index={idx}
                  isDark={isDark}
                  currency={currency}
                  onOpenService={onOpenService}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
