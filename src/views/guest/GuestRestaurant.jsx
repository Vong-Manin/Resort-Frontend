'use client';

/**
 * Coastal Restaurant & Drinks showcase page.
 * - High-contrast Left Filter Sidebar (Category, Price Tier, Sort)
 * - 3-column desktop card grid (xl:grid-cols-3) with balanced item counts so rows stay full
 * - Safe image fallbacks so no card ever displays a broken image
 */

import React, { useState, useMemo, useRef } from 'react';
import {
  ChevronDown,
  Clock,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { HERO_SLIDES } from '../../data/media';
import { formatMoney } from '../../utils/helpers';

const FALLBACK_IMG = HERO_SLIDES[1]?.url || HERO_SLIDES[0]?.url;

const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Offerings' },
  { id: 'dining', label: 'Dining & Tasting' },
  { id: 'drinks', label: 'Cocktails & Bar' },
];

const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any Price' },
  { id: 'under-35', label: 'Under $35' },
  { id: '35-65', label: '$35 – $65' },
  { id: 'over-65', label: '$65+' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

const EXTRA_OFFERINGS = [
  // Dining & Tasting extras (fills rows cleanly)
  {
    id: 'extra-rest-1',
    category: 'Dining',
    name: 'Kep Blue Crab Claypot Feast',
    duration: '120 min',
    price: 74,
    description:
      'Whole steamed Kep blue crab simmered with green Kampot peppercorns, lemongrass broth, and jasmine rice.',
    image:
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-rest-2',
    category: 'Dining',
    name: 'Charcoal Gulf Catch Platter',
    duration: '105 min',
    price: 62,
    description:
      'Wood-grilled snapper, prawns, and squid glazed with calamansi butter and coastal herb chimichurri.',
    image:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-rest-3',
    category: 'Dining',
    name: 'Khmer Heritage Degustation',
    duration: '150 min',
    price: 88,
    description:
      'Seven-course royal-inspired coastal menu celebrating heirloom rice, smoked fish, and palm-sugar desserts.',
    image:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-rest-4',
    category: 'Dining',
    name: 'Sunlit Garden Brunch Table',
    duration: '90 min',
    price: 32,
    description:
      'Avocado sourdough, poached farm eggs, cold-pressed tropical juices, and warm cardamom pastries.',
    image:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-rest-5',
    category: 'Dining',
    name: 'Wood-Fired Reef Lobster Table',
    duration: '120 min',
    price: 96,
    description:
      'Butter-poached spiny lobster with roasted garlic, Kampot lime leaf oil, and charred baby bok choy.',
    image:
      'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-rest-6',
    category: 'Dining',
    name: 'Beachfront Lantern Chef Counter',
    duration: '135 min',
    price: 82,
    description:
      'Front-row tasting counter directly on the sand with live hearth searing and herbal coastal broths.',
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85',
  },

  // Cocktails & Cellar Bar extras (fills 2x3 rows cleanly)
  {
    id: 'extra-bar-1',
    category: 'Drinks',
    name: 'Kampot Pepper Negroni Flight',
    duration: '60 min',
    price: 28,
    description:
      'Three botanical twists on the classic negroni infused with aged Kampot red pepper and blood orange.',
    image:
      'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-bar-2',
    category: 'Drinks',
    name: 'Tidewater Cellar Pairing',
    duration: '90 min',
    price: 78,
    description:
      'Sommelier-led tasting of biodynamic coastal wines and artisanal cheeses overlooking the bay.',
    image:
      'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-bar-3',
    category: 'Drinks',
    name: 'Coconut & Pandan Spritz Bar',
    duration: '60 min',
    price: 22,
    description:
      'Refreshing zero-proof and low-ABV coastal spritzes chilled with young coconut water and pandan leaf.',
    image: FALLBACK_IMG,
  },
  {
    id: 'extra-bar-4',
    category: 'Drinks',
    name: 'Smoked Tamarind Sunset Sour',
    duration: '60 min',
    price: 24,
    description:
      'Silky coastal sour shaken with caramelized tamarind, charred lime peel, and botanical bitters.',
    image:
      'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-bar-5',
    category: 'Drinks',
    name: 'Artisanal Mezcal & Pomelo Bar',
    duration: '75 min',
    price: 34,
    description:
      'Agave pours balanced with pink pomelo reduction, sea-salt rim, and fresh Thai basil.',
    image:
      'https://images.unsplash.com/photo-1551024709-8f23befd6f87?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'extra-bar-6',
    category: 'Drinks',
    name: 'Private Sunset Champagne Lounge',
    duration: '90 min',
    price: 110,
    description:
      'Reserved daybed service with grower champagne, oysters on ice, and chilled tropical digestifs.',
    image:
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1400&q=85',
  },
];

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

function isDrinkCategory(cat) {
  return ['drinks', 'bar', 'cocktails'].includes(String(cat || '').toLowerCase());
}

export function GuestRestaurant({
  t,
  services = [],
  isDark,
  currency,
  onOpenService,
}) {
  const [category, setCategory] = useState('all');
  const [budget, setBudget] = useState('any');
  const [sort, setSort] = useState('featured');
  const resultsRef = useRef(null);

  const allItems = useMemo(() => {
    const base = services.filter((s) =>
      ['dining', 'drinks', 'bar', 'restaurant', 'cocktails'].includes(
        String(s.category || '').toLowerCase()
      )
    );
    const merged = base.length > 0 ? base : services;
    const existingIds = new Set(merged.map((i) => i.id));
    const extras = EXTRA_OFFERINGS.filter((i) => !existingIds.has(i.id));
    return [...merged, ...extras];
  }, [services]);

  const filteredItems = useMemo(() => {
    const matched = allItems.filter((item) => {
      const drink = isDrinkCategory(item.category);
      if (category === 'dining' && drink) return false;
      if (category === 'drinks' && !drink) return false;
      const price = Number(item.price || 0);
      if (budget === 'under-35' && price >= 35) return false;
      if (budget === '35-65' && (price < 35 || price > 65)) return false;
      if (budget === 'over-65' && price <= 65) return false;
      return true;
    });

    if (sort === 'price-asc') return [...matched].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...matched].sort((a, b) => b.price - a.price);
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

  const heroImg = HERO_SLIDES[1]?.url || HERO_SLIDES[0]?.url;

  const diningGroup = filteredItems.filter((i) => !isDrinkCategory(i.category));
  const barGroup = filteredItems.filter((i) => isDrinkCategory(i.category));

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
      <div className="relative h-48 overflow-hidden bg-stone-100 dark:bg-[#0b1215]">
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
        <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#C89B4B] text-[#091217] text-[10px] font-bold uppercase tracking-wider shadow">
          {item.category || 'DINING'}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs opacity-70">
            <Clock className="w-3.5 h-3.5 text-[#C89B4B]" />
            <span>{item.duration || '90 min'} · Available Daily</span>
          </div>
          <h3 className="font-luxury text-2xl font-normal tracking-tight leading-snug group-hover:text-[#9a6f1d] dark:group-hover:text-[#E5C17B] transition-colors">
            {item.name}
          </h3>
          <p className="text-sm opacity-75 leading-relaxed line-clamp-3">
            {item.description}
          </p>
        </div>

        <div className="pt-3.5 border-t border-stone-200/75 dark:border-white/10 flex items-center justify-between gap-2">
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
      {/* Page Hero Banner */}
      <section className="relative h-[260px] sm:h-[320px] lg:h-[340px] flex items-end overflow-hidden">
        <img
          src={heroImg}
          alt="Coastal Restaurant & Drinks"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1215]/85 via-[#0b1215]/45 to-[#0b1215]/30 pointer-events-none" />
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10 text-white space-y-2">
          <div className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5C17B]">
            CULINARY JOURNEY · KEP BAY
          </div>
          <h1 className="font-luxury text-3xl sm:text-5xl font-normal tracking-tight">
            {t?.nav?.restaurant || 'Coastal Restaurant & Drinks'}
          </h1>
          <p className="text-xs sm:text-base text-slate-200 max-w-2xl">
            Freshly landed Kep blue crab, organic Kampot peppercorn menus, and handcrafted sunset cocktails.
          </p>
        </div>
      </section>

      {/* Main Content: Left Filter Sidebar + Full 3-Column Desktop Grid */}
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
                    <span>Filter Dining</span>
                  </div>

                  {hasActiveFilter && (
                    <HoverHint text="Clear dining filters" align="right">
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
                  Filter tasting menus, cocktails, or price tiers.
                </p>
              </div>

              {/* 1. Category */}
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
                        : opt.id === 'drinks'
                        ? allItems.filter((i) => isDrinkCategory(i.category)).length
                        : allItems.filter((i) => !isDrinkCategory(i.category)).length;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setCategory(opt.id);
                          scrollToResults();
                        }}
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
                <div className="grid grid-cols-2 gap-1.5">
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

              {/* 3. Sort */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-white/10">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-300">
                  <HoverHint text="Order menu items">
                    <span className="cursor-help">Sort By</span>
                  </HoverHint>
                  <HoverHint text="Matching offerings out of total menu" align="right">
                    <span className="font-mono-code text-[#102A34] dark:text-[#E5C17B] cursor-help">
                      {filteredItems.length}/{allItems.length}
                    </span>
                  </HoverHint>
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

          {/* Right Offerings */}
          <div ref={resultsRef} className="flex-1 min-w-0 w-full scroll-mt-24 space-y-12">
            {!hasActiveFilter ? (
              <>
                {diningGroup.length > 0 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                          CHEF TABLES
                        </span>
                        <h2 className="font-luxury text-3xl sm:text-4xl font-normal tracking-tight mt-0.5">
                          Coastal Dining &amp; Tasting
                        </h2>
                        <p className="text-xs sm:text-sm opacity-75 mt-1">
                          Morning breakfasts, Kep blue crab feasts, and Khmer degustation menus.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold opacity-75">
                        <UtensilsCrossed className="w-3.5 h-3.5 text-[#C89B4B]" />
                        {diningGroup.length} experiences
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                      {diningGroup.map(renderCard)}
                    </div>
                  </div>
                )}

                {barGroup.length > 0 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-white/10">
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                          GOLDEN HOUR
                        </span>
                        <h2 className="font-luxury text-3xl sm:text-4xl font-normal tracking-tight mt-0.5">
                          Cocktails &amp; Cellar Bar
                        </h2>
                        <p className="text-xs sm:text-sm opacity-75 mt-1">
                          Kampot pepper infusions, cellar pairings, and coastal spritzes.
                        </p>
                      </div>
                      <span className="text-xs font-mono-code font-bold opacity-75">
                        {barGroup.length} experiences
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                      {barGroup.map(renderCard)}
                    </div>
                  </div>
                )}
              </>
            ) : filteredItems.length === 0 ? (
              <div
                className={`p-12 rounded-3xl border text-center space-y-3 ${
                  isDark
                    ? 'bg-[#111c21] border-white/[0.08]'
                    : 'bg-white border-stone-200/80'
                }`}
              >
                <h3 className="font-luxury text-2xl font-normal">
                  No dining experiences match your selection
                </h3>
                <p className="text-sm opacity-75">
                  Try another category or price tier.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="h-10 px-5 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
                >
                  Show All Offerings
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredItems.map(renderCard)}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}