'use client';

import React from 'react';
import { Quote } from 'lucide-react';
import { AboutReveal } from './AboutPrimitives';

/**
 * Heritage & Origin Story editorial section paired with an asymmetric photo collage.
 */
export function AboutHeritage({ isDark }) {
  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_10px_34px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 overflow-x-clip">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Left Story Copy */}
        <AboutReveal direction="left" className="lg:col-span-5 space-y-5 sm:space-y-6">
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
            sourced teak, and shaded verandas that open directly toward the calm waters of
            Kep Bay.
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
        </AboutReveal>

        {/* Right Asymmetric Editorial Collage */}
        <AboutReveal
          direction="right"
          delay={140}
          className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-end"
        >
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
        </AboutReveal>
      </div>
    </section>
  );
}
