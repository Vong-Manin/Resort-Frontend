'use client';

/**
 * Accommodations listing page (Suites & Private Villas).
 * - High-contrast left filter sidebar so every label and active pill stands out clearly
 * - Hover tooltips explaining controls (Reset, Collection, Bedrooms, Nightly Rate, Sort, Count)
 * - Custom ChevronDown spacing on Sort select so the arrow is never clipped against the border
 * - Balanced 2-column card grid per collection block
 */

import React, { useState, useMemo, useRef } from 'react';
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

const COLLECTION_OPTIONS = [
  { id: 'all', label: 'All Collections', tip: 'Show every villa and suite across all tiers' },
  { id: 'vip', label: 'VIP Villas', tip: 'Private pool villas with butler service & bay views' },
  { id: 'suite', label: 'Signature Suites', tip: 'Spacious teak suites with balconies & soaking tubs' },
  { id: 'best', label: 'Best Price Deluxe', tip: 'Value-friendly rooms with full resort access' },
];

const BED_OPTIONS = [
  { id: 'any', label: 'Any Beds', tip: 'Show suites with any number of beds' },
  { id: '1', label: '1 Bed', tip: 'Ideal for solo travelers or couples' },
  { id: '2', label: '2 Beds', tip: 'Great for small families or friends' },
  { id: '3', label: '3 Beds', tip: 'Multi-bedroom layouts for larger groups' },
];

const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any Rate', tip: 'Show all nightly prices' },
  { id: 'under-200', label: 'Under $200', tip: 'Nightly rate below $200 USD' },
  { id: '200-350', label: '$200 – $350', tip: 'Mid-tier nightly rate between $200 and $350 USD' },
  { id: 'over-350', label: '$350+', tip: 'Luxury villas above $350 USD per night' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommended', tip: 'Curated resort order' },
  { id: 'price-asc', label: 'Price: Low to High', tip: 'Cheapest nightly rate first' },
  { id: 'price-desc', label: 'Price: High to Low', tip: 'Highest nightly rate first' },
  { id: 'rating-desc', label: 'Highest Rated', tip: 'Top guest review scores first' },
];

const DEFAULT_FILTERS = {
  tier: 'all',
  beds: 'any',
  budget: 'any',
  sort: 'featured',
};

const EXTRA_SUITES = [
  {
    id: 'extra-vip-5',
    tier: 'vip',
    badge: 'VIP Collection',
    name: 'Kep Limestone Ridge Villa',
    size: 132,
    beds: 2,
    capacity: 4,
    rating: 4.97,
    price: 410,
    description:
      'Elevated above tropical palms with an outdoor rain shower, private lap pool, and sweeping views toward Phu Quoc.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-vip-6',
    tier: 'vip',
    badge: 'VIP Collection',
    name: 'Golden Horizon Cliff Residence',
    size: 104,
    beds: 1,
    capacity: 2,
    rating: 4.99,
    price: 465,
    description:
      'Intimate one-bedroom headland residence with a cantilevered infinity pool, private wine cellar, and butler deck.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-vip-7',
    tier: 'vip',
    badge: 'VIP Collection',
    name: 'Royal Sanctuary 3-Bed Estate',
    size: 215,
    beds: 3,
    capacity: 6,
    rating: 4.98,
    price: 640,
    description:
      'Expansive coastal estate with three en-suite bedrooms, sunken courtyard lounge, and private beachfront cabana.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-vip-8',
    tier: 'vip',
    badge: 'VIP Collection',
    name: 'Tidepool Overwater Pavilion',
    size: 98,
    beds: 1,
    capacity: 2,
    rating: 4.96,
    price: 395,
    description:
      'Direct ladder access into calm emerald water, teak sun deck, and outdoor soaking tub overlooking the bay.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-suite-5',
    tier: 'suite',
    badge: 'Signature Suite',
    name: 'Coral Breeze Corner Suite',
    size: 76,
    beds: 1,
    capacity: 3,
    rating: 4.94,
    price: 265,
    description:
      'Wrap-around teak balcony catching morning sea breezes, soaking tub, and curated Khmer artisanal minibar.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-suite-6',
    tier: 'suite',
    badge: 'Signature Suite',
    name: 'Sunset Veranda 2-Bed Suite',
    size: 118,
    beds: 2,
    capacity: 4,
    rating: 4.95,
    price: 335,
    description:
      'Dual-aspect coastal suite with generous dining terrace, artisan ceramics, and calming ocean reflections.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-suite-7',
    tier: 'suite',
    badge: 'Signature Suite',
    name: 'Kep Heritage Penthouse Suite',
    size: 165,
    beds: 3,
    capacity: 6,
    rating: 4.93,
    price: 480,
    description:
      'Top-floor architectural suite offering three bedrooms, panoramic roof lounge, and bespoke concierge service.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-suite-8',
    tier: 'suite',
    badge: 'Signature Suite',
    name: 'Palm Lagoon Junior Suite',
    size: 68,
    beds: 1,
    capacity: 2,
    rating: 4.91,
    price: 240,
    description:
      'Warm limestone walls, handwoven textiles, and a private daybed overlooking the resort reflection pools.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-best-5',
    tier: 'best',
    badge: 'Best Price',
    name: 'Garden Courtyard Deluxe',
    size: 54,
    beds: 1,
    capacity: 2,
    rating: 4.88,
    price: 165,
    description:
      'Quiet ground-floor sanctuary framed by frangipani trees, steps from the lap pool and morning espresso bar.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-best-6',
    tier: 'best',
    badge: 'Best Price',
    name: 'Family Bay Twin Room',
    size: 62,
    beds: 2,
    capacity: 4,
    rating: 4.9,
    price: 195,
    description:
      'Spacious twin-bed coastal room designed for friends or families, with blackout linen and coastal terrace seating.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-best-7',
    tier: 'best',
    badge: 'Best Price',
    name: 'Breeze Terrace King Room',
    size: 50,
    beds: 1,
    capacity: 2,
    rating: 4.87,
    price: 155,
    description:
      'Bright coastal king room with private garden patio, rainfall shower, and complimentary resort bicycles.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
  {
    id: 'extra-best-8',
    tier: 'best',
    badge: 'Best Price',
    name: 'Coastal Grove 3-Bed Family',
    size: 140,
    beds: 3,
    capacity: 6,
    rating: 4.92,
    price: 310,
    description:
      'Value-forward multi-bedroom retreat ideal for extended families, featuring a shared living deck and garden path.',
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=85',
      },
    ],
  },
];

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

