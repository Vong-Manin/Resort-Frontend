"use client";

/**
 * src/views/guest/restaurant/RestaurantCatalog.jsx
 * --------------------------------------------------------------------------
 * Renders the Dining & Bar menu in one of four states:
 *   1. Loading state (initial MySQL fetch)
 *   2. Error state (API failure message)
 *   3. Default grouped view (Coastal Dining & Tasting + Cocktails & Cellar Bar)
 *   4. Empty / flat filtered 3-column grid when sidebar filters are active
 * --------------------------------------------------------------------------
 */

import React from "react";
import { UtensilsCrossed } from "lucide-react";
import { ScrollReveal } from "../../../components/common/ScrollReveal";
import { isDrinkCategory } from "./restaurantConfig";
import { RestaurantCard } from "./RestaurantCard";

export function RestaurantCatalog({
  resultsRef,
  loading,
  error,
  isDark,
  currency,
  filteredItems = [],
  hasActiveFilter,
  filterKey,
  favServices = [],
  onToggleServiceFav,
  onOpenService,
  onResetAll,
}) {
  // Split default catalog into Food vs. Drinks sections
  const diningGroup = filteredItems.filter((i) => !isDrinkCategory(i.category));
  const barGroup = filteredItems.filter((i) => isDrinkCategory(i.category));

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
          Loading menu from MySQL...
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
          <h3 className="font-bold text-base">Failed to load menu from API</h3>
          <p className="text-xs font-mono-code">{error}</p>
        </div>
      ) : !hasActiveFilter ? (
        /* 3. Default Grouped Dining & Bar Sections */
        <>
          {diningGroup.length > 0 && (
            <div className="space-y-5">
              <ScrollReveal>
                <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                      CHEF TABLES
                    </span>
                    <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                      Coastal Dining &amp; Tasting
                    </h2>
                    <p className="text-xs sm:text-sm opacity-75 mt-1">
                      Morning breakfasts, Kep blue crab feasts, and Khmer
                      degustation menus.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold opacity-75">
                    <UtensilsCrossed className="w-3.5 h-3.5 text-[#C89B4B]" />
                    {diningGroup.length} experiences
                  </span>
                </div>
              </ScrollReveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                {diningGroup.map((item, idx) => (
                  <RestaurantCard
                    key={`dining-${item.id}`}
                    item={item}
                    index={idx}
                    isDark={isDark}
                    currency={currency}
                    favServices={favServices}
                    onToggleServiceFav={onToggleServiceFav}
                    onOpenService={onOpenService}
                  />
                ))}
              </div>
            </div>
          )}

          {barGroup.length > 0 && (
            <div className="space-y-5">
              <ScrollReveal>
                <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                      GOLDEN HOUR
                    </span>
                    <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                      Cocktails &amp; Cellar Bar
                    </h2>
                    <p className="text-xs sm:text-sm opacity-75 mt-1">
                      Kampot pepper infusions, cellar pairings, and coastal
                      spritzes.
                    </p>
                  </div>
                  <span className="text-xs font-mono-code font-bold opacity-75">
                    {barGroup.length} experiences
                  </span>
                </div>
              </ScrollReveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                {barGroup.map((item, idx) => (
                  <RestaurantCard
                    key={`bar-${item.id}`}
                    item={item}
                    index={idx}
                    isDark={isDark}
                    currency={currency}
                    favServices={favServices}
                    onToggleServiceFav={onToggleServiceFav}
                    onOpenService={onOpenService}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      ) : filteredItems.length === 0 ? (
        /* 4A. Empty Filter State */
        <ScrollReveal direction="scale">
          <div
            className={`p-10 sm:p-12 rounded-3xl border text-center space-y-3 ${
              isDark
                ? "bg-[#111c21] border-white/[0.08]"
                : "bg-white border-stone-200/80"
            }`}
          >
            <h3 className="font-luxury text-2xl font-normal">
              No dining experiences match your selection
            </h3>
            <p className="text-sm opacity-75">
              Try another category or price tier.
            </p>
            <button
              type="button"
              onClick={onResetAll}
              className="h-10 px-5 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
            >
              Show All Offerings
            </button>
          </div>
        </ScrollReveal>
      ) : (
        /* 4B. Flat Filtered Results Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {filteredItems.map((item, idx) => (
            <RestaurantCard
              key={`${filterKey}-${item.id}`}
              item={item}
              index={idx}
              isDark={isDark}
              currency={currency}
              favServices={favServices}
              onToggleServiceFav={onToggleServiceFav}
              onOpenService={onOpenService}
            />
          ))}
        </div>
      )}
    </div>
  );
}
