'use client';

import React, { useState, useRef, useEffect } from 'react';
import { HERO_SLIDES } from '../../../data/media';

/**
 * Accommodations page hero banner with smooth entrance animation
 * and GPU-accelerated scroll parallax.
 */
export function SuitesHero() {
  const [heroReady, setHeroReady] = useState(false);
  const heroBgRef = useRef(null);

  // Trigger entrance animation on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Subtle GPU scroll parallax (disabled when prefers-reduced-motion is active)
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
      const y = Math.min(window.scrollY, 500);
      heroBgRef.current.style.transform = `translate3d(0, ${y * 0.18}px, 0) scale(${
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
    <section className="relative h-[240px] sm:h-[310px] lg:h-[340px] flex items-end overflow-hidden bg-[#0b1215]">
      <img
        ref={heroBgRef}
        src={HERO_SLIDES[0]?.url}
        alt="Suites & Private Villas"
        className="absolute inset-0 w-full h-full object-cover will-change-transform"
        style={{
          transform: heroReady ? 'translate3d(0, 0, 0) scale(1.04)' : 'scale(1.12)',
          transition: 'transform 1600ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1215]/85 via-[#0b1215]/45 to-[#0b1215]/30 pointer-events-none" />
      <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-7 sm:pb-10 text-white space-y-2">
        <div
          className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5C17B]"
          style={{
            opacity: heroReady ? 1 : 0,
            transform: heroReady ? 'translateY(0)' : 'translateY(14px)',
            transition: 'opacity 750ms ease, transform 850ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          ACCOMMODATIONS
        </div>
        <h1
          className="font-luxury text-3xl sm:text-5xl font-normal tracking-tight"
          style={{
            opacity: heroReady ? 1 : 0,
            transform: heroReady ? 'translateY(0)' : 'translateY(22px)',
            transition:
              'opacity 850ms ease 110ms, transform 950ms cubic-bezier(0.22, 1, 0.36, 1) 110ms',
          }}
        >
          Suites &amp; Private Villas
        </h1>
        <p
          className="text-xs sm:text-base text-slate-200 max-w-2xl"
          style={{
            opacity: heroReady ? 1 : 0,
            transform: heroReady ? 'translateY(0)' : 'translateY(18px)',
            transition:
              'opacity 850ms ease 220ms, transform 950ms cubic-bezier(0.22, 1, 0.36, 1) 220ms',
          }}
        >
          Every stay includes express QR check-in, daily coastal breakfast, and direct beachfront access.
        </p>
      </div>
    </section>
  );
}
