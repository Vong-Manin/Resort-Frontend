'use client';

/**
 * Editorial Home page component for Sea Breeze Resort (Next.js App Router).
 * - Responsive across Mobile (<640px), Tablet (640px–1023px), and Desktop (1024px+)
 * - Fixed Hero height to eliminate layout shift during typewriter/slide transitions
 * - 3 distinct suite layouts (VIP split showcase, Signature 3-col gallery, Deluxe rows)
 * - Contained banners for Dining & Spa/Activities, Reviews Modal, and Kep Location card
 */

// === SECTION 1: IMPORTS ===
import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Star,
  Sun,
  Waves,
  X,
} from 'lucide-react';
import { HERO_SLIDES, TERRACE_IMG, TERRACE_IMG_2 } from '../../data/media';
import { GUEST_REVIEWS } from '../../data/reviews';
import { TRANSLATIONS } from '../../data/translations';
import { formatMoney } from '../../utils/helpers';
import {
  KhmerPkaChanBackdrop,
  KhmerDivider,
  LuxuryTierBadge,
  RevealOnScroll,
  Tooltip,
} from '../../components/common/UIPrimitives';
import { LuxuryDateRangePicker } from '../../components/common/LuxuryDateRangePicker';
import {
  EditorialSuiteShowcaseCard,
  EditorialExperienceShowcaseCard,
} from '../../components/cards/ShowcaseCards';

