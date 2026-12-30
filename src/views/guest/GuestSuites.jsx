"use client";

/**
 * src/views/guest/GuestSuites.jsx
 * --------------------------------------------------------------------------
 * Suites & Private Villas listing page orchestrator.
 *
 * Flow:
 *   1. Filters `rooms` by date overlap and guest count if `searchCriteria` is set.
 *   2. Applies left-sidebar filters (tier, beds, budget, sort) via `applySuiteFilters`.
 *   3. Passes filtered results and Wishlist/Compare handlers down to `SuitesCatalog`.
 * --------------------------------------------------------------------------
 */

import React, { useState, useMemo, useRef } from "react";
import { CalendarDays, Pencil, Users, X } from "lucide-react";
import { hasBookingOverlap } from "../../utils/helpers";
import { LuxuryDateRangePicker } from "../../components/common/LuxuryDateRangePicker";
import { DEFAULT_FILTERS, applySuiteFilters } from "./suites/suitesConfig";
import { SuitesHero } from "./suites/SuitesHero";
import { SuitesFilterSidebar } from "./suites/SuitesFilterSidebar";
import { SuitesCatalog } from "./suites/SuitesCatalog";

export function GuestSuites({
  t,
  isDark,
  currency,
  rooms = [],
  reservations = [],
  favs = [],
  compareIds = [],
  searchCriteria = null,
  onUpdateSearch,
  onClearSearch,
  onToggleFav,
  onToggleCompare,
  onDetails,
  onReserve,
}) {
  // Sidebar filter state and date-picker toggle
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editDatesOpen, setEditDatesOpen] = useState(false);
  const resultsRef = useRef(null);

  const totalGuests = searchCriteria
    ? (searchCriteria.adults || 0) + (searchCriteria.children || 0)
    : 0;

  // Step 1: Exclude rooms that cannot fit the guest count or overlap existing bookings
  const availableRooms = useMemo(() => {
    if (!searchCriteria) return rooms;
    return rooms.filter((room) => {
      const fitsGuests = (room.capacity ?? 2) >= totalGuests;
      const isBooked = hasBookingOverlap(
        reservations,
        room.number,
        searchCriteria.checkIn,
        searchCriteria.checkOut
      );
      return fitsGuests && !isBooked;
    });
  }, [rooms, reservations, searchCriteria, totalGuests]);

  // Step 2: Apply tier, bedroom, nightly-rate, and sort filters
  const filteredRooms = useMemo(
    () => applySuiteFilters(availableRooms, filters),
    [availableRooms, filters]
  );

  const hasActiveFilter =
    filters.tier !== "all" ||
    filters.beds !== "any" ||
    filters.budget !== "any" ||
    filters.sort !== "featured";

  // Unique key used by SuitesCatalog to replay reveal animations on filter change
  const filterKey = `${filters.tier}-${filters.beds}-${filters.budget}-${filters.sort}-${searchCriteria?.checkIn || "all"}-${totalGuests}`;

  // Smoothly scroll back to the top of the suite grid after a filter change
  const scrollToResults = () => {
    requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  };

  const updateFilter = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    scrollToResults();
  };

  const resetAll = () => {
    setFilters(DEFAULT_FILTERS);
    setEditDatesOpen(false);
    onClearSearch?.();
    scrollToResults();
  };

  return (
    <div className="pb-16 sm:pb-20 space-y-8 sm:space-y-10">
      {/* 1. Parallax Hero Banner */}
      <SuitesHero />

      {/* 2. Date & Guest Search Bar (shows compact summary once dates are chosen) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {searchCriteria && !editDatesOpen ? (
          <div
            className={`rounded-2xl border px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
              isDark
                ? "bg-[#111c21] border-[#C89B4B]/35 text-slate-100"
                : "bg-[#F8F3EA] border-[#C89B4B]/40 text-[#102A34]"
            }`}
          >
            <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-2 font-semibold">
                <CalendarDays className="w-4 h-4 text-[#C89B4B]" />
                {searchCriteria.checkIn} → {searchCriteria.checkOut}
                <span className="px-2 py-0.5 rounded-full bg-[#102A34] dark:bg-[#C89B4B]/20 text-[#F1D399] text-[11px] font-mono-code">
                  {searchCriteria.nights}N
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Users className="w-4 h-4 text-[#C89B4B]" />
                {totalGuests} {totalGuests === 1 ? "Guest" : "Guests"}
              </span>
              <span className="opacity-75">
                Showing <strong>{availableRooms.length}</strong> of{" "}
                {rooms.length} available suites
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditDatesOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] cursor-pointer transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                Change Dates
              </button>
              <button
                type="button"
                onClick={onClearSearch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-[#C89B4B]/40 hover:bg-[#C89B4B]/15 cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>
        ) : (
          <LuxuryDateRangePicker
            isDark={isDark}
            onSearch={(criteria) => {
              onUpdateSearch?.(criteria);
              setEditDatesOpen(false);
              scrollToResults();
            }}
          />
        )}
      </section>

      {/* 3. Sticky Filter Sidebar + Suites Catalog Grid */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
          <SuitesFilterSidebar
            isDark={isDark}
            filters={filters}
            allRooms={availableRooms}
            filteredCount={filteredRooms.length}
            hasActiveFilter={hasActiveFilter || Boolean(searchCriteria)}
            onUpdateFilter={updateFilter}
            onResetAll={resetAll}
          />

          <SuitesCatalog
            resultsRef={resultsRef}
            t={t}
            isDark={isDark}
            currency={currency}
            nights={searchCriteria?.nights || 0}
            allRooms={availableRooms}
            filteredRooms={filteredRooms}
            hasActiveFilter={
              hasActiveFilter ||
              (Boolean(searchCriteria) && availableRooms.length === 0)
            }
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