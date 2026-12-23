'use client';

/**
 * Accommodations listing page (Suites & Private Villas).
 * - Clean UX: removed intrusive HoverHint tooltips from self-explanatory filter buttons
 * - Responsive filter sidebar: horizontal scrollable pills on Mobile/Tablet, sticky sidebar on Desktop
 * - Smooth hero entrance + GPU scroll parallax + row-staggered Reveal cards
 */

// === SECTION 1: IMPORTS ===
import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  BedDouble,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { HERO_SLIDES } from '../../data/media';
import { SuiteCard } from '../../components/cards/ShowcaseCards';

// === SECTION 2: LOCAL REVEAL PRIMITIVE ===
function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  duration = 800,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = {
    up: 'translate3d(0, 30px, 0)',
    left: 'translate3d(-28px, 0, 0)',
    right: 'translate3d(28px, 0, 0)',
    scale: 'scale(0.96)',
    none: 'none',
  }[direction];

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : hiddenTransform,
        transitionProperty: 'opacity, transform',
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}

// === SECTION 3: FILTER OPTIONS & HELPERS ===
const COLLECTION_OPTIONS = [
  { id: 'all', label: 'All Collections' },
  { id: 'vip', label: 'VIP Villas' },
  { id: 'suite', label: 'Signature Suites' },
  { id: 'best', label: 'Best Price Deluxe' },
];

const BED_OPTIONS = [
  { id: 'any', label: 'Any Beds' },
  { id: '1', label: '1 Bed' },
  { id: '2', label: '2 Beds' },
  { id: '3', label: '3 Beds' },
];

const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any Rate' },
  { id: 'under-200', label: 'Under $200' },
  { id: '200-350', label: '$200 – $350' },
  { id: 'over-350', label: '$350+' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'rating-desc', label: 'Highest Rated' },
];

const DEFAULT_FILTERS = {
  tier: 'all',
  beds: 'any',
  budget: 'any',
  sort: 'featured',
};

const BLOCK_META = [
  {
    tier: 'vip',
    eyebrow: 'EXCLUSIVE VILLAS',
    title: 'VIP & Private Pool Villas',
    subtitle: 'Infinity plunge pools, butler service, and unobstructed Gulf horizons.',
  },
  {
    tier: 'suite',
    eyebrow: 'ARCHITECTURAL COMFORT',
    title: 'Signature Coastal Suites',
    subtitle: 'Handcrafted teak interiors, generous balconies, and calm bay views.',
  },
  {
    tier: 'best',
    eyebrow: 'SMART VALUE',
    title: 'Best Price & Coastal Deluxe',
    subtitle: 'Refined resort stays with full beachfront and pool access.',
  },
];

function applySuiteFilters(list, f) {
  const matched = list.filter((r) => {
    if (f.tier !== 'all' && r.tier !== f.tier) return false;
    if (f.beds !== 'any' && Number(r.beds) !== Number(f.beds)) return false;
    if (f.budget === 'under-200' && r.price >= 200) return false;
    if (f.budget === '200-350' && (r.price < 200 || r.price > 350)) return false;
    if (f.budget === 'over-350' && r.price <= 350) return false;
    return true;
  });

  if (f.sort === 'price-asc') return [...matched].sort((a, b) => a.price - b.price);
  if (f.sort === 'price-desc') return [...matched].sort((a, b) => b.price - a.price);
  if (f.sort === 'rating-desc') return [...matched].sort((a, b) => b.rating - a.rating);
  return matched;
}

