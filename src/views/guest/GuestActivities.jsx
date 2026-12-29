'use client';

/**
 * GuestActivities.jsx
 * --------------------------------------------------------------------------
 * Activities & Spa Rituals page orchestrator.
 * - Fetches live wellness, excursion, and charter offerings from Laravel API
 *   (/api/services -> MySQL)
 * - Composes modular subcomponents from ./activities/
 * - Scroll-reveal animations are handled inside ActivityCard (via
 *   RestaurantReveal) with staggered `index` passed from ActivitiesCatalog.
 * --------------------------------------------------------------------------
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { resortApi } from '../../lib/api';
import {
  getActivityServices,
  applyActivityFilters,
  groupActivitiesByBlock,
} from './activities/activitiesConfig';
import { ActivitiesHero } from './activities/ActivitiesHero';
import { ActivitiesFilterSidebar } from './activities/ActivitiesFilterSidebar';
import { ActivitiesCatalog } from './activities/ActivitiesCatalog';

export function GuestActivities({
  t,
  services: initialServices = [],
  isDark,
  currency,
  onOpenService,
}) {
  const [services, setServices] = useState(initialServices);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('all');
  const [budget, setBudget] = useState('any');
  const [sort, setSort] = useState('featured');

  const resultsRef = useRef(null);

  // Fetch latest wellness, excursion, and charter services from Laravel API
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    resortApi
      .getServices()
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res?.data) ? res.data : [];
        setServices(rows);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load activities from API.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Isolate activity services from the full services list
  const allItems = useMemo(() => getActivityServices(services), [services]);

  // Apply active category, budget, and sort filters
  const filteredItems = useMemo(
    () => applyActivityFilters(allItems, { category, budget, sort }),
    [allItems, category, budget, sort]
  );

  // Group filtered activities into their display sections
  const groupedBlocks = useMemo(
    () => groupActivitiesByBlock(filteredItems),
    [filteredItems]
  );

  const hasActiveFilter =
    category !== 'all' || budget !== 'any' || sort !== 'featured';

  // Smooth scroll to the top of the catalog grid after filter changes
  const scrollToResults = () => {
    requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  };

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    scrollToResults();
  };

  const handleBudgetChange = (nextBudget) => {
    setBudget(nextBudget);
    scrollToResults();
  };

  const resetAll = () => {
    setCategory('all');
    setBudget('any');
    setSort('featured');
    scrollToResults();
  };

  return (
    <div className="pb-16 sm:pb-20 space-y-8 sm:space-y-10">
      {/* 1. Hero Banner */}
      <ActivitiesHero t={t} />

      {/* 2. Left Filter Sidebar + Grouped Activities Grid */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
          <ActivitiesFilterSidebar
            isDark={isDark}
            category={category}
            budget={budget}
            sort={sort}
            allItems={allItems}
            filteredCount={filteredItems.length}
            hasActiveFilter={hasActiveFilter}
            onCategoryChange={handleCategoryChange}
            onBudgetChange={handleBudgetChange}
            onSortChange={setSort}
            onResetAll={resetAll}
          />

          <ActivitiesCatalog
            resultsRef={resultsRef}
            loading={loading}
            error={error}
            isDark={isDark}
            currency={currency}
            groupedBlocks={groupedBlocks}
            onOpenService={onOpenService}
            onResetAll={resetAll}
          />
        </div>
      </section>
    </div>
  );
}