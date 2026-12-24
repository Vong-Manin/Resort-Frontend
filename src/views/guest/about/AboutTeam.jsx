'use client';

import React from 'react';
import { TEAM, TEAM_STACK_PILLARS } from './aboutData';
import { AboutReveal } from './AboutPrimitives';

/**
 * Centered engineering team header and clean split 3:4 portrait cards
 * designed to keep portraits crisp with zero text overlap on faces.
 */
export function AboutTeam({ isDark }) {
  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_10px_34px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 space-y-10 sm:space-y-12">
      {/* Centered Editorial Header */}
      <AboutReveal className="text-center max-w-3xl mx-auto space-y-4">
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

        {/* Architecture Stack Pill Bar */}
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
      </AboutReveal>

      {/* Split Portrait Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
        {TEAM.map((person, idx) => (
          <AboutReveal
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
                {/* 3:4 Portrait on Left + Role & Name on Right */}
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

                {/* Quote / Role Summary */}
                <p className={`text-sm italic leading-relaxed ${mutedText}`}>
                  {person.note}
                </p>
              </div>

              {/* Skill Tags */}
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
          </AboutReveal>
        ))}
      </div>
    </section>
  );
}
