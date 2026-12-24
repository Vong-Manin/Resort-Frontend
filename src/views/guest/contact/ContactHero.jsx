'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { HERO_HIGHLIGHTS } from './contactData';
import { ContactReveal } from './ContactReveal';

/**
 * Full-bleed parallax hero banner with overlapping frosted-glass response metrics strip.
 */
export function ContactHero({ isDark }) {
  const [heroReady, setHeroReady] = useState(false);
  const heroBgRef = useRef(null);

  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  // Trigger entrance transition on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Zero-re-render GPU scroll parallax on hero backdrop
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
      const y = Math.min(window.scrollY, 600);
      heroBgRef.current.style.transform = `translate3d(0, ${y * 0.2}px, 0) scale(${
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

  return (
    <section className="relative">
      <div className="relative min-h-[52vh] sm:min-h-[58vh] lg:min-h-[64vh] flex items-center overflow-hidden bg-[#091217]">
        <img
          ref={heroBgRef}
          src="https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=2000&q=85"
          alt="Contact Sea Breeze Resort coastal lounge at twilight"
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
          style={{
            transform: heroReady ? 'translate3d(0, 0, 0) scale(1.04)' : 'scale(1.12)',
            transition: 'transform 1600ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#091217]/85 via-[#091217]/55 to-[#091217]/35" />

        <div className="relative z-10 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 sm:pt-32 sm:pb-28 text-white space-y-4 sm:space-y-5">
          <div
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[#F1D399]"
            style={{
              opacity: heroReady ? 1 : 0,
              transform: heroReady ? 'translateY(0)' : 'translateY(16px)',
              transition:
                'opacity 800ms ease, transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            Direct Concierge · Kep Bay
          </div>

          <h1
            className="font-luxury text-3xl sm:text-5xl lg:text-6xl font-normal leading-[1.08] max-w-2xl"
            style={{
              opacity: heroReady ? 1 : 0,
              transform: heroReady ? 'translateY(0)' : 'translateY(24px)',
              transition:
                'opacity 900ms ease 120ms, transform 1000ms cubic-bezier(0.22, 1, 0.36, 1) 120ms',
            }}
          >
            Contact <span className="italic text-[#F1D399]">Sea Breeze</span> Resort
          </h1>

          <p
            className="max-w-xl text-sm sm:text-base text-white/85 leading-relaxed font-light"
            style={{
              opacity: heroReady ? 1 : 0,
              transform: heroReady ? 'translateY(0)' : 'translateY(20px)',
              transition:
                'opacity 900ms ease 240ms, transform 1000ms cubic-bezier(0.22, 1, 0.36, 1) 240ms',
            }}
          >
            Speak directly with our Kep Bay Front Desk for private transfers, custom coastal
            dining, or tailored villa stays—available day and night.
          </p>
        </div>
      </div>

      {/* Overlapping Frosted Highlights Bar */}
      <ContactReveal
        delay={180}
        className="relative z-20 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12"
      >
        <div
          className={`grid grid-cols-2 lg:grid-cols-4 rounded-2xl sm:rounded-3xl border backdrop-blur-xl overflow-hidden ${
            isDark
              ? 'bg-[#111c21]/92 border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.5)]'
              : 'bg-white/95 border-stone-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.09)]'
          }`}
        >
          {HERO_HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.label}
              className={`px-3.5 sm:px-5 py-4 sm:py-5 text-center ${
                idx % 2 === 1 ? 'border-l' : ''
              } ${idx >= 2 ? 'border-t lg:border-t-0' : ''} ${
                idx >= 1 ? 'lg:border-l' : ''
              } ${isDark ? 'border-white/10' : 'border-stone-200/80'}`}
            >
              <div className="font-luxury text-lg sm:text-2xl font-semibold text-[#C89B4B]">
                {item.value}
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 font-medium ${mutedText}`}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </ContactReveal>
    </section>
  );
}
