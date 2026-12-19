'use client';

/**
 * About / Story page for Sea Breeze Resort.
 * Modern luxury editorial layout:
 * - Full-bleed hero banner with subtle vignette
 * - 3 numbered architectural pillars with clean hover elevation
 * - Split Sanctuary Standard section (photography + concise copy + inline metrics + CTAs)
 */

import React from 'react';
import { ArrowRight, Compass, ShieldCheck, Sparkles, UtensilsCrossed } from 'lucide-react';
import { HERO_SLIDES } from '../../data/media';

const PILLARS = [
  {
    num: '01',
    title: 'Architectural Calm',
    body: 'Low-rise limestone pavilions oriented toward natural ocean breezes with zero visual clutter.',
    icon: Sparkles,
  },
  {
    num: '02',
    title: 'Local Coastal Sourcing',
    body: 'Daily Kep crab, organic Kampot peppercorn, and hand-woven textiles crafted by local artisans.',
    icon: UtensilsCrossed,
  },
  {
    num: '03',
    title: 'Seamless Hospitality',
    body: 'Express QR check-in, private concierge messaging, and transparent nightly rates.',
    icon: ShieldCheck,
  },
];

const STATS = [
  { value: '16+', label: 'Suites & Villas' },
  { value: '14:00', label: 'Check-In' },
  { value: '12:00', label: 'Check-Out' },
  { value: 'Kep Bay', label: 'Coastline' },
];

export function GuestAbout({
  t,
  isDark,
  onNavigate,
  onBookNow,
}) {
  const heroImg = HERO_SLIDES[3]?.url || HERO_SLIDES[0]?.url;
  const featureImg = HERO_SLIDES[1]?.url || HERO_SLIDES[0]?.url;

  return (
    <div className="pb-16 sm:pb-24 space-y-12 sm:space-y-16">
      {/* Page Hero Banner */}
      <section className="relative h-[320px] sm:h-[380px] lg:h-[430px] flex items-end overflow-hidden">
        <img
          src={heroImg}
          alt="Crafted Around Sea Air & Stone"
          className="absolute inset-0 w-full h-full object-cover scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#091217]/90 via-[#091217]/40 to-[#091217]/20 pointer-events-none" />
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14 text-white space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5C17B]">
            OUR STORY · KEP BAY, CAMBODIA
          </div>
          <h1 className="font-luxury text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.05]">
            Crafted Around Sea Air &amp; Stone
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            An independent coastal sanctuary designed to honor Kampot craft, unhurried hospitality, and natural stillness.
          </p>
        </div>
      </section>

      {/* 3 Core Pillars */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.num}
                className={`group relative rounded-3xl border p-7 sm:p-8 flex flex-col justify-between space-y-6 transition-all duration-300 hover:-translate-y-1 ${
                  isDark
                    ? 'bg-[#111c21]/90 border-white/[0.09] hover:border-[#C89B4B]/60'
                    : 'bg-white border-stone-200/80 shadow-[0_12px_36px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_48px_rgba(15,23,42,0.08)]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-xs font-bold tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                      {pillar.num}
                    </span>
                    <span className="w-10 h-10 rounded-2xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B]/15 dark:text-[#E5C17B] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>

                  <h2 className="font-luxury text-2xl sm:text-[28px] font-normal tracking-tight leading-snug">
                    {pillar.num}. {pillar.title}
                  </h2>

                  <p className="text-sm opacity-75 leading-relaxed">
                    {pillar.body}
                  </p>
                </div>

                <div className="h-[2px] w-10 bg-gradient-to-r from-[#C89B4B] to-transparent transition-all duration-300 group-hover:w-full" />
              </article>
            );
          })}
        </div>

        {/* Modern Split Sanctuary Standard */}
        <div
          className={`rounded-[28px] border overflow-hidden grid grid-cols-1 lg:grid-cols-12 ${
            isDark
              ? 'bg-[#111c21]/95 border-white/[0.09]'
              : 'bg-white border-stone-200/85 shadow-[0_16px_48px_rgba(15,23,42,0.05)]'
          }`}
        >
          {/* Left Photography */}
          <div className="relative lg:col-span-5 min-h-[260px] sm:min-h-[320px] overflow-hidden">
            <img
              src={featureImg}
              alt="Sea Breeze Sanctuary Pavilion"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091217]/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/15 pointer-events-none" />
          </div>

          {/* Right Editorial Copy + Inline Stats */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between space-y-8">
            <div className="space-y-3.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#9a6f1d] dark:text-[#E5C17B]">
                <Compass className="w-3.5 h-3.5" />
                <span>{t?.nav?.about || 'THE SANCTUARY STANDARD'}</span>
              </div>

              <h3 className="font-luxury text-3xl sm:text-4xl font-normal tracking-tight leading-[1.12]">
                Quiet mornings by the Gulf, effortless evenings in the pavilions.
              </h3>

              <p className="text-sm sm:text-[15px] opacity-75 leading-relaxed max-w-2xl">
                Every detail—from morning Kep market landings to QR-enabled room requests—is built so you spend less time managing logistics and more time resting.
              </p>
            </div>

            {/* Inline Metrics Row (compact, no oversized boxes) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-stone-200/80 dark:border-white/10">
              {STATS.map((stat) => (
                <div key={stat.label} className="space-y-0.5">
                  <div className="font-luxury text-2xl sm:text-[28px] leading-none text-[#102A34] dark:text-[#E5C17B]">
                    {stat.value}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.14em] opacity-65">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onBookNow?.()}
                className="h-11 px-6 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
              >
                <span>Reserve Your Stay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate?.('suites')}
                className={`h-11 px-6 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  isDark
                    ? 'border-white/15 text-slate-100 hover:border-[#C89B4B]'
                    : 'border-stone-300 text-[#182026] hover:border-[#102A34]'
                }`}
              >
                <span>Explore Suites</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}