'use client';

/**
 * Accommodations listing page orchestrator (Suites & Private Villas).
 * Composes modular subcomponents from ./suites/ for clean separation of concerns.
 */

import React, { useState, useMemo, useRef } from 'react';
import { DEFAULT_FILTERS, applySuiteFilters } from './suites/suitesConfig';
import { SuitesHero } from './suites/SuitesHero';
import { SuitesFilterSidebar } from './suites/SuitesFilterSidebar';
import { SuitesCatalog } from './suites/SuitesCatalog';

export function GuestSuites({
  t,
  isDark,
  currency,
  rooms = [],
  favs = [],
  compareIds = [],
  onToggleFav,
  onToggleCompare,
  onDetails,
  onReserve,
}) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const resultsRef = useRef(null);

  const filteredRooms = useMemo(
    () => applySuiteFilters(rooms, filters),
    [rooms, filters]
  );

  const hasActiveFilter =
    filters.tier !== 'all' ||
    filters.beds !== 'any' ||
    filters.budget !== 'any' ||
    filters.sort !== 'featured';

  const filterKey = `${filters.tier}-${filters.beds}-${filters.budget}-${filters.sort}`;

  const scrollToResults = () => {
    requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  };

  const updateFilter = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    scrollToResults();
  };

  const resetAll = () => {
    setFilters(DEFAULT_FILTERS);
    scrollToResults();
  };

  return (
    <div className="pb-16 sm:pb-20 space-y-8 sm:space-y-10">
      {/* 1. Parallax Hero Banner */}
      <SuitesHero />

      {/* 2. Left Filter Sidebar + Suites Catalog */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
          <SuitesFilterSidebar
            isDark={isDark}
            filters={filters}
            allRooms={rooms}
            filteredCount={filteredRooms.length}
            hasActiveFilter={hasActiveFilter}
            onUpdateFilter={updateFilter}
            onResetAll={resetAll}
          />

          <SuitesCatalog
            resultsRef={resultsRef}
            t={t}
            isDark={isDark}
            currency={currency}
            allRooms={rooms}
            filteredRooms={filteredRooms}
            hasActiveFilter={hasActiveFilter}
            filterKey={filterKey}
            favs={favs}
            compareIds={compareIds}
            onToggleFav={onToggleFav}
            onToggleCompare={onToggleCompare}
            onDetails={onDetails}
            onReserve={onReserve}
            onResetAll={resetAll}
          />
        </div>
      </section>
    </div>
  );
}