function HoverHint({ text, children, align = 'left' }) {
  const posCls = align === 'right' ? 'right-0' : 'left-0';

  return (
    <span className="relative group/tip inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150 absolute bottom-full ${posCls} mb-2 z-50 w-max max-w-[230px] px-2.5 py-1.5 rounded-lg bg-[#102A34] text-white text-[11px] font-medium leading-snug shadow-xl border border-[#C89B4B]/40`}
      >
        {text}
      </span>
    </span>
  );
}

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

  const allRooms = useMemo(() => {
    const existingIds = new Set(rooms.map((r) => r.id));
    const extras = EXTRA_SUITES.filter((r) => !existingIds.has(r.id));
    return [...rooms, ...extras];
  }, [rooms]);

  const filteredRooms = useMemo(() => applySuiteFilters(allRooms, filters), [allRooms, filters]);

  const hasActiveFilter =
    filters.tier !== 'all' ||
    filters.beds !== 'any' ||
    filters.budget !== 'any' ||
    filters.sort !== 'featured';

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
      {/* Page Hero Banner */}
      <section className="relative h-[260px] sm:h-[320px] lg:h-[340px] flex items-end overflow-hidden">
        <img
          src={HERO_SLIDES[0]?.url}
          alt="Suites & Private Villas"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1215]/85 via-[#0b1215]/45 to-[#0b1215]/30 pointer-events-none" />
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10 text-white space-y-2">
          <div className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5C17B]">
            ACCOMMODATIONS
          </div>
          <h1 className="font-luxury text-3xl sm:text-5xl font-normal tracking-tight">
            Suites &amp; Private Villas
          </h1>
          <p className="text-xs sm:text-base text-slate-200 max-w-2xl">
            Every stay includes express QR check-in, daily coastal breakfast, and direct beachfront access.
          </p>
        </div>
      </section>

      {/* Main Content: High-Contrast Left Filter Sidebar + Balanced Card Grid */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
          {/* Left Filter Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 min-w-0 lg:sticky lg:top-24 self-start z-10">
            <div
              className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border space-y-5 ${
                isDark
                  ? 'bg-[#111c21] border-white/12'
                  : 'bg-white border-stone-200/90 shadow-[0_8px_30px_rgb(15,23,42,0.06)]'
              }`}
            >
              {/* Obvious Filter Header */}
              <div className="pb-3.5 border-b border-stone-200 dark:border-white/10 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <HoverHint text="Combine collection, beds, and nightly budget to narrow suites">
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B]/20 dark:text-[#F1D399] text-xs font-bold cursor-help">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Filter &amp; Find Suites</span>
                    </div>
                  </HoverHint>

                  {hasActiveFilter && (
                    <HoverHint text="Clear all active filters and show every suite" align="right">
                      <button
                        type="button"
                        onClick={resetAll}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#8f671c] dark:text-[#E5C17B] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    </HoverHint>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Tap any option below — e.g. VIP Villas + 1 Bed — to narrow stays instantly.
                </p>

                {activeSummary.length > 0 && (
                  <div className="text-xs font-bold text-[#102A34] dark:text-[#E5C17B] pt-0.5">
                    Active: {activeSummary.join(' · ')}
                  </div>
                )}
              </div>

              {/* 1. Collection */}
              <div className="space-y-2">
                <HoverHint text="Filter by villa or suite category">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300 cursor-help">
                    <Sparkles className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
                    <span>Collection</span>
                  </div>
                </HoverHint>
                <div className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
                  {COLLECTION_OPTIONS.map((opt) => {
                    const active = filters.tier === opt.id;
                    const count =
                      opt.id === 'all'
                        ? allRooms.length
                        : allRooms.filter((r) => r.tier === opt.id).length;
                    return (
                      <HoverHint key={opt.id} text={opt.tip}>
                        <button
                          type="button"
                          onClick={() => updateFilter({ tier: opt.id })}
                          className={`w-full h-9 px-3 rounded-xl text-xs font-bold flex items-center justify-between gap-2 border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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
                      </HoverHint>
                    );
                  })}
                </div>
              </div>

              {/* 2. Bedrooms */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <HoverHint text="Filter by number of beds in the room or villa">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300 cursor-help">
                    <BedDouble className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
                    <span>Bedrooms</span>
                  </div>
                </HoverHint>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
                  {BED_OPTIONS.map((opt) => (
                    <HoverHint key={opt.id} text={opt.tip}>
                      <button
                        type="button"
                        onClick={() => updateFilter({ beds: opt.id })}
                        className={`w-full h-9 px-2.5 rounded-xl text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                          filters.beds === opt.id ? activePill : idlePill
                        }`}
                      >
                        {opt.label}
                      </button>
                    </HoverHint>
                  ))}
                </div>
              </div>

              {/* 3. Nightly Rate */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <HoverHint text="Filter by nightly price range in USD">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300 cursor-help">
                    <Wallet className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
                    <span>Nightly Rate</span>
                  </div>
                </HoverHint>
                <div className="grid grid-cols-2 gap-1.5">
                  {BUDGET_OPTIONS.map((opt) => (
                    <HoverHint key={opt.id} text={opt.tip}>
                      <button
                        type="button"
                        onClick={() => updateFilter({ budget: opt.id })}
                        className={`w-full h-9 px-2.5 rounded-xl text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                          filters.budget === opt.id ? activePill : idlePill
                        }`}
                      >
                        {opt.label}
                      </button>
                    </HoverHint>
                  ))}
                </div>
              </div>

              {/* 4. Sort & Count */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <HoverHint text="Change how matching suites are ordered">
                    <span className="cursor-help">Sort By</span>
                  </HoverHint>
                  <HoverHint text="Matching suites out of total catalog" align="right">
                    <span className="font-mono-code text-[#102A34] dark:text-[#E5C17B] cursor-help">
                      {filteredRooms.length}/{allRooms.length}
                    </span>
                  </HoverHint>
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

          {/* Right Suites: Balanced 2-col blocks when unfiltered, clean grid when filtered */}
          <div ref={resultsRef} className="flex-1 min-w-0 w-full scroll-mt-24 space-y-12">
            {!hasActiveFilter ? (
              BLOCK_META.map((block) => {
                const items = allRooms.filter((r) => r.tier === block.tier);
                if (items.length === 0) return null;
                return (
                  <div key={block.tier} className="space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                          {block.eyebrow}
                        </span>
                        <h2 className="font-luxury text-3xl sm:text-4xl font-normal tracking-tight mt-0.5">
                          {block.title}
                        </h2>
                        <p className="text-xs sm:text-sm opacity-75 mt-1">{block.subtitle}</p>
                      </div>
                      <span className="text-xs font-mono-code font-bold opacity-75">
                        {items.length} suites
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {items.map((room) => (
                        <SuiteCard
                          key={room.id}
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
                      ))}
                    </div>
                  </div>
                );
              })
            ) : filteredRooms.length === 0 ? (
              <div
                className={`p-12 rounded-3xl border text-center space-y-3 ${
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
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredRooms.map((room) => (
                  <SuiteCard
                    key={room.id}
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
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}