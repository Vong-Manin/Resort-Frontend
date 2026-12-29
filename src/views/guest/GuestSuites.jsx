'use client';

/**
 * GuestSuites.jsx
 * --------------------------------------------------------------------------
 * Accommodations listing page orchestrator (Suites & Private Villas).
 * Composes modular subcomponents from ./suites/ for clean separation of concerns.
 *
 * Props:
 *   - t:               Translation object.
 *   - isDark:          Boolean for dark/light theme styling.
 *   - currency:        Active currency code/config.
 *   - rooms:           Full list of suites/villas from backend.
 *   - reservations:    Existing reservations for overlap checking.
 *   - favs:            Array of wishlisted room IDs.
 *   - compareIds:      Array of room IDs selected for comparison.
 *   - searchCriteria:  Active date & guest search criteria (or null).
 *   - onUpdateSearch:  Callback to update date/guest search criteria.
 *   - onClearSearch:   Callback to clear search criteria.
 *   - onToggleFav:     Callback to toggle wishlist status.
 *   - onToggleCompare: Callback to toggle compare status.
 *   - onDetails:       Callback to open the suite details modal.
 *   - onReserve:       Callback to start reserving a suite.
 *   - onAddToCart:     Optional callback for quick Add-to-Bag button clicks.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React, { useState, useMemo, useRef } from 'react';
import { CalendarDays, Pencil, Users, X } from 'lucide-react';
import { hasBookingOverlap } from '../../utils/helpers';
import { LuxuryDateRangePicker } from '../../components/common/LuxuryDateRangePicker';
import { DEFAULT_FILTERS, applySuiteFilters } from './suites/suitesConfig';
import { SuitesHero } from './suites/SuitesHero';
import { SuitesFilterSidebar } from './suites/SuitesFilterSidebar';
import { SuitesCatalog } from './suites/SuitesCatalog';

/* ==========================================================================
 * SECTION 2: GUEST SUITES ORCHESTRATOR
 * ========================================================================== */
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
  onAddToCart, // Forwarded to SuitesCatalog -> SuiteCard
}) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editDatesOpen, setEditDatesOpen] = useState(false);
  const resultsRef = useRef(null);

  const totalGuests = searchCriteria
    ? (searchCriteria.adults || 0) + (searchCriteria.children || 0)
    : 0;

  // 1. Filter by Check-In/Check-Out overlap & Guest capacity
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

  // 2. Apply sidebar filters on top of available rooms
  const filteredRooms = useMemo(
    () => applySuiteFilters(availableRooms, filters),
    [availableRooms, filters]
  );

  const hasActiveFilter =
    filters.tier !== 'all' ||
    filters.beds !== 'any' ||
    filters.budget !== 'any' ||
    filters.sort !== 'featured';

  const filterKey = `${filters.tier}-${filters.beds}-${filters.budget}-${filters.sort}-${searchCriteria?.checkIn || 'all'}-${totalGuests}`;

  // Smooth scroll back to the top of the catalog after filter/search updates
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
    setEditDatesOpen(false);
    if (onClearSearch) onClearSearch();
    scrollToResults();
  };

  return (
    <div className="pb-16 sm:pb-20 space-y-8 sm:space-y-10">
      {/* 1. Parallax Hero Banner */}
      <SuitesHero />

      {/* 2. Availability Bar / Active Search Summary */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {searchCriteria && !editDatesOpen ? (
          <div
            className={`rounded-2xl border px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
              isDark
                ? 'bg-[#111c21] border-[#C89B4B]/35 text-slate-100'
                : 'bg-[#F8F3EA] border-[#C89B4B]/40 text-[#102A34]'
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
                {totalGuests} {totalGuests === 1 ? 'Guest' : 'Guests'}
              </span>
              <span className="opacity-75">
                Showing <strong>{availableRooms.length}</strong> of {rooms.length} available suites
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

      {/* 3. Left Filter Sidebar + Suites Catalog */}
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
              hasActiveFilter || (Boolean(searchCriteria) && availableRooms.length === 0)
            }
            filterKey={filterKey}
            favs={favs}
            compareIds={compareIds}
            onToggleFav={onToggleFav}
            onToggleCompare={onToggleCompare}
            onDetails={onDetails}
            onReserve={onReserve}
            onAddToCart={onAddToCart}
            onResetAll={resetAll}
          />
        </div>
      </section>
    </div>
  );
}