"use client";

/**
 * src/views/guest/GuestActivities.jsx
 * --------------------------------------------------------------------------
 * Activities, Spa Rituals & Private Charters page orchestrator.
 *
 * Flow:
 *   1. Uses `initialServices` from ResortApp and refreshes live activity data
 *      from Laravel API (/api/services).
 *   2. Syncs local `services` whenever ResortApp decrements stock after booking.
 *   3. Filters and groups offerings by category block, then forwards Wishlist
 *      props (`favServices`, `onToggleServiceFav`) to ActivitiesCatalog.
 * --------------------------------------------------------------------------
 */

import React, { useState, useMemo, useRef, useEffect } from "react";
import { resortApi } from "../../lib/api";
import {
  getActivityServices,
  applyActivityFilters,
  groupActivitiesByBlock,
} from "./activities/activitiesConfig";
import { ActivitiesHero } from "./activities/ActivitiesHero";
import { ActivitiesFilterSidebar } from "./activities/ActivitiesFilterSidebar";
import { ActivitiesCatalog } from "./activities/ActivitiesCatalog";

export function GuestActivities({
  t,
  services: initialServices = [],
  isDark,
  currency,
  favServices = [],
  onToggleServiceFav,
  onOpenService,
}) {
  // Catalog state (instant render when ResortApp already hydrated services)
  const [services, setServices] = useState(initialServices);
  const [loading, setLoading] = useState(initialServices.length === 0);
  const [error, setError] = useState("");

  // Sidebar filter state
  const [category, setCategory] = useState("all");
  const [budget, setBudget] = useState("any");
  const [sort, setSort] = useState("featured");

  const resultsRef = useRef(null);

  // Sync stock updates pushed down from ResortApp immediately after a booking
  useEffect(() => {
    if (Array.isArray(initialServices) && initialServices.length > 0) {
      setServices(initialServices);
      setLoading(false);
    }
  }, [initialServices]);

  // Refresh latest wellness, excursion, and charter inventory from Laravel API
  useEffect(() => {
    let active = true;
    setError("");

    resortApi
      .getServices()
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res?.data) ? res.data : [];
        if (rows.length > 0) setServices(rows);
      })
      .catch((err) => {
        if (!active) return;
        if (initialServices.length === 0) {
          setError(err.message || "Failed to load activities from API.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Step 1: Isolate Spa, Excursion & Transfer rows from the full services list
  const allItems = useMemo(() => getActivityServices(services), [services]);

  // Step 2: Apply active category, budget, and sort filters
  const filteredItems = useMemo(
    () => applyActivityFilters(allItems, { category, budget, sort }),
    [allItems, category, budget, sort],
  );

  // Step 3: Group filtered items into display sections (Wellness, Excursions, Charters)
  const groupedBlocks = useMemo(
    () => groupActivitiesByBlock(filteredItems),
    [filteredItems],
  );

  const hasActiveFilter =
    category !== "all" || budget !== "any" || sort !== "featured";

  // Smoothly scroll back to the catalog top after changing a filter
  const scrollToResults = () => {
    requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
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
    setCategory("all");
    setBudget("any");
    setSort("featured");
    scrollToResults();
  };

  return (
    <div className="pb-16 sm:pb-20 space-y-8 sm:space-y-10">
      {/* 1. Hero Banner */}
      <ActivitiesHero t={t} />

      {/* 2. Left Sticky Filter Sidebar + Grouped Activities Grid */}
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
            favServices={favServices}
            onToggleServiceFav={onToggleServiceFav}
            onOpenService={onOpenService}
            onResetAll={resetAll}
          />
        </div>
      </section>
    </div>
  );
}
