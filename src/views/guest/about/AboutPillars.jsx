'use client';

import React from 'react';
import { PILLARS, SUSTAINABILITY } from './aboutData';
import { AboutReveal, CountUp } from './AboutPrimitives';

/**
 * Renders the Three Pillars of Sea Breeze and the Coastal Stewardship sustainability card.
 */
export function AboutPillars({ isDark }) {
  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_10px_34px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <>
      {/* Three Pillars of Sea Breeze */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 space-y-10 sm:space-y-12">
        <AboutReveal className="text-center max-w-2xl mx-auto space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
            Design Philosophy
          </div>
          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal">
            Three Pillars of Sea Breeze
          </h2>
          <p className={`text-sm sm:text-base ${mutedText}`}>
            Honoring coastal nature, Cambodian craftsmanship, and effortless modern hospitality.
          </p>
        </AboutReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
          {PILLARS.map((pillar, idx) => (
            <AboutReveal key={pillar.num} delay={idx * 140} className="h-full">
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
            </AboutReveal>
          ))}
        </div>
      </section>

      {/* Sustainability & Coastal Stewardship */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28">
        <AboutReveal>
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
                  <AboutReveal key={item.title} delay={idx * 120}>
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
                  </AboutReveal>
                );
              })}
            </div>
          </div>
        </AboutReveal>
      </section>
    </>
  );
}
