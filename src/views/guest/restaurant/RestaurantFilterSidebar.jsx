'use client';

/**
 * RestaurantFilterSidebar.jsx
 * --------------------------------------------------------------------------
 * Responsive dining filter sidebar:
 * - Scrollable category chips on Mobile/Tablet
 * - Sticky filter panel on Desktop (stays visible while scrolling)
 * - Includes an always-accessible gold "Open Full Menu" button at the top
 *   to launch the 3-page Digital Menu Book (Dishes / Tables / Drinks)
 * --------------------------------------------------------------------------
 */

import React from 'react';
import {
  BookOpen,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  CATEGORY_OPTIONS,
  SORT_OPTIONS,
  isDrinkCategory,
} from './restaurantConfig';

export function RestaurantFilterSidebar({
  isDark,
  category,
  budget,
  sort,
  allItems,
  filteredCount,
  hasActiveFilter,
  onCategoryChange,
  onBudgetChange,
  onSortChange,
  onResetAll,
  onOpenMenuBook,
}) {
  // Shared pill styles for active and idle filter buttons
  const activePill =
    'bg-[#102A34] text-[#F1D399] border-[#102A34] dark:bg-[#C89B4B] dark:text-[#091217] dark:border-[#C89B4B] shadow-sm';
  const idlePill = isDark
    ? 'bg-[#0b1215] border-white/15 text-slate-200 hover:border-[#C89B4B]'
    : 'bg-white border-stone-300/90 text-[#182026] hover:border-[#102A34]/60';

  return (
    <aside className="w-full lg:w-72 shrink-0 min-w-0 lg:sticky lg:top-24 self-start z-10">
      <div
        className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border space-y-5 ${
          isDark
            ? 'bg-[#111c21] border-white/12'
            : 'bg-white border-stone-200/90 shadow-[0_8px_30px_rgb(15,23,42,0.06)]'
        }`}
      >
        {/* Header & Reset */}
        <div className="pb-3.5 border-b border-stone-200 dark:border-white/10 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B]/20 dark:text-[#F1D399] text-xs font-bold">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter Dining</span>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#8f671c] dark:text-[#E5C17B] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Filter tasting menus, cocktails, or price tiers.
          </p>

          {/* Sticky Entry Point to the 3-Page Digital Menu Book (Matches "Book Now" Gold) */}
          {onOpenMenuBook && (
            <button
              type="button"
              onClick={onOpenMenuBook}
              className="mt-2 w-full h-10 px-3.5 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] border border-[#C89B4B] shadow-sm text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Open Full Menu</span>
            </button>
          )}
        </div>

        {/* 1. Category Filter Chips */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
            <span>Category</span>
          </div>
          <div className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {CATEGORY_OPTIONS.map((opt) => {
              const active = category === opt.id;
              const count =
                opt.id === 'all'
                  ? allItems.length
                  : opt.id === 'drinks'
                    ? allItems.filter((i) => isDrinkCategory(i.category)).length
                    : allItems.filter((i) => !isDrinkCategory(i.category)).length;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onCategoryChange(opt.id)}
                  className={`w-auto lg:w-full h-9 px-3 rounded-xl text-xs font-bold flex items-center justify-between gap-2 border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? activePill : idlePill
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`text-[11px] font-mono-code px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-[#F1D399]/20 text-[#F1D399] dark:bg-[#091217]/20 dark:text-[#091217]'
                        : isDark
                          ? 'bg-white/10 text-slate-300'
                          : 'bg-stone-100 text-slate-700'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Price Tier Filter */}
        <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
            <Wallet className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
            <span>Price Tier</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
            {BUDGET_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onBudgetChange(opt.id)}
                className={`w-full h-9 px-2.5 rounded-xl text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                  budget === opt.id ? activePill : idlePill
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Sort & Result Count */}
        <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
            <span>Sort By</span>
            <span className="font-mono-code text-[#102A34] dark:text-[#E5C17B]">
              {filteredCount} of {allItems.length}
            </span>
          </div>
          <div className="relative flex items-center">
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              className={`w-full h-10 pl-3.5 pr-10 rounded-xl border text-xs font-semibold outline-none appearance-none cursor-pointer ${
                isDark
                  ? 'bg-[#0b1215] border-white/15 text-slate-100 focus:border-[#C89B4B]'
                  : 'bg-white border-stone-300/90 text-[#182026] focus:border-[#102A34]'
              }`}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 opacity-65 pointer-events-none absolute right-3.5" />
          </div>
        </div>
      </div>
    </aside>
  );
}