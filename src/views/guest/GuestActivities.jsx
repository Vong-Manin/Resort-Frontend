'use client';

/**
 * Activities & Spa Rituals showcase page.
 * - Fetches live Activities data from Laravel API (/api/services -> MySQL)
 * - Clean UX: removed intrusive HoverHint tooltips from self-explanatory filter controls
 * - Responsive filter sidebar (scrollable mobile pills + compact 4-col tablet price grid)
 */

// === SECTION 1: IMPORTS ===
import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Clock,
  Compass,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { HERO_SLIDES } from '../../data/media';
import { formatMoney } from '../../utils/helpers';
import { resortApi } from '../../lib/api';

// === SECTION 2: FILTER OPTIONS & CLASSIFIER ===
const FALLBACK_IMG = HERO_SLIDES[2]?.url || HERO_SLIDES[0]?.url;

const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Categories' },
  { id: 'spa', label: 'Spa & Wellness' },
  { id: 'yoga', label: 'Yoga & Breathwork' },
  { id: 'excursions', label: 'Island Excursions' },
  { id: 'transfers', label: 'Transfers & Charters' },
];

const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any Price' },
  { id: 'under-60', label: 'Under $60' },
  { id: '60-150', label: '$60 – $150' },
  { id: 'over-150', label: '$150+' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

const BLOCK_META = [
  {
    id: 'spa',
    eyebrow: 'BOTANICAL SANCTUARY',
    title: 'Spa & Wellness Rituals',
    subtitle: 'Kru Khmer herbal compresses, hydrotherapy, and restorative body glows.',
  },
  {
    id: 'yoga',
    eyebrow: 'MINDFUL MOVEMENT',
    title: 'Yoga & Breathwork',
    subtitle: 'Cliffside sunrise flows, sound baths, and guided coastal meditation.',
  },
  {
    id: 'excursions',
    eyebrow: 'COASTAL DISCOVERY',
    title: 'Island Excursions',
    subtitle: 'National park hikes, pepper farm tours, and Koh Tonsay boat trips.',
  },
  {
    id: 'transfers',
    eyebrow: 'PRIVATE ARRIVALS',
    title: 'Transfers & Charters',
    subtitle: 'Chauffeur SUVs, sunset catamarans, and bespoke bay crossings.',
  },
];

function classifyActivity(item) {
  const cat = String(item.category || '').toLowerCase();
  const title = String(item.name || '').toLowerCase();
  if (
    cat.includes('transfer') ||
    cat.includes('charter') ||
    title.includes('transfer') ||
    title.includes('catamaran') ||
    title.includes('speedboat') ||
    title.includes('chauffeur') ||
    title.includes('tender')
  ) {
    return 'transfers';
  }
  if (
    cat.includes('yoga') ||
    cat.includes('breath') ||
    title.includes('yoga') ||
    title.includes('sound bath') ||
    title.includes('yin') ||
    title.includes('aerial')
  ) {
    return 'yoga';
  }
  if (
    cat.includes('excursion') ||
    cat.includes('tour') ||
    title.includes('hike') ||
    title.includes('tour') ||
    title.includes('snorkel') ||
    title.includes('market') ||
    title.includes('salt fields')
  ) {
    return 'excursions';
  }
  return 'spa';
}

// === SECTION 3: GUEST ACTIVITIES COMPONENT ===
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

  const allItems = useMemo(() => {
    return services.filter((s) =>
      ['spa', 'wellness', 'yoga', 'excursions', 'tours', 'transfers', 'charters'].includes(
        String(s.category || '').toLowerCase()
      )
    );
  }, [services]);

  const filteredItems = useMemo(() => {
    const matched = allItems.filter((item) => {
      const bucket = classifyActivity(item);
      if (category !== 'all' && bucket !== category) return false;
      const price = Number(item.price || 0);
      if (budget === 'under-60' && price >= 60) return false;
      if (budget === '60-150' && (price < 60 || price > 150)) return false;
      if (budget === 'over-150' && price <= 150) return false;
      return true;
    });

    if (sort === 'price-asc') return [...matched].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'price-desc') return [...matched].sort((a, b) => Number(b.price) - Number(a.price));
    return matched;
  }, [allItems, category, budget, sort]);

  const hasActiveFilter = category !== 'all' || budget !== 'any' || sort !== 'featured';

  const scrollToResults = () => {
    requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  };

  const resetAll = () => {
    setCategory('all');
    setBudget('any');
    setSort('featured');
    scrollToResults();
  };

  const activePill =
    'bg-[#102A34] text-[#F1D399] border-[#102A34] dark:bg-[#C89B4B] dark:text-[#091217] dark:border-[#C89B4B] shadow-sm';
  const idlePill = isDark
    ? 'bg-[#0b1215] border-white/15 text-slate-200 hover:border-[#C89B4B]'
    : 'bg-white border-stone-300/90 text-[#182026] hover:border-[#102A34]/60';

  const heroImg = HERO_SLIDES[2]?.url || HERO_SLIDES[0]?.url;

  const groupedBlocks = useMemo(() => {
    return BLOCK_META.map((meta) => ({
      ...meta,
      items: filteredItems.filter((item) => classifyActivity(item) === meta.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredItems]);

  const renderCard = (item) => (
    <article
      key={item.id}
      onClick={() => onOpenService?.(item)}
      className={`group cursor-pointer rounded-3xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 ${
        isDark
          ? 'bg-[#111c21] border-white/[0.09] hover:border-[#C89B4B]/60'
          : 'bg-white border-stone-200/85 shadow-[0_10px_30px_rgb(15,23,42,0.05)] hover:shadow-[0_18px_42px_rgb(15,23,42,0.11)] hover:border-[#102A34]/35'
      }`}
    >
      <div className="relative h-44 sm:h-48 overflow-hidden bg-stone-100 dark:bg-[#0b1215]">
        <img
          src={item.image || FALLBACK_IMG}
          alt={item.name}
          onError={(e) => {
            if (e.currentTarget.dataset.fallbackApplied) return;
            e.currentTarget.dataset.fallbackApplied = '1';
            e.currentTarget.src = FALLBACK_IMG;
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#102A34] text-[#F1D399] text-[10px] font-bold uppercase tracking-wider shadow">
          {classifyActivity(item).toUpperCase()}
        </span>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs opacity-70">
            <Clock className="w-3.5 h-3.5 text-[#C89B4B] shrink-0" />
            <span>{item.duration || '90 min'} · Available Daily</span>
          </div>
          <h3 className="font-luxury text-xl sm:text-2xl font-normal tracking-tight leading-snug group-hover:text-[#9a6f1d] dark:group-hover:text-[#E5C17B] transition-colors">
            {item.name}
          </h3>
          <p className="text-xs sm:text-sm opacity-75 leading-relaxed line-clamp-3">
            {item.description}
          </p>
        </div>

        <div className="pt-3.5 border-t border-stone-200/75 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-code text-base font-bold text-[#9a6f1d] dark:text-[#E5C17B]">
            {formatMoney(item.price, currency)}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenService?.(item);
            }}
            className="h-9 px-3.5 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>Reserve</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <div className="pb-16 sm:pb-20 space-y-8 sm:space-y-10">
      {/* --- 3A. Hero Banner --- */}
      <section className="relative h-[240px] sm:h-[310px] lg:h-[340px] flex items-end overflow-hidden">
        <img
          src={heroImg}
          alt="Activities & Spa Rituals"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1215]/85 via-[#0b1215]/45 to-[#0b1215]/30 pointer-events-none" />
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-7 sm:pb-10 text-white space-y-2">
          <div className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5C17B]">
            WELLNESS &amp; ISLAND ADVENTURE
          </div>
          <h1 className="font-luxury text-3xl sm:text-5xl font-normal tracking-tight">
            {t?.nav?.activities || 'Activities & Spa Rituals'}
          </h1>
          <p className="text-xs sm:text-base text-slate-200 max-w-2xl">
            Traditional Kru Khmer botanical spa rituals, cliffside sunrise yoga, island excursions, and private charters.
          </p>
        </div>
      </section>

      {/* --- 3B. Main Content: Sidebar + Grouped Grid --- */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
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
              <div className="pb-3.5 border-b border-stone-200 dark:border-white/10 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B]/20 dark:text-[#F1D399] text-xs font-bold">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filter Activities</span>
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
                  Browse across 4 categories — sections stay separated even when filtered.
                </p>
              </div>

              {/* 1. Category (auto-width scrollable chips on Mobile/Tablet) */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <Sparkles className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
                  <span>Category</span>
                </div>
                <div className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
                  {CATEGORY_OPTIONS.map((opt) => {
                    const active = category === opt.id;
                    const count =
                      opt.id === 'all'
                        ? allItems.length
                        : allItems.filter((i) => classifyActivity(i) === opt.id).length;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setCategory(opt.id);
                          scrollToResults();
                        }}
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

              {/* 2. Price Tier */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <Wallet className="w-3.5 h-3.5 text-[#9a6f1d] dark:text-[#E5C17B]" />
                  <span>Price Tier</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
                  {BUDGET_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setBudget(opt.id);
                        scrollToResults();
                      }}
                      className={`w-full h-9 px-2.5 rounded-xl text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                        budget === opt.id ? activePill : idlePill
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Sort & Count */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <span>Sort By</span>
                  <span className="font-mono-code text-[#102A34] dark:text-[#E5C17B]">
                    {filteredItems.length} of {allItems.length}
                  </span>
                </div>
                <div className="relative flex items-center">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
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

          {/* Right Activities Grid */}
          <div ref={resultsRef} className="flex-1 min-w-0 w-full scroll-mt-24 space-y-10 sm:space-y-12">
            {loading ? (
              <div
                className={`p-10 sm:p-12 rounded-3xl border text-center text-sm opacity-75 ${
                  isDark
                    ? 'bg-[#111c21] border-white/[0.08]'
                    : 'bg-white border-stone-200/80'
                }`}
              >
                Loading activities from MySQL...
              </div>
            ) : error ? (
              <div
                className={`p-10 sm:p-12 rounded-3xl border text-center space-y-2 ${
                  isDark
                    ? 'bg-[#111c21] border-red-500/40 text-red-300'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                <h3 className="font-bold text-base">Failed to load activities from API</h3>
                <p className="text-xs font-mono-code">{error}</p>
              </div>
            ) : groupedBlocks.length === 0 ? (
              <div
                className={`p-10 sm:p-12 rounded-3xl border text-center space-y-3 ${
                  isDark
                    ? 'bg-[#111c21] border-white/[0.08]'
                    : 'bg-white border-stone-200/80'
                }`}
              >
                <h3 className="font-luxury text-2xl font-normal">
                  No activities match your selection
                </h3>
                <p className="text-sm opacity-75">
                  Try another category or price tier.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="h-10 px-5 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
                >
                  Show All Activities
                </button>
              </div>
            ) : (
              groupedBlocks.map((group) => (
                <div key={group.id} className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                        {group.eyebrow}
                      </span>
                      <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                        {group.title}
                      </h2>
                      <p className="text-xs sm:text-sm opacity-75 mt-1">{group.subtitle}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold opacity-75">
                      <Compass className="w-3.5 h-3.5 text-[#C89B4B]" />
                      {group.items.length} activities
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                    {group.items.map(renderCard)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}