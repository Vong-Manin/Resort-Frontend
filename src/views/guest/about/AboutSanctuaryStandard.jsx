'use client';

import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { AboutReveal } from './AboutPrimitives';

/**
 * Split Sanctuary Standard showcase with Reserve & Explore Suites actions.
 */
export function AboutSanctuaryStandard({ isDark, onBookNow, onNavigate }) {
  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_10px_34px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28">
      <AboutReveal direction="scale">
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
              Quiet mornings above the bay, effortless evenings by the shore.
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
      </AboutReveal>
    </section>
  );
}