// === SECTION 4: GUEST SUITES COMPONENT ===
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
  const [heroReady, setHeroReady] = useState(false);
  const resultsRef = useRef(null);
  const heroBgRef = useRef(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let ticking = false;
    const updateParallax = () => {
      ticking = false;
      if (!heroBgRef.current) return;
      const y = Math.min(window.scrollY, 500);
      heroBgRef.current.style.transform = `translate3d(0, ${y * 0.18}px, 0) scale(${
        1.04 + y * 0.00012
      })`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const allRooms = rooms;
  const filteredRooms = useMemo(() => applySuiteFilters(allRooms, filters), [allRooms, filters]);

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

  const activePill =
    'bg-[#102A34] text-[#F1D399] border-[#102A34] dark:bg-[#C89B4B] dark:text-[#091217] dark:border-[#C89B4B] shadow-sm';
  const idlePill = isDark
    ? 'bg-[#0b1215] border-white/15 text-slate-200 hover:border-[#C89B4B]'
    : 'bg-white border-stone-300/90 text-[#182026] hover:border-[#102A34]/60';

  const activeSummary = [
    filters.tier !== 'all' ? COLLECTION_OPTIONS.find((c) => c.id === filters.tier)?.label : null,
    filters.beds !== 'any' ? BED_OPTIONS.find((b) => b.id === filters.beds)?.label : null,
    filters.budget !== 'any' ? BUDGET_OPTIONS.find((b) => b.id === filters.budget)?.label : null,
  ].filter(Boolean);

  return (
    <div className="pb-16 sm:pb-20 space-y-8 sm:space-y-10">
      {/* --- 4A. Hero Banner --- */}
      <section className="relative h-[240px] sm:h-[310px] lg:h-[340px] flex items-end overflow-hidden bg-[#0b1215]">
        <img
          ref={heroBgRef}
          src={HERO_SLIDES[0]?.url}
          alt="Suites & Private Villas"
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
          style={{
            transform: heroReady ? 'translate3d(0, 0, 0) scale(1.04)' : 'scale(1.12)',
            transition: 'transform 1600ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1215]/85 via-[#0b1215]/45 to-[#0b1215]/30 pointer-events-none" />
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-7 sm:pb-10 text-white space-y-2">
          <div
            className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5C17B]"
            style={{
              opacity: heroReady ? 1 : 0,
              transform: heroReady ? 'translateY(0)' : 'translateY(14px)',
              transition: 'opacity 750ms ease, transform 850ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            ACCOMMODATIONS
          </div>
          <h1
            className="font-luxury text-3xl sm:text-5xl font-normal tracking-tight"
            style={{
              opacity: heroReady ? 1 : 0,
              transform: heroReady ? 'translateY(0)' : 'translateY(22px)',
              transition:
                'opacity 850ms ease 110ms, transform 950ms cubic-bezier(0.22, 1, 0.36, 1) 110ms',
            }}
          >
            Suites &amp; Private Villas
          </h1>
          <p
            className="text-xs sm:text-base text-slate-200 max-w-2xl"
            style={{
              opacity: heroReady ? 1 : 0,
              transform: heroReady ? 'translateY(0)' : 'translateY(18px)',
              transition:
                'opacity 850ms ease 220ms, transform 950ms cubic-bezier(0.22, 1, 0.36, 1) 220ms',
            }}
          >
            Every stay includes express QR check-in, daily coastal breakfast, and direct beachfront access.
          </p>
        </div>
      </section>

      {/* --- 4B. Main Content: Left Filter Sidebar + Suites Grid --- */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
          {/* Sticky Filter Sidebar (Clean — no noisy tooltips on self-explanatory labels) */}
          <aside className="w-full lg:w-72 shrink-0 min-w-0 lg:sticky lg:top-24 self-start z-10">
            <div
              className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border space-y-5 ${
                isDark
                  ? 'bg-[#111c21] border-white/12'
                  : 'bg-white border-stone-200/90 shadow-[0_8px_30px_rgb(15,23,42,0.06)]'
              }`}
            >
              {/* Header */}
              <div className="pb-3.5 border-b border-stone-200 dark:border-white/10 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B]/20 dark:text-[#F1D399] text-xs font-bold">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filter &amp; Find Suites</span>
                  </div>

                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={resetAll}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#8f671c] dark:text-[#E5C17B] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Select a collection, bedroom count, or nightly budget to narrow stays.
                </p>

                {activeSummary.length > 0 && (
                  <div className="text-xs font-bold text-[#102A34] dark:text-[#E5C17B] pt-0.5">
                    Active: {activeSummary.join(' · ')}
                  </div>
                )}
              </div>

              {/* 1. Collection (auto-sized scrollable pills on Mobile/Tablet, full-width on Desktop) */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <Sparkles className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
                  <span>Collection</span>
                </div>
                <div className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
                  {COLLECTION_OPTIONS.map((opt) => {
                    const active = filters.tier === opt.id;
                    const count =
                      opt.id === 'all'
                        ? allRooms.length
                        : allRooms.filter((r) => r.tier === opt.id).length;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateFilter({ tier: opt.id })}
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

              {/* 2. Bedrooms */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <BedDouble className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
                  <span>Bedrooms</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
                  {BED_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateFilter({ beds: opt.id })}
                      className={`w-full h-9 px-2.5 rounded-xl text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                        filters.beds === opt.id ? activePill : idlePill
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Nightly Rate (4-col on Tablet for compact height) */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <Wallet className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
                  <span>Nightly Rate</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
                  {BUDGET_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateFilter({ budget: opt.id })}
                      className={`w-full h-9 px-2.5 rounded-xl text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                        filters.budget === opt.id ? activePill : idlePill
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Sort & Count (self-explanatory "X of Y" count) */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <span>Sort By</span>
                  <span className="font-mono-code text-[#102A34] dark:text-[#E5C17B]">
                    {filteredRooms.length} of {allRooms.length}
                  </span>
                </div>
                <div className="relative flex items-center">
                  <select
                    value={filters.sort}
                    onChange={(e) => updateFilter({ sort: e.target.value })}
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

          {/* --- 4C. Suites Catalog --- */}
          <div ref={resultsRef} className="flex-1 min-w-0 w-full scroll-mt-24 space-y-10 sm:space-y-12">
            {!hasActiveFilter ? (
              BLOCK_META.map((block) => {
                const items = allRooms.filter((r) => r.tier === block.tier);
                if (items.length === 0) return null;
                return (
                  <div key={block.tier} className="space-y-5">
                    <Reveal>
                      <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                        <div>
                          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                            {block.eyebrow}
                          </span>
                          <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                            {block.title}
                          </h2>
                          <p className="text-xs sm:text-sm opacity-75 mt-1">{block.subtitle}</p>
                        </div>
                        <span className="text-xs font-mono-code font-bold opacity-75">
                          {items.length} suites
                        </span>
                      </div>
                    </Reveal>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                      {items.map((room, idx) => (
                        <Reveal key={room.id} delay={(idx % 2) * 110} className="h-full">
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
                        </Reveal>
                      ))}
                    </div>
                  </div>
                );
              })
            ) : filteredRooms.length === 0 ? (
              <Reveal direction="scale">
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
                    onClick={resetAll}
                    className="h-10 px-5 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
                  >
                    Show All Suites
                  </button>
                </div>
              </Reveal>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {filteredRooms.map((room, idx) => (
                  <Reveal
                    key={`${filterKey}-${room.id}`}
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
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}