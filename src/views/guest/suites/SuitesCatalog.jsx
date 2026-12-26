'use client';

import React from 'react';
import { SuiteCard } from '../../../components/cards/ShowcaseCards';
import { BLOCK_META } from './suitesConfig';
import { SuiteReveal } from './SuiteReveal';

/**
 * Renders either the grouped tier sections (default), an empty state,
 * or the flat filtered grid of SuiteCard items.
 */
export function SuitesCatalog({
  resultsRef,
  t,
  isDark,
  currency,
  nights = 0,
  allRooms,
  filteredRooms,
  hasActiveFilter,
  filterKey,
  favs,
  compareIds,
  onToggleFav,
  onToggleCompare,
  onDetails,
  onReserve,
  onResetAll,
}) {
  return (
    <div
      ref={resultsRef}
      className="flex-1 min-w-0 w-full scroll-mt-24 space-y-10 sm:space-y-12"
    >
      {!hasActiveFilter ? (
        BLOCK_META.map((block) => {
          const items = allRooms.filter((r) => r.tier === block.tier);
          if (items.length === 0) return null;
          return (
            <div key={block.tier} className="space-y-5">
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {items.map((room, idx) => (
                  <SuiteReveal
                    key={room.id}
                    delay={(idx % 2) * 110}
                    className="h-full"
                  >
                    <SuiteCard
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
                    />
                  </SuiteReveal>
                ))}
              </div>
            </div>
          );
        })
      ) : filteredRooms.length === 0 ? (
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
              className="h-10 px-5 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
            >
              Show All Suites
            </button>
          </div>
        </SuiteReveal>
      ) : (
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
              />
            </SuiteReveal>
          ))}
        </div>
      )}
    </div>
  );
}
