'use client';

import React from 'react';
import { DEPARTMENTS } from './contactData';
import { ContactReveal } from './ContactReveal';

/**
 * Three-column Department Directory (Concierge, Coastal Dining & Spa, Weddings & Retreats).
 */
export function ContactDepartments({ isDark }) {
  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_12px_36px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 space-y-8 sm:space-y-10">
      <ContactReveal className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
            Dedicated Teams
          </div>
          <h2 className="font-luxury text-3xl sm:text-5xl font-normal">
            Department Directory
          </h2>
        </div>
        <p className={`max-w-md text-sm ${mutedText}`}>
          Reach the right specialist directly for dining reservations, spa rituals, or
          private coastal gatherings.
        </p>
      </ContactReveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {DEPARTMENTS.map((dept, idx) => {
          const Icon = dept.icon;
          return (
            <ContactReveal key={dept.title} delay={idx * 120} className="h-full">
              <div
                className={`group h-full p-5 sm:p-6 rounded-3xl border flex flex-col justify-between space-y-5 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#C89B4B]/55 ${surfaceCard}`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center transition-transform duration-500 group-hover:scale-110 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#C89B4B]/12 text-[#C89B4B]">
                      {dept.hours}
                    </span>
                  </div>
                  <h3 className="font-luxury text-2xl font-normal">{dept.title}</h3>
                  <p className={`text-sm leading-relaxed ${mutedText}`}>{dept.desc}</p>
                </div>

                <div className="pt-4 border-t border-slate-500/15 space-y-1 text-xs">
                  <a
                    href={`mailto:${dept.email}`}
                    className="block font-semibold hover:text-[#C89B4B] transition-colors break-all sm:truncate"
                  >
                    {dept.email}
                  </a>
                  <a
                    href={`tel:${dept.phone.replace(/\s+/g, '')}`}
                    className={`block font-mono-code ${mutedText} hover:text-[#C89B4B] transition-colors`}
                  >
                    {dept.phone}
                  </a>
                </div>
              </div>
            </ContactReveal>
          );
        })}
      </div>
    </section>
  );
}
