'use client';

/**
 * Modern luxury editorial About page for Sea Breeze Resort (Kep Bay).
 * - Responsive across Mobile (<640px), Tablet (640px–1023px), and Desktop (1024px+)
 * - Clean 2x2 KPI grid borders on mobile/tablet and 4-column bar on desktop
 * - Centered engineering team header with clean split 3:4 portrait cards (zero face overlap)
 * - Smooth scroll reveals, GPU parallax hero, and animated CountUp counters
 */

// === SECTION 1: IMPORTS ===
import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Car,
  Compass,
  Leaf,
  MapPin,
  Plane,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Waves,
} from 'lucide-react';

// === SECTION 2: ANIMATION PRIMITIVES (REVEAL & COUNT-UP) ===

function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up', // 'up' | 'left' | 'right' | 'scale' | 'none'
  duration = 900,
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
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = {
    up: 'translate3d(0, 28px, 0)',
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
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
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

function CountUp({ target, decimals = 0, suffix = '', duration = 1200 }) {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setStarted(true);
      setDisplay(target);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  useEffect(() => {
    if (!started) return;
    const numericTarget = Number(target) || 0;
    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(numericTarget * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(numericTarget);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [started, target, duration]);

  const formatted =
    decimals > 0 ? Number(display).toFixed(decimals) : Math.round(Number(display));

  return (
    <span ref={ref}>
      {formatted}
      {suffix}
    </span>
  );
}

// === SECTION 3: STATIC EDITORIAL DATA (EDIT TEAM INFO & PHOTOS HERE) ===

const PILLARS = [
  {
    num: '01',
    eyebrow: 'Spatial Harmony',
    title: 'Architectural Calm',
    description:
      'Low-rise Kampot limestone pavilions oriented toward natural Gulf breezes with hand-finished teak louvers and zero visual clutter.',
    image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    num: '02',
    eyebrow: 'Regional Heritage',
    title: 'Local Coastal Sourcing',
    description:
      'Daily Kep blue crab, organic Kampot peppercorn harvested minutes away, and hand-woven Khmer textiles crafted by regional artisans.',
    image:
      'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=1000&q=80',
  },
  {
    num: '03',
    eyebrow: 'Effortless Care',
    title: 'Seamless Hospitality',
    description:
      'Express QR check-in, private concierge messaging, and transparent nightly rates designed around unhurried privacy with zero hidden fees.',
    image:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80',
  },
];

const SUSTAINABILITY = [
  {
    icon: Leaf,
    num: 100,
    suffix: '%',
    title: 'Plastic-Free Sanctuary',
    detail:
      'Refillable glass water vessels, botanical amenities, and solar-heated villa water across the grounds.',
  },
  {
    icon: Waves,
    num: 14,
    suffix: 'km',
    title: 'Direct Farm-to-Coast',
    detail:
      'Over 80% of kitchen ingredients are sourced directly from Kep crab fishers and organic Kampot pepper estates.',
  },
  {
    icon: ShieldCheck,
    num: 65,
    suffix: '%',
    title: 'Preserved Green Canopy',
    detail:
      'Low-density coastal siting protects native palms, sea-almond trees, and natural shoreline drainage.',
  },
];

// Architecture highlights shown in the centered pill bar above team cards
const TEAM_STACK_PILLARS = ['Next.js Guest UI', 'Owner & Desk Suite', 'Laravel & MySQL'];

// Upload photos into /public/team/ and adjust imagePosition (e.g. '50% 15%') if needed
const TEAM = [
  {
    name: 'DARO RA',
    role: 'User UI Handler',
    note: '“Designing a calm, intuitive guest experience where every suite, booking step, and mobile screen feels effortless from first glance to check-in.”',
    tags: ['Next.js UI', 'Responsive Design'],
    image: '/team/daro.png',
    imagePosition: '50% 15%',
  },
  {
    name: 'MANIN VONG',
    role: 'Owner & Admin Handler',
    note: '“Building clear, high-control Owner and Front Desk dashboards so resort teams can manage reservations, revenue, and daily operations without friction.”',
    tags: ['Owner Suite', 'Front Desk'],
    image: '/team/manin.jpg',
    imagePosition: '50% 15%',
  },
  {
    name: 'SOPHEAKNEATH PHIN',
    role: 'Backend Handler',
    note: '“Engineering a fast, secure Laravel and MySQL backbone that keeps live room availability, pricing, and guest reservations synchronized in real time.”',
    tags: ['Laravel API', 'MySQL'],
    // Replace with '/team/sopheakneath.jpg' once uploaded to /public/team/
    image:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    imagePosition: '50% 15%',
  },
];

const ACCOLADES = [
  { label: 'Condé Nast Traveler', sub: 'Southeast Asia Hot List' },
  { label: 'Architectural Digest', sub: 'New Khmer Coastal Design' },
  { label: 'TripAdvisor', sub: 'Travelers’ Choice Best of Best' },
  { label: 'ASEAN Green Hotel', sub: 'Certified Eco Sanctuary' },
];

const ARRIVAL_ROUTES = [
  {
    icon: Car,
    origin: 'Phnom Penh',
    duration: '2 hrs 30 mins',
    detail:
      'Scenic coastal drive via National Road 3. Private resort SUV transfers available on request.',
  },
  {
    icon: Plane,
    origin: 'Sihanoukville Airport (KOS)',
    duration: '1 hr 35 mins',
    detail:
      'Chauffeur meet-and-greet at arrivals with chilled towels and Wi-Fi onboard.',
  },
  {
    icon: Compass,
    origin: 'Kampot & Koh Tonsay',
    duration: '20 – 25 mins',
    detail:
      'Short coastal ride from Kampot riverside or private wooden boat charter to Rabbit Island.',
  },
];

// === SECTION 4: MAIN COMPONENT ===

export function GuestAbout({ rooms = [], isDark, onNavigate, onBookNow }) {
  const [heroReady, setHeroReady] = useState(false);
  const heroBgRef = useRef(null);

  const suiteCount = rooms.length > 0 ? rooms.length : 12;
  const avgRatingNum =
    rooms.length > 0
      ? Number(
          (
            rooms.reduce((sum, r) => sum + Number(r.rating || 4.96), 0) /
            rooms.length
          ).toFixed(2)
        )
      : 4.96;

  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Zero-re-render GPU parallax on the hero backdrop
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
      const y = Math.min(window.scrollY, 700);
      const offset = y * 0.22;
      const scale = 1.04 + y * 0.00014;
      heroBgRef.current.style.transform = `translate3d(0, ${offset}px, 0) scale(${scale})`;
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

  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_10px_34px_rgb(15,23,42,0.04)]';

  const kpiCellBg = isDark ? 'bg-[#111c21]/95' : 'bg-white/95';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <div className="pb-16 sm:pb-24">
      <style>{`
        @keyframes sbrScrollDrop {
          0% { transform: translateY(-100%); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: translateY(200%); opacity: 0; }
        }
        @keyframes sbrAmbientBreath {
          0%, 100% { transform: translate(-50%, 0) scale(1); opacity: 0.22; }
          50% { transform: translate(-50%, 10px) scale(1.12); opacity: 0.36; }
        }
      `}</style>

      {/* === BLOCK 1: FULL-BLEED PARALLAX HERO & FLOATING KPI BAR === */}
      <section className="relative">
        <div className="relative min-h-[68vh] sm:min-h-[78vh] lg:min-h-[84vh] flex items-center justify-center overflow-hidden bg-[#091217]">
          <img
            ref={heroBgRef}
            src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=2000&q=85"
            alt="Sea Breeze Resort coastal pool villas in Kep Bay"
            className="absolute inset-0 w-full h-full object-cover will-change-transform"
            style={{
              transform: heroReady ? 'translate3d(0, 0, 0) scale(1.04)' : 'scale(1.14)',
              transition: 'transform 1800ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#091217]/65 via-[#091217]/35 to-[#091217]/80" />

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-24 sm:pt-36 sm:pb-36 text-center text-white space-y-5 sm:space-y-6">
            <div
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[#F1D399]"
              style={{
                opacity: heroReady ? 1 : 0,
                transform: heroReady ? 'translateY(0)' : 'translateY(18px)',
                transition: 'opacity 800ms ease, transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Our Story · Kep Bay, Cambodia</span>
            </div>

            <h1
              className="font-luxury text-3xl sm:text-5xl lg:text-[68px] font-normal leading-[1.1] tracking-tight"
              style={{
                opacity: heroReady ? 1 : 0,
                transform: heroReady ? 'translateY(0)' : 'translateY(26px)',
                transition:
                  'opacity 900ms ease 140ms, transform 1000ms cubic-bezier(0.22, 1, 0.36, 1) 140ms',
              }}
            >
              Crafted from Limestone,
              <br />
              <span className="italic text-[#F1D399]">Teak &amp; Calm Tides</span>
            </h1>

            <p
              className="max-w-2xl mx-auto text-sm sm:text-lg text-white/85 leading-relaxed font-light"
              style={{
                opacity: heroReady ? 1 : 0,
                transform: heroReady ? 'translateY(0)' : 'translateY(22px)',
                transition:
                  'opacity 900ms ease 280ms, transform 1000ms cubic-bezier(0.22, 1, 0.36, 1) 280ms',
              }}
            >
              An intimate coastal sanctuary designed for unhurried mornings, local flavors,
              and quiet privacy along Cambodia’s southern bay.
            </p>

            {/* Animated scroll cue */}
            <div
              className="pt-2 sm:pt-4 flex flex-col items-center gap-2"
              style={{
                opacity: heroReady ? 0.75 : 0,
                transition: 'opacity 1000ms ease 550ms',
              }}
            >
              <span className="text-[10px] uppercase tracking-[0.28em] text-white/70">
                Scroll
              </span>
              <div className="w-px h-7 sm:h-8 bg-white/25 overflow-hidden relative">
                <span
                  className="block w-full h-4 bg-[#F1D399]"
                  style={{ animation: 'sbrScrollDrop 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Overlapping KPI Bar (gap-px gives clean 2x2 borders on Mobile/Tablet & 4-col on Desktop) */}
        <Reveal delay={200} className="relative z-20 max-w-[1120px] mx-auto px-4 sm:px-6 -mt-10 sm:-mt-16">
          <div
            className={`grid grid-cols-2 lg:grid-cols-4 gap-px rounded-3xl border overflow-hidden backdrop-blur-xl ${
              isDark
                ? 'bg-white/10 border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.5)]'
                : 'bg-stone-200/80 border-stone-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.10)]'
            }`}
          >
            <div className={`px-4 sm:px-6 py-5 sm:py-7 text-center group ${kpiCellBg}`}>
              <div className="font-luxury text-2xl sm:text-4xl font-semibold text-[#C89B4B] transition-transform duration-300 group-hover:scale-105">
                <CountUp target={suiteCount} />
              </div>
              <div className={`text-[11px] sm:text-[13px] mt-1 font-medium tracking-wide ${mutedText}`}>
                Private Suites &amp; Villas
              </div>
            </div>

            <div className={`px-4 sm:px-6 py-5 sm:py-7 text-center group ${kpiCellBg}`}>
              <div className="font-luxury text-2xl sm:text-4xl font-semibold text-[#C89B4B] transition-transform duration-300 group-hover:scale-105">
                <CountUp target={140} suffix="m" />
              </div>
              <div className={`text-[11px] sm:text-[13px] mt-1 font-medium tracking-wide ${mutedText}`}>
                Direct Gulf Shoreline
              </div>
            </div>

            <div className={`px-4 sm:px-6 py-5 sm:py-7 text-center group ${kpiCellBg}`}>
              <div className="font-luxury text-2xl sm:text-4xl font-semibold text-[#C89B4B] transition-transform duration-300 group-hover:scale-105">
                <CountUp target={avgRatingNum} decimals={2} suffix="★" />
              </div>
              <div className={`text-[11px] sm:text-[13px] mt-1 font-medium tracking-wide ${mutedText}`}>
                Verified Guest Rating
              </div>
            </div>

            <div className={`px-4 sm:px-6 py-5 sm:py-7 text-center group ${kpiCellBg}`}>
              <div className="font-luxury text-2xl sm:text-4xl font-semibold text-[#C89B4B] transition-transform duration-300 group-hover:scale-105">
                24/7
              </div>
              <div className={`text-[11px] sm:text-[13px] mt-1 font-medium tracking-wide ${mutedText}`}>
                Dedicated Concierge
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* === BLOCK 2: HERITAGE & ORIGIN STORY === */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 overflow-x-clip">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <Reveal direction="left" className="lg:col-span-5 space-y-5 sm:space-y-6">
            <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
              Heritage &amp; Sense of Place
            </div>
            <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal leading-[1.12]">
              Born from the quiet rhythm of Kep’s southern shoreline.
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>
              Long admired for its coastal breezes and modernist 1960s villas, Kep Bay inspired
              our return to architecture that breathes with the landscape. Every pavilion at
              Sea Breeze is hand-built from locally quarried Kampot limestone, sustainably
              sourced teak, and shaded verandas that open directly toward the Gulf of Thailand.
            </p>
            <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>
              Rather than towering over the coastline, our low-rise suites sit tucked beneath
              mature palms—letting ocean air, birdsong, and golden-hour light define the pace
              of every stay.
            </p>

            <blockquote
              className={`p-4 sm:p-5 rounded-2xl border-l-2 border-[#C89B4B] transition-transform duration-500 hover:translate-x-1 ${
                isDark ? 'bg-white/[0.03]' : 'bg-[#F4EFE6]/70'
              }`}
            >
              <Quote className="w-5 h-5 text-[#C89B4B] mb-2 opacity-80" />
              <p className="font-luxury italic text-base sm:text-lg leading-snug">
                “Luxury is not excess. It is morning light over calm water, warm stone underfoot,
                and time that feels entirely your own.”
              </p>
            </blockquote>
          </Reveal>

          {/* Stacks cleanly on Mobile, asymmetric 7/5 editorial collage on Tablet & Desktop */}
          <Reveal direction="right" delay={140} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-end">
            <div className="sm:col-span-7 rounded-3xl overflow-hidden aspect-[4/3] sm:aspect-[4/5] shadow-xl group">
              <img
                src="https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1000&q=80"
                alt="Limestone and teak architectural villa terrace"
                className="w-full h-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
            </div>
            <div className="sm:col-span-5 space-y-4 sm:space-y-5">
              <div className="rounded-3xl overflow-hidden aspect-[16/10] sm:aspect-[4/4] shadow-lg group">
                <img
                  src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"
                  alt="Warm teak suite bedroom interior"
                  className="w-full h-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </div>
              <div
                className={`p-5 rounded-2xl border transition-all duration-500 hover:-translate-y-1 hover:border-[#C89B4B]/50 ${surfaceCard}`}
              >
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C89B4B]">
                  New Khmer Coastal Craft
                </div>
                <p className={`text-xs leading-relaxed mt-1.5 ${mutedText}`}>
                  Natural cross-ventilation, hand-troweled lime walls, and deep overhangs tailored
                  to Cambodia’s tropical monsoon sun.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* === BLOCK 3: THREE PILLARS OF SEA BREEZE === */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 space-y-10 sm:space-y-12">
        <Reveal className="text-center max-w-2xl mx-auto space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
            Design Philosophy
          </div>
          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal">
            Three Pillars of Sea Breeze
          </h2>
          <p className={`text-sm sm:text-base ${mutedText}`}>
            Honoring coastal nature, Cambodian craftsmanship, and effortless modern hospitality.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
          {PILLARS.map((pillar, idx) => (
            <Reveal key={pillar.num} delay={idx * 140} className="h-full">
              <article
                className={`group relative h-full rounded-3xl border overflow-hidden flex flex-col transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 ${surfaceCard} ${
                  isDark
                    ? 'hover:border-[#C89B4B]/55 hover:shadow-[0_24px_54px_rgba(0,0,0,0.5)]'
                    : 'hover:border-[#C89B4B]/65 hover:shadow-[0_24px_54px_rgba(15,23,42,0.10)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full opacity-0 group-hover:opacity-100 group-hover:transition-transform group-hover:duration-1000 group-hover:translate-x-full"
                />

                <div className="px-5 sm:px-6 pt-5 pb-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.2em] text-[#C89B4B]">
                  <span>
                    {pillar.num} · {pillar.eyebrow}
                  </span>
                  <span className="w-6 group-hover:w-10 h-px bg-[#C89B4B]/60 transition-all duration-500" />
                </div>

                <div className="px-4 sm:px-5">
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden">
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      className="w-full h-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <h3 className="font-luxury text-2xl font-normal group-hover:text-[#C89B4B] transition-colors duration-300">
                    {pillar.title}
                  </h3>
                  <p className={`text-sm leading-relaxed mt-2.5 ${mutedText}`}>
                    {pillar.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* === BLOCK 4: SUSTAINABILITY & COASTAL STEWARDSHIP === */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28">
        <Reveal>
          <div
            className={`rounded-3xl sm:rounded-[32px] border p-5 sm:p-10 lg:p-14 ${
              isDark
                ? 'bg-gradient-to-br from-[#102128] to-[#0d171c] border-white/10'
                : 'bg-gradient-to-br from-[#F4EFE6] via-[#FAF8F5] to-white border-[#E5DFD5]'
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-8 sm:pb-10 border-b border-slate-500/15">
              <div className="max-w-xl space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
                  Coastal Stewardship
                </div>
                <h2 className="font-luxury text-2xl sm:text-4xl font-normal leading-tight">
                  Preserving Kep Bay for the tides to come.
                </h2>
              </div>
              <p className={`max-w-md text-sm leading-relaxed ${mutedText}`}>
                True coastal hospitality leaves the shoreline healthier than we found it—partnering
                with local fishers, spice farmers, and conservation stewards every day.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 pt-8 sm:pt-10">
              {SUSTAINABILITY.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 120}>
                    <div
                      className={`group h-full p-5 sm:p-6 rounded-2xl border space-y-3 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#C89B4B]/55 ${surfaceCard}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-luxury text-3xl font-semibold text-[#C89B4B]">
                          <CountUp target={item.num} suffix={item.suffix} />
                        </span>
                      </div>
                      <h3 className="font-luxury text-xl font-normal pt-1">{item.title}</h3>
                      <p className={`text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                        {item.detail}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* === BLOCK 5: THE SANCTUARY STANDARD === */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28">
        <Reveal direction="scale">
          <div
            className={`group grid grid-cols-1 lg:grid-cols-12 rounded-3xl sm:rounded-[32px] overflow-hidden border ${surfaceCard}`}
          >
            <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[340px] lg:min-h-[480px] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                alt="Infinity pool overlooking Kep Bay"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
            </div>

            <div className="lg:col-span-6 p-6 sm:p-10 lg:p-14 flex flex-col justify-center space-y-5 sm:space-y-6">
              <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
                The Sanctuary Standard
              </div>
              <h2 className="font-luxury text-2xl sm:text-4xl lg:text-[42px] font-normal leading-[1.12]">
                Quiet mornings above the Gulf, effortless evenings by the shore.
              </h2>
              <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>
                Every villa is oriented to catch cool afternoon trade winds while shading private
                plunge terraces from midday sun. Whether arranging a sunrise kayak to Koh Tonsay
                or a lantern-lit crab tasting, our Front Desk and Butler teams coordinate every
                detail seamlessly.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={onBookNow}
                  className="group/btn w-full sm:w-auto h-12 px-6 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:shadow-[0_10px_25px_rgba(200,155,75,0.35)]"
                >
                  <span>Reserve Your Stay</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate?.('suites')}
                  className={`w-full sm:w-auto h-12 px-6 rounded-xl border text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 ${
                    isDark
                      ? 'border-white/15 hover:bg-white/10 hover:border-[#C89B4B]/50'
                      : 'border-[#DCD5C9] hover:bg-[#F4F1EB] hover:border-[#C89B4B]/60'
                  }`}
                >
                  <Compass className="w-4 h-4 text-[#C89B4B]" />
                  <span>Explore Suites</span>
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* === BLOCK 6: THE ENGINEERING TEAM (CLEAN SPLIT 3:4 PORTRAIT CARDS — ZERO FACE OVERLAP) === */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 space-y-10 sm:space-y-12">
        {/* Centered Luxury Editorial Header */}
        <Reveal className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center justify-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
            <span className="inline-flex items-center">
              <span className="w-7 sm:w-10 h-px bg-[#C89B4B]/60" />
              <span className="w-1.5 h-1.5 rotate-45 border border-[#C89B4B] ml-1" />
            </span>
            <span>The Engineering Team</span>
            <span className="inline-flex items-center">
              <span className="w-1.5 h-1.5 rotate-45 border border-[#C89B4B] mr-1" />
              <span className="w-7 sm:w-10 h-px bg-[#C89B4B]/60" />
            </span>
          </div>

          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight">
            The People Behind Sea Breeze
          </h2>

          <p className={`text-sm sm:text-base max-w-2xl mx-auto leading-relaxed ${mutedText}`}>
            Three engineers uniting coastal luxury, operational clarity, and real-time architecture.
          </p>

          {/* Subtle Architecture Pill Bar */}
          <div className="pt-1 flex justify-center">
            <div
              className={`inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 sm:px-5 py-2 rounded-full border text-xs font-medium ${
                isDark
                  ? 'bg-[#111c21] border-[#C89B4B]/30 text-slate-200 shadow-lg'
                  : 'bg-white border-[#C89B4B]/40 text-[#102A34] shadow-sm'
              }`}
            >
              {TEAM_STACK_PILLARS.map((label, idx) => (
                <React.Fragment key={label}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="w-1 h-1 rounded-full bg-[#C89B4B] shrink-0"
                    />
                  )}
                  <span className="whitespace-nowrap">{label}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Clean Split Portrait Cards (Matches 3:4 ID photo ratio; never covers face) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {TEAM.map((person, idx) => (
            <Reveal
              key={person.name}
              delay={idx * 120}
              className={`h-full ${
                idx === 2
                  ? 'md:col-span-2 md:max-w-[calc(50%-0.75rem)] md:mx-auto md:w-full lg:col-span-1 lg:max-w-none'
                  : ''
              }`}
            >
              <article
                className={`group h-full p-6 sm:p-7 rounded-3xl border flex flex-col justify-between gap-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 ${surfaceCard} ${
                  isDark
                    ? 'hover:border-[#C89B4B]/55 hover:shadow-[0_20px_48px_rgba(0,0,0,0.45)]'
                    : 'hover:border-[#C89B4B]/65 hover:shadow-[0_20px_48px_rgba(15,23,42,0.09)]'
                }`}
              >
                <div className="space-y-5">
                  {/* Top Split Header: 3:4 Portrait on Left + Role & Name on Right */}
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-[104px] sm:w-24 sm:h-[120px] rounded-2xl overflow-hidden shrink-0 ring-1 ring-[#C89B4B]/45 shadow-md bg-stone-200 dark:bg-[#0b1215]">
                      <img
                        src={person.image}
                        alt={person.name}
                        style={{ objectPosition: person.imagePosition || '50% 15%' }}
                        className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#C89B4B]">
                        {person.role}
                      </div>
                      <h3 className="font-luxury text-2xl font-normal leading-tight tracking-wide break-words">
                        {person.name}
                      </h3>
                      <div className="w-8 h-0.5 rounded-full bg-[#C89B4B]/55 pt-0.5" />
                    </div>
                  </div>

                  {/* Clean Readable Bio / Quote */}
                  <p className={`text-sm italic leading-relaxed ${mutedText}`}>
                    {person.note}
                  </p>
                </div>

                {/* Bottom Skill Pills */}
                {Array.isArray(person.tags) && person.tags.length > 0 && (
                  <div className="pt-4 border-t border-stone-200/75 dark:border-white/10 flex flex-wrap gap-2">
                    {person.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`px-3 py-1 rounded-full border text-[11px] font-semibold ${
                          isDark
                            ? 'bg-[#0b1215] border-white/12 text-slate-200'
                            : 'bg-[#FAF8F5] border-[#E5DFD5] text-[#102A34]'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* === BLOCK 7: RECOGNITION & PRESS MENTIONS === */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <Reveal>
          <div
            className={`rounded-3xl border px-5 py-7 sm:px-10 sm:py-8 ${
              isDark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-white/70 border-stone-200/80'
            }`}
          >
            <div className="flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B] mb-6">
              <Award className="w-4 h-4" /> Recognition &amp; Honors
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 text-center">
              {ACCOLADES.map((a) => (
                <div
                  key={a.label}
                  className="space-y-1 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="font-luxury text-lg sm:text-2xl font-normal opacity-90 hover:text-[#C89B4B] transition-colors">
                    {a.label}
                  </div>
                  <div className={`text-xs ${mutedText}`}>{a.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* === BLOCK 8: LOCATION & GETTING HERE === */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 space-y-8 sm:space-y-10">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
              <MapPin className="w-3.5 h-3.5" /> Krabey Coastal Road · Kep Bay
            </div>
            <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal">
              Arriving at the Sanctuary
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate?.('contact')}
            className="group self-start md:self-auto text-xs font-bold uppercase tracking-wider text-[#C89B4B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Arrange Private Transfer</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {ARRIVAL_ROUTES.map((route, idx) => {
            const Icon = route.icon;
            return (
              <Reveal key={route.origin} delay={idx * 120} className="h-full">
                <div
                  className={`group h-full p-5 sm:p-6 rounded-3xl border space-y-3 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#C89B4B]/55 ${surfaceCard}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center transition-transform duration-500 group-hover:scale-110 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono-code text-xs font-bold px-3 py-1 rounded-full bg-[#C89B4B]/12 text-[#C89B4B] whitespace-nowrap">
                      {route.duration}
                    </span>
                  </div>
                  <h3 className="font-luxury text-2xl font-normal pt-1">{route.origin}</h3>
                  <p className={`text-sm leading-relaxed ${mutedText}`}>{route.detail}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* === BLOCK 9: CLOSING CTA BANNER === */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">
        <Reveal direction="scale">
          <div className="relative rounded-3xl sm:rounded-[32px] overflow-hidden bg-[#102A34] text-white px-5 py-12 sm:px-14 sm:py-16 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 w-[540px] h-[260px] rounded-full bg-[#C89B4B] blur-3xl"
              style={{ animation: 'sbrAmbientBreath 6s ease-in-out infinite' }}
            />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.26em] text-[#F1D399]">
                <Star className="w-3.5 h-3.5 fill-[#F1D399]" /> Begin Your Coastal Stay
              </div>
              <h2 className="font-luxury text-2xl sm:text-4xl lg:text-5xl font-normal leading-tight">
                Your private terrace above Kep Bay is waiting.
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Book direct for complimentary sunrise kayak access, express QR check-in, and
                flexible arrival coordination with our concierge team.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onBookNow}
                  className="group/btn w-full sm:w-auto h-12 px-7 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:shadow-[0_12px_30px_rgba(200,155,75,0.4)]"
                >
                  <span>Reserve Your Stay</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate?.('suites')}
                  className="w-full sm:w-auto h-12 px-7 rounded-xl border border-white/25 hover:bg-white/10 hover:border-[#F1D399]/60 text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-all duration-300"
                >
                  Browse All {suiteCount} Suites
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}