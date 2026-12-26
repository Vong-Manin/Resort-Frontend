'use client';

import React from 'react';
import { ArrowRight, Award, MapPin, Star } from 'lucide-react';
import { ACCOLADES, ARRIVAL_ROUTES } from './aboutData';
import { AboutReveal } from './AboutPrimitives';

/**
 * Renders Press Recognition, Getting Here arrival routes, and the Closing CTA Banner.
 */
export function AboutArrivalAndCta({
  isDark,
  suiteCount,
  onNavigate,
  onBookNow,
}) {
  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_10px_34px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <>
      <style>{`
        @keyframes sbrAmbientBreath {
          0%, 100% { transform: translate(-50%, 0) scale(1); opacity: 0.22; }
          50% { transform: translate(-50%, 10px) scale(1.12); opacity: 0.36; }
        }
      `}</style>

      {/* Recognition & Press Mentions */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <AboutReveal>
          <div
            className={`rounded-3xl border px-5 py-7 sm:px-10 sm:py-8 ${
              isDark
                ? 'bg-white/[0.02] border-white/[0.08]'
                : 'bg-white/70 border-stone-200/80'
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
        </AboutReveal>
      </section>

      {/* Location & Getting Here */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 space-y-8 sm:space-y-10">
        <AboutReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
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
        </AboutReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {ARRIVAL_ROUTES.map((route, idx) => {
            const Icon = route.icon;
            return (
              <AboutReveal key={route.origin} delay={idx * 120} className="h-full">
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
              </AboutReveal>
            );
          })}
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">
        <AboutReveal direction="scale">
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
        </AboutReveal>
      </section>
    </>
  );
}
