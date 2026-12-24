'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AboutReveal, CountUp } from './AboutPrimitives';

/**
 * Full-bleed parallax hero banner paired with the overlapping 4-column KPI bar.
 */
export function AboutHero({ isDark, suiteCount, avgRatingNum }) {
  const [heroReady, setHeroReady] = useState(false);
  const heroBgRef = useRef(null);

  const kpiCellBg = isDark ? 'bg-[#111c21]/95' : 'bg-white/95';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  // Trigger entrance transition on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Zero-re-render GPU scroll parallax on the hero backdrop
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

  return (
    <section className="relative">
      <style>{`
        @keyframes sbrScrollDrop {
          0% { transform: translateY(-100%); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: translateY(200%); opacity: 0; }
        }
      `}</style>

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
              transition:
                'opacity 800ms ease, transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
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

          {/* Animated Scroll Cue */}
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
                style={{
                  animation: 'sbrScrollDrop 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping KPI Bar (2x2 on Mobile/Tablet, 4-col on Desktop) */}
      <AboutReveal
        delay={200}
        className="relative z-20 max-w-[1120px] mx-auto px-4 sm:px-6 -mt-10 sm:-mt-16"
      >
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
              Direct Bay Shoreline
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
      </AboutReveal>
    </section>
  );
}
