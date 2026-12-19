'use client';

/**
 * Activities & Spa Rituals showcase page.
 * - 4 distinct categories (Spa & Wellness, Yoga & Breathwork, Island Excursions, Transfers & Charters)
 * - Unique image per card (overrides duplicate prop images & avoids food photos on excursions/transfers)
 * - Always grouped into labeled section blocks (even when filtered by price/sort)
 * - 3-column desktop grid (xl:grid-cols-3) matching Restaurant
 */

import React, { useState, useMemo, useRef } from 'react';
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

// Unique non-food photography pool so base items + extra items never duplicate images
const UNIQUE_ACTIVITY_IMAGES = [
  // Spa & Wellness (6 unique)
  'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=85',

  // Yoga & Breathwork (6 unique)
  'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1599447421416-3414500d18a5?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?auto=format&fit=crop&w=1400&q=85',

  // Island Excursions (6 unique — coastal/nature only, no food)
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=85',

  // Transfers & Charters (6 unique)
  'https://images.unsplash.com/photo-1500514966906-fe245eea9344?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=85',
];

const EXTRA_ACTIVITIES = [
  // Spa & Wellness
  {
    id: 'extra-spa-1',
    category: 'SPA',
    name: 'Kru Khmer Herbal Compress Ritual',
    duration: '90 min',
    price: 95,
    description:
      'Steamed plai root, kaffir lime, and tamarind poultices pressed along meridian lines to release deep muscle tension.',
  },
  {
    id: 'extra-spa-2',
    category: 'SPA',
    name: 'Sunset Lagoon Hydrotherapy',
    duration: '75 min',
    price: 78,
    description:
      'Alternating mineral plunge pools, eucalyptus steam, and warm coconut scalp massage as dusk settles.',
  },
  {
    id: 'extra-spa-3',
    category: 'SPA',
    name: 'Coconut & Sea Salt Body Glow',
    duration: '60 min',
    price: 68,
    description:
      'Gentle exfoliation using Kampot sea salt and cold-pressed virgin coconut oil for luminous coastal skin.',
  },
  {
    id: 'extra-spa-4',
    category: 'SPA',
    name: 'Royal Villa Couples Sanctuary',
    duration: '150 min',
    price: 210,
    description:
      'Private floral bath, four-hand Khmer massage, organic body wrap, and champagne service for two.',
  },
  {
    id: 'extra-spa-5',
    category: 'SPA',
    name: 'Bamboo & Neroli Facial Renewal',
    duration: '60 min',
    price: 84,
    description:
      'Lymphatic sculpting massage with cold-pressed neroli oil and mineral mist for radiant skin.',
  },

  // Yoga & Breathwork
  {
    id: 'extra-yoga-1',
    category: 'YOGA',
    name: 'Cliffside Sunrise Breath & Yoga',
    duration: '60 min',
    price: 38,
    description:
      'Guided coastal vinyasa and pranayama overlooking Kep Bay followed by warm ginger-lemongrass tea.',
  },
  {
    id: 'extra-yoga-2',
    category: 'YOGA',
    name: 'Dusk Tibetan Bowl Sound Bath',
    duration: '60 min',
    price: 45,
    description:
      'Restorative floor postures paired with resonant bronze singing bowls as twilight cools the limestone terrace.',
  },
  {
    id: 'extra-yoga-3',
    category: 'YOGA',
    name: 'Private Morning Flow Session',
    duration: '75 min',
    price: 85,
    description:
      'One-on-one alignment coaching, mobility work, and breathwork tailored on your private villa deck.',
  },
  {
    id: 'extra-yoga-4',
    category: 'YOGA',
    name: 'Retreat Recovery Yin Immersion',
    duration: '120 min',
    price: 165,
    description:
      'Extended deep-stretch yin practice, guided yoga nidra, and herbal elixir tasting in the pavilion.',
  },
  {
    id: 'extra-yoga-5',
    category: 'YOGA',
    name: 'Aerial Silk Coastal Stretch',
    duration: '60 min',
    price: 55,
    description:
      'Decompress the spine and open the shoulders in our breezy open-air garden studio.',
  },

  // Island Excursions
  {
    id: 'extra-exc-1',
    category: 'EXCURSIONS',
    name: 'Kep National Park Guided Hike',
    duration: '3 hrs',
    price: 45,
    description:
      'Shaded jungle trails with a naturalist guide, butterfly viewpoints, and panoramic Gulf lookouts.',
  },
  {
    id: 'extra-exc-2',
    category: 'EXCURSIONS',
    name: 'Kampot Pepper Farm Sunset Tour',
    duration: '3.5 hrs',
    price: 64,
    description:
      'Visit organic family pepper vines, taste fresh green and red harvests, and enjoy golden-hour river views.',
  },
  {
    id: 'extra-exc-3',
    category: 'EXCURSIONS',
    name: 'Crab Market Morning Walk',
    duration: '2 hrs',
    price: 32,
    description:
      'Stroll the historic Kep piers with our culinary host to select fresh blue crabs and coastal spices.',
  },
  {
    id: 'extra-exc-4',
    category: 'EXCURSIONS',
    name: 'Koh Tonsay Snorkel & Picnic',
    duration: '4.5 hrs',
    price: 115,
    description:
      'Wooden boat transfer to Rabbit Island with reef snorkeling equipment and a beachside hamper lunch.',
  },
  {
    id: 'extra-exc-5',
    category: 'EXCURSIONS',
    name: 'Salt Fields Golden Hour Walk',
    duration: '2 hrs',
    price: 40,
    description:
      'Explore geometric coastal salt pans and traditional harvesting huts with our local historian.',
  },

  // Transfers & Charters
  {
    id: 'extra-tr-1',
    category: 'TRANSFERS',
    name: 'Sunset Catamaran Champagne Sail',
    duration: '2.5 hrs',
    price: 165,
    description:
      'Glide across Kep Bay with chilled sparkling wine, acoustic playlists, and front-row coastal sunsets.',
  },
  {
    id: 'extra-tr-2',
    category: 'TRANSFERS',
    name: 'Private Chauffeur Airport Transfer',
    duration: '2.5 hrs',
    price: 185,
    description:
      'Door-to-door luxury SUV transfer between Phnom Penh International Airport and Sea Breeze Resort.',
  },
  {
    id: 'extra-tr-3',
    category: 'TRANSFERS',
    name: 'Koh Tonsay Speedboat Crossing',
    duration: '35 min',
    price: 55,
    description:
      'Direct private speedboat shuttle from our jetty to Rabbit Island with chilled towels.',
  },
  {
    id: 'extra-tr-4',
    category: 'TRANSFERS',
    name: 'Kampot River Town Chauffeur',
    duration: '4 hrs',
    price: 95,
    description:
      'Flexible private car and driver for riverside cafes, colonial architecture walks, and evening return.',
  },
  {
    id: 'extra-tr-5',
    category: 'TRANSFERS',
    name: 'Private Bay Tender Charter',
    duration: '3 hrs',
    price: 220,
    description:
      'Bespoke wooden tender with skipper, cold drinks, and flexible cove stops around the archipelago.',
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

export function GuestActivities({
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
      ['spa', 'wellness', 'yoga', 'excursions', 'tours', 'transfers', 'charters'].includes(
        String(s.category || '').toLowerCase()
      )
    );
    const merged = base.length > 0 ? base : services;
    const existingIds = new Set(merged.map((i) => i.id));
    const extras = EXTRA_ACTIVITIES.filter((i) => !existingIds.has(i.id));
    const combined = [...merged, ...extras];

    // Assign a distinct non-repeating photo per bucket index
    const bucketCounters = { spa: 0, yoga: 0, excursions: 0, transfers: 0 };
    const bucketOffsets = { spa: 0, yoga: 6, excursions: 12, transfers: 18 };

    return combined.map((item) => {
      const bucket = classifyActivity(item);
      const idx = bucketOffsets[bucket] + (bucketCounters[bucket] % 6);
      bucketCounters[bucket] += 1;
      return {
        ...item,
        image: UNIQUE_ACTIVITY_IMAGES[idx] || item.image || FALLBACK_IMG,
      };
    });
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
        <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#102A34] text-[#F1D399] text-[10px] font-bold uppercase tracking-wider shadow">
          {classifyActivity(item).toUpperCase()}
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
          alt="Activities & Spa Rituals"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1215]/85 via-[#0b1215]/45 to-[#0b1215]/30 pointer-events-none" />
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10 text-white space-y-2">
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

      {/* Main Content */}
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
                    <HoverHint text="Clear activity filters" align="right">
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
                  Browse across 4 categories — sections stay separated even when filtered.
                </p>
              </div>

              {/* 1. Category (4 categories + All) */}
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
                  <HoverHint text="Order activities within each block">
                    <span className="cursor-help">Sort By</span>
                  </HoverHint>
                  <HoverHint text="Matching activities out of total catalog" align="right">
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

          {/* Right Activities: Always grouped into distinct category blocks */}
          <div ref={resultsRef} className="flex-1 min-w-0 w-full scroll-mt-24 space-y-12">
            {groupedBlocks.length === 0 ? (
              <div
                className={`p-12 rounded-3xl border text-center space-y-3 ${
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
                      <h2 className="font-luxury text-3xl sm:text-4xl font-normal tracking-tight mt-0.5">
                        {group.title}
                      </h2>
                      <p className="text-xs sm:text-sm opacity-75 mt-1">{group.subtitle}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold opacity-75">
                      <Compass className="w-3.5 h-3.5 text-[#C89B4B]" />
                      {group.items.length} activities
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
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