'use client';

/**
 * Coastal Restaurant & Drinks page orchestrator.
 * - Fetches live Dining & Drinks offerings from Laravel API (/api/services -> MySQL)
 * - Keeps parent-updated stock quantities in sync after reservations
 * - Composes modular subcomponents from ./restaurant/
 * - Passes onOpenMenuBook into the sticky RestaurantFilterSidebar
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { resortApi } from '../../lib/api';
import {
  getRestaurantServices,
  applyRestaurantFilters,
} from './restaurant/restaurantConfig';
import { RestaurantHero } from './restaurant/RestaurantHero';
import { RestaurantFilterSidebar } from './restaurant/RestaurantFilterSidebar';
import { RestaurantCatalog } from './restaurant/RestaurantCatalog';

export function GuestRestaurant({
  t,
  services: initialServices = [],
  isDark,
  currency,
  onOpenService,
  onOpenMenuBook,
}) {
  const [services, setServices] = useState(initialServices);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('all');
  const [budget, setBudget] = useState('any');
  const [sort, setSort] = useState('featured');

  const resultsRef = useRef(null);

  // Keep local services in sync when parent updates stock after a reservation
  useEffect(() => {
    if (Array.isArray(initialServices) && initialServices.length > 0) {
      setServices(initialServices);
    }
  }, [initialServices]);

  // Fetch latest dining & bar services from Laravel API on mount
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
        setError(err.message || 'Failed to load restaurant menu from API.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const allItems = useMemo(() => getRestaurantServices(services), [services]);

  const filteredItems = useMemo(
    () => applyRestaurantFilters(allItems, { category, budget, sort }),
    [allItems, category, budget, sort]
  );

  const hasActiveFilter =
    category !== 'all' || budget !== 'any' || sort !== 'featured';
  const filterKey = `${category}-${budget}-${sort}`;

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
      {/* 1. Parallax Hero Banner */}
      <RestaurantHero t={t} />

      {/* 2. Left Sticky Filter Sidebar (with Open Full Menu) + Offerings Catalog */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
          <RestaurantFilterSidebar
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
            onOpenMenuBook={onOpenMenuBook}
          />

          <RestaurantCatalog
            resultsRef={resultsRef}
            loading={loading}
            error={error}
            isDark={isDark}
            currency={currency}
            filteredItems={filteredItems}
            hasActiveFilter={hasActiveFilter}
            filterKey={filterKey}
            onOpenService={onOpenService}
            onResetAll={resetAll}
          />
        </div>
      </section>
    </div>
  );
}