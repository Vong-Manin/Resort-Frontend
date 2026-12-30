"use client";

/**
 * src/views/guest/GuestRestaurant.jsx
 * --------------------------------------------------------------------------
 * Coastal Restaurant & Drinks page orchestrator.
 *
 * Flow:
 *   1. Starts with `initialServices` from ResortApp (instant render if cached)
 *      and refreshes live Dining & Drinks rows from Laravel API (/api/services).
 *   2. Keeps local `services` synced whenever ResortApp decrements stock after
 *      a single or batch order.
 *   3. Filters items by category, budget, and sort order, then forwards
 *      Wishlist (`favServices`, `onToggleServiceFav`) to RestaurantCatalog.
 * --------------------------------------------------------------------------
 */

import React, { useState, useMemo, useRef, useEffect } from "react";
import { resortApi } from "../../lib/api";
import {
  getRestaurantServices,
  applyRestaurantFilters,
} from "./restaurant/restaurantConfig";
import { RestaurantHero } from "./restaurant/RestaurantHero";
import { RestaurantFilterSidebar } from "./restaurant/RestaurantFilterSidebar";
import { RestaurantCatalog } from "./restaurant/RestaurantCatalog";

export function GuestRestaurant({
  t,
  services: initialServices = [],
  isDark,
  currency,
  favServices = [],
  onToggleServiceFav,
  onOpenService,
}) {
  // Catalog state (skip loading spinner if ResortApp already loaded services)
  const [services, setServices] = useState(initialServices);
  const [loading, setLoading] = useState(initialServices.length === 0);
  const [error, setError] = useState("");

  // Sidebar filter state
  const [category, setCategory] = useState("all");
  const [budget, setBudget] = useState("any");
  const [sort, setSort] = useState("featured");

  const resultsRef = useRef(null);

  // Sync stock updates pushed down from ResortApp after a reservation completes
  useEffect(() => {
    if (Array.isArray(initialServices) && initialServices.length > 0) {
      setServices(initialServices);
      setLoading(false);
    }
  }, [initialServices]);

  // Refresh latest dining & bar inventory from Laravel API on page mount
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
        // Only show blocking error if we have no fallback items to display
        if (initialServices.length === 0) {
          setError(err.message || "Failed to load restaurant menu from API.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Step 1: Isolate Dining & Drinks rows from the full services table
  const allItems = useMemo(() => getRestaurantServices(services), [services]);

  // Step 2: Apply active category, budget, and sort filters
  const filteredItems = useMemo(
    () => applyRestaurantFilters(allItems, { category, budget, sort }),
    [allItems, category, budget, sort],
  );

  const hasActiveFilter =
    category !== "all" || budget !== "any" || sort !== "featured";
  const filterKey = `${category}-${budget}-${sort}`;

  // Scroll smoothly back to the top of the menu grid after a filter change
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
      {/* 1. Parallax Hero Banner */}
      <RestaurantHero t={t} />

      {/* 2. Left Sticky Filter Sidebar + Menu Catalog */}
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