// === SECTION 2: GUEST HOME COMPONENT ===
export function GuestHome({
  t,
  isDark,
  currency,
  rooms = [],
  services = [],
  onDetails,
  onAvailabilitySearch,
  navigate,
}) {
  // --- 2A. Component State ---
  const [heroIdx, setHeroIdx] = useState(0);
  const [activeVipIdx, setActiveVipIdx] = useState(0);
  const [reviewPage, setReviewPage] = useState(0);
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('All');
  const [typedTitle, setTypedTitle] = useState('');
  const [kepTime, setKepTime] = useState('');

  // --- 2B. Active Hero Slide & Copy ---
  const slide = HERO_SLIDES[heroIdx];
  const heroCopy = t.hero?.slides?.[heroIdx] || slide;
  const fullTitle = heroCopy.title || '';

  // --- 2C. Side Effects (Carousel, Typewriter, Kep Clock, Modal Escape) ---
  useEffect(() => {
    const id = setInterval(() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length), 7000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setTypedTitle('');
    let charIndex = 0;

    const timer = setInterval(() => {
      charIndex += 1;
      setTypedTitle(fullTitle.slice(0, charIndex));
      if (charIndex >= fullTitle.length) {
        clearInterval(timer);
      }
    }, 28);

    return () => clearInterval(timer);
  }, [fullTitle]);

  useEffect(() => {
    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Phnom_Penh',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
      setKepTime(formatted);
    };
    updateClock();
    const clockTimer = setInterval(updateClock, 30000);
    return () => clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    if (!reviewsModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setReviewsModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reviewsModalOpen]);

  // --- 2D. Derived Data & Helpers ---
  const prevSlide = () => setHeroIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const vipRooms = rooms.filter((r) => r.tier === 'vip').slice(0, 3);
  const suiteRooms = rooms.filter((r) => r.tier === 'suite').slice(0, 3);
  const bestRooms = rooms.filter((r) => r.tier === 'best').slice(0, 3);

  const visibleServices = services.filter((s) => s.active);
  const diningServices = visibleServices.filter((s) => s.category === 'Dining').slice(0, 3);
  const spaAndActivities = [
    ...visibleServices.filter((s) => s.category === 'Spa'),
    ...visibleServices
      .filter((s) => s.category === 'Excursions')
      .sort((a, b) => (b.name.includes('Yacht') ? 1 : 0) - (a.name.includes('Yacht') ? 1 : 0)),
  ].slice(0, 3);

  const totalReviewPages = Math.ceil(GUEST_REVIEWS.length / 2);
  const visibleReviews = GUEST_REVIEWS.slice(reviewPage * 2, reviewPage * 2 + 2);
  const filteredModalReviews =
    reviewFilter === 'All'
      ? GUEST_REVIEWS
      : GUEST_REVIEWS.filter((r) => r.categories.includes(reviewFilter));

  const heroT = t.hero || TRANSLATIONS.EN.hero;
  const statsT = t.stats || TRANSLATIONS.EN.stats;
  const storyT = t.story || TRANSLATIONS.EN.story;
  const secT = t.sections || TRANSLATIONS.EN.sections;

  const storyHighlights = [
    {
      num: '01',
      label: 'Private Plunge Pools',
      desc: 'Saltwater infinity terraces overlooking calm Gulf tides.',
      img: rooms[0]?.gallery?.[0]?.url || HERO_SLIDES[0]?.url || null,
      target: 'home-vip',
    },
    {
      num: '02',
      label: 'Kep Crab Dining',
      desc: 'Freshly landed blue crab and organic Kampot pepper menus.',
      img: services[1]?.image || HERO_SLIDES[5]?.url || null,
      target: 'home-dining',
    },
    {
      num: '03',
      label: 'Cliffside Spa & Yoga',
      desc: 'Traditional Kru Khmer botanical rituals and sunrise meditation.',
      img: services[3]?.image || HERO_SLIDES[1]?.url || null,
      target: 'home-activities',
    },
    {
      num: '04',
      label: 'Island Yacht Charters',
      desc: 'Private day cruises to secluded Koh Tonsay coral coves.',
      img: services.find((s) => s.name.includes('Yacht'))?.image || HERO_SLIDES[4]?.url || null,
      target: 'home-activities',
    },
  ];

  const statsItems = [
    { v: String(rooms.length || 24), l: statsT[0], tip: 'VIP Pool Villas · Signature Suites · Deluxe Rooms' },
    { v: '140m', l: statsT[1], tip: 'Direct uncrowded Kep Bay beachfront & sunset deck' },
    { v: '4.96★', l: statsT[2], tip: 'Based on 128 verified guest stays' },
    { v: '24/7', l: statsT[3], tip: 'Round-the-clock butler, dining & transfer service' },
  ];

  // === SECTION 3: PAGE RENDER ===
  return (
    <div className="space-y-12 sm:space-y-16 pb-16 sm:pb-20">
      {/* === BLOCK 1: CINEMATIC HERO CAROUSEL === */}
      {/* Fixed height prevents layout shift; arrows hidden on mobile so text breathes cleanly */}
      <section className="relative h-[80vh] sm:h-[86vh] min-h-[600px] sm:min-h-[680px] max-h-[860px] flex items-center justify-center overflow-hidden">
        {HERO_SLIDES.map((item, idx) => (
          <img
            key={item.url}
            src={item.url}
            alt={item.title}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out will-change-transform ${
              idx === heroIdx ? 'opacity-100 animate-ken-burns' : 'opacity-0 scale-100 pointer-events-none'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b1215]/55 via-[#0b1215]/45 to-[#0b1215]/75 pointer-events-none" />

        {/* Carousel Navigation Arrows (Tablet & Desktop only) */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous Hero Slide"
          className="hidden sm:flex absolute left-4 lg:left-7 top-1/2 -translate-y-1/2 z-20 w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 shadow-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next Hero Slide"
          className="hidden sm:flex absolute right-4 lg:right-7 top-1/2 -translate-y-1/2 z-20 w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 shadow-lg"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Hero Copy & CTA Stack */}
        <div className="relative z-10 max-w-3xl w-full mx-auto px-5 sm:px-16 pt-12 sm:pt-24 pb-16 sm:pb-24 text-white text-center flex flex-col items-center space-y-5 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-semibold">
            <Sun className="w-3.5 h-3.5 text-[#E5C17B] shrink-0" />
            <span>{heroT.weather}</span>
          </div>

          <div className="space-y-3 sm:space-y-4 w-full">
            <div className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#E5C17B]">
              {heroCopy.eyebrow}
            </div>
            <h1 className="font-luxury text-3xl sm:text-5xl lg:text-5xl xl:text-6xl font-normal tracking-tight leading-[1.16] drop-shadow-sm min-h-[2.6em] sm:min-h-[2.4em]">
              {typedTitle}
              <span aria-hidden="true" className="typewriter-cursor">|</span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-slate-100 max-w-2xl mx-auto leading-relaxed drop-shadow-sm min-h-[3.2em]">
              {heroCopy.subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 pt-1 sm:pt-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => navigate('suites')}
              className="w-full max-w-[260px] sm:w-auto h-11 sm:h-12 px-6 sm:px-7 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg"
            >
              <span>{heroT.exploreSuites}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => navigate('activities')}
              className="w-full max-w-[260px] sm:w-auto h-11 sm:h-12 px-5 sm:px-6 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-semibold cursor-pointer transition-all"
            >
              {heroT.coastalExperiences}
            </button>
          </div>

          {/* Slide Indicators */}
          <div className="flex items-center justify-center gap-2 pt-2 sm:pt-3">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setHeroIdx(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  heroIdx === i ? 'w-8 sm:w-10 bg-[#C89B4B]' : 'w-3.5 sm:w-4 bg-white/40 hover:bg-white/75'
                }`}
              />
            ))}
            <span className="ml-2 text-xs font-mono-code text-white/85">
              0{heroIdx + 1} / 0{HERO_SLIDES.length}
            </span>
          </div>
        </div>
      </section>

      {/* === MAIN CONTAINED CONTENT (MAX-W-1280PX) === */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-16 lg:-mt-20 relative z-30 space-y-12 sm:space-y-16">
        {/* === BLOCK 2: AVAILABILITY PICKER & STATS BAR === */}
        <LuxuryDateRangePicker
          isDark={isDark}
          onSearch={(criteria) => {
            if (onAvailabilitySearch) onAvailabilitySearch(criteria);
            else navigate('suites');
          }}
        />

        <RevealOnScroll className="overflow-visible">
          <div
            className={`grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 rounded-3xl border overflow-visible ${
              isDark
                ? 'bg-[#111c21]/95 backdrop-blur-xl border-white/[0.08] shadow-2xl'
                : 'bg-white border-stone-200/70 shadow-[0_14px_40px_rgb(15,23,42,0.08)]'
            }`}
          >
            {statsItems.map((m, idx) => (
              <div key={m.l} className="flex justify-center overflow-visible">
                <Tooltip
                  label={m.tip}
                  position="top"
                  align={idx === 0 ? 'left' : idx === statsItems.length - 1 ? 'right' : 'center'}
                >
                  <div className="group cursor-default transition-transform duration-300 hover:-translate-y-0.5 text-center px-1 sm:px-2 py-1">
                    <div className="font-luxury text-2xl sm:text-3xl lg:text-4xl font-normal text-[#C89B4B] font-mono-code group-hover:text-[#d4b475] transition-colors">
                      {m.v}
                    </div>
                    <div className="text-[11px] sm:text-xs font-medium opacity-75 group-hover:opacity-100 mt-1 transition-opacity">
                      {m.l}
                    </div>
                  </div>
                </Tooltip>
              </div>
            ))}
          </div>
        </RevealOnScroll>

        {/* === BLOCK 3: STORY HIGHLIGHTS & OUR STORY === */}
        <section id="home-story" className="space-y-10 sm:space-y-12 scroll-mt-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {storyHighlights.map((item, idx) => (
              <RevealOnScroll key={item.num} delay={idx * 65}>
                <button
                  type="button"
                  onClick={() => scrollToSection(item.target)}
                  className="group w-full h-full flex flex-col text-left rounded-2xl overflow-hidden border border-stone-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111c21] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={item.img}
                      alt={item.label}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <span className="font-mono-code text-xs font-bold text-[#9a7836] dark:text-[#E5C17B]">
                      {item.num}
                    </span>
                    <h3 className="font-luxury text-lg sm:text-xl font-normal mt-1 text-[#182026] dark:text-white group-hover:text-[#C89B4B] transition-colors">
                      {item.label}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </button>
              </RevealOnScroll>
            ))}
          </div>

          <RevealOnScroll delay={100}>
            <div
              className={`relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center p-5 sm:p-8 lg:p-10 rounded-3xl border ${
                isDark
                  ? 'bg-[#111c21] border-white/[0.08]'
                  : 'bg-white border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)]'
              }`}
            >
              <KhmerPkaChanBackdrop tone={isDark ? 'gold' : 'sandstone'} />
              <div className="relative z-10 lg:col-span-6 space-y-4 sm:space-y-5">
                <span className="inline-block text-[11px] font-medium uppercase tracking-[0.24em] text-[#C89B4B]">
                  {storyT.eyebrow}
                </span>
                <h2 className="font-luxury text-2xl sm:text-4xl lg:text-[2.75rem] font-normal tracking-tight leading-[1.15]">
                  {storyT.title}
                </h2>
                <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>
                  {storyT.body}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('about')}
                    className="h-11 px-6 rounded-xl bg-[#102A34] hover:bg-[#19404F] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] text-white dark:text-[#091217] text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    {storyT.cta} <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="relative z-10 lg:col-span-6 pb-0 sm:pb-10">
                <div className="photo-light-sweep relative rounded-2xl overflow-hidden aspect-[4/3] shadow-xl border border-stone-200/70 dark:border-white/10">
                  <img src={TERRACE_IMG_2} alt="Sunlit Kep Bay Sanctuary" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] sm:text-xs font-semibold shadow-lg">
                    <Waves className="w-3.5 h-3.5 text-[#F1D399] shrink-0" />
                    <span>{storyT.breezePill}</span>
                  </div>
                </div>

                <div className="hidden sm:block absolute bottom-0 -left-5 w-44 lg:w-52 aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-[#111c21]">
                  <img src={TERRACE_IMG} alt="Kampot limestone terrace" className="w-full h-full object-cover" />
                </div>

                {kepTime && (
                  <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#091217]/80 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-mono-code text-white flex items-center gap-1.5 sm:gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span>LOCAL TIME · KEP {kepTime}</span>
                  </div>
                )}
              </div>
            </div>
          </RevealOnScroll>
        </section>

        <KhmerDivider />

        {/* === BLOCK 4: 3 DISTINCT LUXURY SUITE LAYOUTS === */}

        {/* --- 4A. VIP & Private Pool Villas (Interactive Split Showcase) --- */}
        {vipRooms.length > 0 && (() => {
          const activeVip = vipRooms[activeVipIdx] || vipRooms[0];
          const activeVipImg = activeVip?.gallery?.[0]?.url || HERO_SLIDES[0]?.url || null;
          return (
            <RevealOnScroll delay={60}>
              <section id="home-vip" className="space-y-5 sm:space-y-6 scroll-mt-24">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C89B4B]">
                      {secT.vipEyebrow}
                    </span>
                    <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                      {secT.vipTitle}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('suites')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4EFE6] hover:bg-[#102A34] text-[#102A34] hover:text-white dark:bg-[#C89B4B]/15 dark:text-[#F1D399] dark:hover:bg-[#C89B4B] dark:hover:text-[#091217] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span>View All Suites</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div
                  className={`grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border ${
                    isDark
                      ? 'bg-[#111c21] border-white/[0.08]'
                      : 'bg-white border-stone-200/80 shadow-[0_12px_40px_rgb(15,23,42,0.06)]'
                  }`}
                >
                  <div
                    onClick={() => onDetails(activeVip)}
                    className="relative lg:col-span-7 min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] overflow-hidden cursor-pointer group"
                  >
                    <img
                      key={activeVip?.id}
                      src={activeVipImg}
                      alt={activeVip?.name || 'VIP Villa'}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
                    <div className="absolute top-4 left-4 sm:top-5 sm:left-5 z-10">
                      <LuxuryTierBadge tier={activeVip?.tier} label={activeVip?.badge} />
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 z-10 text-white">
                      <div className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#F1D399]">
                        {activeVip?.size} m² · {activeVip?.view}
                      </div>
                      <h3 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                        {activeVip?.name}
                      </h3>
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>
                        {activeVip?.description}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div>
                          <span className="font-mono-code text-xl sm:text-2xl font-bold text-[#9a7836] dark:text-[#F1D399]">
                            {formatMoney(activeVip?.price, currency)}
                          </span>
                          <span className="text-xs opacity-65"> / night</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDetails(activeVip)}
                          className="h-10 px-5 rounded-full bg-[#102A34] hover:bg-[#19404F] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] text-white dark:text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <span>Explore Villa</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-stone-200/70 dark:border-white/10 pt-4 space-y-2">
                      <div className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-55">
                        Select VIP Residence
                      </div>
                      {vipRooms.map((r, idx) => {
                        const isSelected = idx === activeVipIdx;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setActiveVipIdx(idx)}
                            className={`w-full px-3 sm:px-3.5 py-2.5 sm:py-3 rounded-2xl text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                              isSelected
                                ? isDark
                                  ? 'bg-[#C89B4B]/15 border border-[#C89B4B]/50'
                                  : 'bg-[#F8F3EA] border border-[#C89B4B]/50'
                                : 'border border-transparent hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                              <span className="font-mono-code text-xs font-bold text-[#C89B4B] shrink-0">
                                0{idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-bold truncate">{r.name}</div>
                                <div className="text-[11px] opacity-65 truncate">
                                  {r.size} m² · {r.view}
                                </div>
                              </div>
                            </div>
                            <span className="font-mono-code text-xs font-bold shrink-0">
                              {formatMoney(r.price, currency)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            </RevealOnScroll>
          );
        })()}

        {/* --- 4B. Signature Coastal Suites (1-col Mobile | balanced 2-col Tablet | 3-col Desktop) --- */}
        {suiteRooms.length > 0 && (
          <RevealOnScroll delay={60}>
            <section id="home-signature" className="space-y-5 sm:space-y-6 scroll-mt-24">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C89B4B]">
                  {secT.suiteEyebrow}
                </span>
                <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                  {secT.suiteTitle}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {suiteRooms.map((r) => (
                  <EditorialSuiteShowcaseCard
                    key={r.id}
                    room={r}
                    t={t}
                    currency={currency}
                    className="sm:last:col-span-2 lg:last:col-span-1"
                    onClick={() => onDetails(r)}
                  />
                ))}
              </div>
            </section>
          </RevealOnScroll>
        )}

        {/* --- 4C. Best Price & Coastal Deluxe (Horizontal Architectural Rows) --- */}
        {bestRooms.length > 0 && (
          <RevealOnScroll delay={60}>
            <section id="home-deluxe" className="space-y-5 sm:space-y-6 scroll-mt-24">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C89B4B]">
                  {secT.bestEyebrow}
                </span>
                <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                  {secT.bestTitle}
                </h2>
              </div>

              <div
                className={`rounded-3xl border divide-y overflow-hidden ${
                  isDark
                    ? 'bg-[#111c21] border-white/[0.08] divide-white/[0.08]'
                    : 'bg-white border-stone-200/80 divide-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)]'
                }`}
              >
                {bestRooms.map((r) => (
                  <div
                    key={r.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onDetails(r)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onDetails(r)}
                    className="group p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 cursor-pointer hover:bg-[#FAF8F5] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="relative w-full sm:w-48 md:w-52 h-44 sm:h-32 rounded-2xl overflow-hidden shrink-0">
                      <img
                        src={r?.gallery?.[0]?.url || HERO_SLIDES[0]?.url || null}
                        alt={r.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <LuxuryTierBadge tier={r.tier} label={r.badge} />
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] opacity-60">
                          {r.size} m² · {r.view}
                        </span>
                      </div>
                      <h3 className="font-luxury text-xl sm:text-[26px] font-normal group-hover:text-[#C89B4B] transition-colors truncate">
                        {r.name}
                      </h3>
                      <p className={`text-xs sm:text-sm line-clamp-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>
                        {r.description}
                      </p>
                    </div>

                    <div className="w-full sm:w-auto sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 sm:pl-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-500/10">
                      <div>
                        <span className="font-mono-code text-lg sm:text-xl font-bold text-[#9a7836] dark:text-[#F1D399]">
                          {formatMoney(r.price, currency)}
                        </span>
                        <span className="text-xs opacity-60"> / night</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4EFE6] text-[#102A34] group-hover:bg-[#102A34] group-hover:text-white dark:bg-[#C89B4B]/20 dark:text-[#F1D399] dark:group-hover:bg-[#C89B4B] dark:group-hover:text-[#091217] text-[11px] font-bold uppercase tracking-wider transition-colors">
                        Explore
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </RevealOnScroll>
        )}

        {/* === BLOCK 5: SAVOUR — COASTAL DINING BANNER & GRID === */}
        <section id="home-dining" className="space-y-5 sm:space-y-6 scroll-mt-24">
          <RevealOnScroll delay={60}>
            <div className="relative rounded-3xl min-h-[220px] sm:min-h-[260px] md:min-h-[300px] flex items-center justify-center overflow-hidden shadow-lg border border-stone-200/70 dark:border-white/[0.08]">
              <img
                src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1800&q=85"
                alt="Coastal Dining & Drinks at Kep Bay"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0b1215]/70 via-[#0b1215]/55 to-[#0b1215]/75 pointer-events-none" />
              <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 sm:px-6 sm:py-12 text-center text-white space-y-3">
                <span className="inline-block text-[11px] font-medium uppercase tracking-[0.28em] text-[#E5C17B]">
                  SAVOUR · KEP BAY
                </span>
                <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight leading-tight">
                  Coastal Dining &amp; Drinks
                </h2>
                <p className="text-xs sm:text-base text-slate-200 leading-relaxed">
                  Freshly landed Kep blue crab, organic Kampot peppercorn tasting menus, and handcrafted botanical sunset cocktails steps from the tide.
                </p>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={80}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {diningServices.map((srv) => (
                <EditorialExperienceShowcaseCard
                  key={srv.id}
                  srv={srv}
                  t={t}
                  currency={currency}
                  className="sm:last:col-span-2 lg:last:col-span-1"
                  onClick={() => navigate('restaurant')}
                />
              ))}
            </div>
          </RevealOnScroll>
        </section>

        {/* === BLOCK 6: RESET — SPA & ACTIVITIES BANNER & GRID === */}
        <section id="home-activities" className="space-y-5 sm:space-y-6 scroll-mt-24">
          <RevealOnScroll delay={60}>
            <div className="relative rounded-3xl min-h-[220px] sm:min-h-[260px] md:min-h-[300px] flex items-center justify-center overflow-hidden shadow-lg border border-stone-200/70 dark:border-white/[0.08]">
              <img
                src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1800&q=85"
                alt="Spa Rituals & Coastal Activities at Kep Bay"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0b1215]/70 via-[#0b1215]/55 to-[#0b1215]/75 pointer-events-none" />
              <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 sm:px-6 sm:py-12 text-center text-white space-y-3">
                <span className="inline-block text-[11px] font-medium uppercase tracking-[0.28em] text-[#E5C17B]">
                  RESET · WELLNESS &amp; SEA
                </span>
                <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight leading-tight">
                  Spa Rituals &amp; Coastal Activities
                </h2>
                <p className="text-xs sm:text-base text-slate-200 leading-relaxed">
                  Traditional Kru Khmer botanical spa rituals, cliffside sunrise yoga, and private Koh Tonsay island yacht charters.
                </p>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={80}>
            <div id="home-experiences" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 scroll-mt-24">
              {spaAndActivities.map((srv) => (
                <EditorialExperienceShowcaseCard
                  key={srv.id}
                  srv={srv}
                  t={t}
                  currency={currency}
                  className="sm:last:col-span-2 lg:last:col-span-1"
                  onClick={() => navigate('activities')}
                />
              ))}
            </div>
          </RevealOnScroll>
        </section>

        <KhmerDivider />

        {/* === BLOCK 7: ARCHITECTURE HIGHLIGHT BANNER === */}
        <RevealOnScroll delay={80}>
          <section id="home-architecture" className="relative rounded-3xl overflow-hidden bg-[#102A34] text-white grid grid-cols-1 lg:grid-cols-12 scroll-mt-24">
            <KhmerPkaChanBackdrop tone="sandstone" />
            <div className="relative z-10 lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4">
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#E5C17B]">{secT.archEyebrow}</span>
              <h2 className="font-luxury text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight leading-tight">{secT.archTitle}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{secT.archBody}</p>
              <div>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="h-11 px-6 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  {secT.archCta} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="relative z-10 lg:col-span-6 photo-light-sweep min-h-[220px] sm:min-h-[280px]">
              <img src={TERRACE_IMG} alt="Sea Breeze Architecture" className="w-full h-full object-cover" />
            </div>
          </section>
        </RevealOnScroll>

        <KhmerDivider />

        {/* === BLOCK 8: GUEST IMPRESSIONS & KEP LOCATION === */}
        <section id="home-reviews" className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 scroll-mt-24">
          {/* --- 8A. Verified Guest Reflections --- */}
          <RevealOnScroll delay={60} className="lg:col-span-7">
            <div className={`h-full p-5 sm:p-7 rounded-3xl border flex flex-col justify-between gap-5 ${isDark ? 'bg-[#111c21] border-white/[0.08]' : 'bg-white border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)]'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C89B4B]">Verified Guest Reflections</span>
                  <h3 className="font-luxury text-2xl sm:text-3xl font-normal mt-0.5">Guest Impressions</h3>
                </div>
                <div className={`inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full border text-xs font-semibold ${isDark ? 'bg-[#0b1215] border-white/10 text-slate-200' : 'bg-[#FAF8F5] border-[#E5DFD5] text-[#102A34]'}`}>
                  <Star className="w-3.5 h-3.5 fill-[#C89B4B] text-[#C89B4B]" />
                  <span className="font-mono-code font-bold">4.96</span>
                  <span className="opacity-40">·</span>
                  <span className="opacity-80">128 Reviews</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visibleReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className={`relative overflow-hidden p-4 sm:p-5 rounded-2xl border border-l-2 border-l-[#C89B4B] flex flex-col justify-between gap-4 ${isDark ? 'bg-[#0b1215] border-white/[0.06]' : 'bg-[#FAF8F5] border-[#EAE4DA]'}`}
                  >
                    <span
                      aria-hidden="true"
                      className="font-luxury text-7xl leading-none text-[#c9a96e]/20 select-none pointer-events-none absolute -top-1 right-3"
                    >
                      “
                    </span>
                    <div className="relative z-10 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex gap-0.5 text-[#C89B4B]">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#C89B4B]" />
                          ))}
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${isDark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'}`}>
                          <CheckCircle2 className="w-3 h-3" /> Verified Stay
                        </span>
                      </div>
                      <p className="text-[13.5px] leading-relaxed opacity-90">“{rev.quote}”</p>
                    </div>
                    <div className="relative z-10 flex items-center gap-3 pt-3 border-t border-slate-500/10">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono-code shrink-0 ${isDark ? 'bg-[#C89B4B]/20 text-[#E5C17B] border border-[#C89B4B]/30' : 'bg-[#102A34] text-[#F1D399]'}`}>
                        {rev.initials}
                      </div>
                      <div className="text-xs min-w-0">
                        <div className="font-bold truncate">{rev.author}</div>
                        <div className="opacity-65 truncate">{rev.country} · {rev.suite}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-500/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewPage((p) => (p - 1 + totalReviewPages) % totalReviewPages)}
                    aria-label="Previous reviews"
                    className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                      isDark ? 'bg-[#0b1215] border-white/15 text-slate-200 hover:border-[#d4b475] hover:text-[#d4b475]' : 'bg-[#FAF8F5] border-stone-200 text-[#102A34] hover:border-[#c9a96e] hover:text-[#c9a96e]'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono-code font-semibold px-1.5 opacity-80">
                    {reviewPage + 1} / {totalReviewPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReviewPage((p) => (p + 1) % totalReviewPages)}
                    aria-label="Next reviews"
                    className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                      isDark ? 'bg-[#0b1215] border-white/15 text-slate-200 hover:border-[#d4b475] hover:text-[#d4b475]' : 'bg-[#FAF8F5] border-stone-200 text-[#102A34] hover:border-[#c9a96e] hover:text-[#c9a96e]'
                    }`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewsModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#C89B4B] hover:text-[#b48636] transition-colors cursor-pointer"
                >
                  <span>Read All 128 Reviews</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </RevealOnScroll>

          {/* --- 8B. Kep Coastal Location Card --- */}
          <RevealOnScroll delay={160} className="lg:col-span-5">
            <div className={`h-full p-5 sm:p-7 rounded-3xl border flex flex-col justify-between gap-5 ${isDark ? 'bg-[#111c21] border-white/[0.08]' : 'bg-white border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)]'}`}>
              <div className="space-y-4">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C89B4B]">Coastal Location</span>
                  <h3 className="font-luxury text-2xl sm:text-3xl font-normal mt-0.5">Krabey Coastal Road, Kep</h3>
                  <p className={`text-sm mt-1.5 leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>
                    Set along a secluded 140-meter limestone headland overlooking Koh Tonsay and the calm Gulf of Thailand.
                  </p>
                </div>

                <div className={`divide-y rounded-2xl border px-3.5 sm:px-4 ${isDark ? 'bg-[#0b1215]/70 border-white/[0.06] divide-white/[0.06]' : 'bg-[#FAF8F5] border-[#EAE4DA] divide-[#EAE4DA]'}`}>
                  {[
                    { icon: Compass, time: '10 min', label: 'Kep Crab Market & Sailing Club' },
                    { icon: Clock, time: '35 min', label: 'Kampot Rail Station' },
                    { icon: Car, time: 'Daily', label: 'Private SUV Airport Transfer (Phnom Penh / Sihanoukville)' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="py-3 flex items-center gap-3 text-xs">
                        <div className="w-8 h-8 rounded-lg bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-mono-code font-bold text-[#C89B4B] w-12 sm:w-14 shrink-0">{item.time}</span>
                        <span className={isDark ? 'text-slate-200' : 'text-[#2C363F]'}>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={`mt-auto p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isDark ? 'bg-[#0b1215] border-white/10' : 'bg-[#FAF8F5] border-[#E5DFD5]'}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="text-xs min-w-0">
                    <div className="font-bold font-mono-code truncate">10.4833° N, 104.3167° E</div>
                    <div className="opacity-70">Direct Beachfront Access</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="w-full sm:w-auto h-9 px-4 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer transition-colors shrink-0"
                >
                  Directions
                </button>
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* === BLOCK 9: FULL VERIFIED REVIEWS MODAL === */}
        {reviewsModalOpen && (
          <div
            onClick={() => setReviewsModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`max-w-3xl w-full max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
                isDark ? 'bg-[#111c21] border-white/15 text-slate-100' : 'bg-white border-stone-200 text-[#182026]'
              }`}
            >
              <div className={`px-4 sm:px-6 py-4 sm:py-5 border-b flex items-start justify-between gap-4 shrink-0 ${isDark ? 'border-white/10' : 'border-stone-200/80'}`}>
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C89B4B]">Verified Guest Feedback</span>
                  <h3 className="font-luxury text-xl sm:text-3xl font-normal mt-0.5">Guest Impressions · Sea Breeze Resort</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewsModalOpen(false)}
                  aria-label="Close reviews modal"
                  className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors ${isDark ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-stone-100 text-slate-600'}`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className={`px-4 sm:px-6 py-4 sm:py-5 border-b grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-center shrink-0 ${isDark ? 'bg-[#0b1215]/70 border-white/10' : 'bg-[#FAF8F5] border-stone-200/80'}`}>
                <div className="sm:col-span-4 text-center sm:text-left">
                  <div className="inline-flex items-baseline gap-2">
                    <span className="font-luxury text-4xl sm:text-5xl font-normal text-[#C89B4B] font-mono-code">4.96</span>
                    <Star className="w-5 h-5 sm:w-6 sm:h-6 fill-[#C89B4B] text-[#C89B4B]" />
                  </div>
                  <div className="text-xs font-semibold opacity-75 mt-1">Based on 128 verified guest stays</div>
                </div>
                <div className="sm:col-span-8 grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-2.5">
                  {[
                    { label: 'Hospitality', score: 4.98 },
                    { label: 'Architecture', score: 4.97 },
                    { label: 'Dining', score: 4.95 },
                    { label: 'Location', score: 4.96 },
                  ].map((cat) => (
                    <div key={cat.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold opacity-80">{cat.label}</span>
                        <span className="font-mono-code font-bold text-[#C89B4B]">{cat.score.toFixed(2)}</span>
                      </div>
                      <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-stone-200'}`}>
                        <div className="h-full rounded-full bg-gradient-to-r from-[#c9a96e] to-[#e5c17b]" style={{ width: `${(cat.score / 5) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`px-4 sm:px-6 py-3 border-b flex flex-wrap gap-2 shrink-0 ${isDark ? 'border-white/10' : 'border-stone-200/80'}`}>
                {['All', 'VIP Villas', 'Signature Suites', 'Dining & Spa'].map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => setReviewFilter(pill)}
                    className={`h-8 px-3 sm:px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      reviewFilter === pill
                        ? 'bg-[#C89B4B] text-[#091217] border-[#C89B4B]'
                        : isDark
                        ? 'bg-[#0b1215] border-white/15 text-slate-300 hover:border-[#C89B4B]'
                        : 'bg-white border-stone-200 text-[#182026] hover:border-[#C89B4B]'
                    }`}
                  >
                    {pill}
                  </button>
                ))}
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-3.5 sm:space-y-4">
                {filteredModalReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className={`relative p-4 sm:p-5 rounded-2xl border space-y-3 ${isDark ? 'bg-[#0b1215] border-white/[0.08]' : 'bg-[#FAF8F5] border-stone-200/80'}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono-code shrink-0 ${isDark ? 'bg-[#C89B4B]/20 text-[#E5C17B]' : 'bg-[#102A34] text-[#F1D399]'}`}>
                          {rev.initials}
                        </div>
                        <div className="text-xs min-w-0">
                          <div className="font-bold text-sm truncate">
                            {rev.author} <span className="font-normal opacity-65">· {rev.country}</span>
                          </div>
                          <div className="opacity-70 truncate">{rev.suite} · {rev.date}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-0.5 text-[#C89B4B]">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#C89B4B]" />
                          ))}
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${isDark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'}`}>
                          <CheckCircle2 className="w-3 h-3" /> Verified Stay
                        </span>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed opacity-90">“{rev.quote}”</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}