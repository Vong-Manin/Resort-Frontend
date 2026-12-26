'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from './contactData';
import { ContactReveal } from './ContactReveal';

/**
 * Smooth CSS-grid accordion for pre-arrival questions.
 */
export function ContactFaqAccordion({ isDark }) {
  const [openFaq, setOpenFaq] = useState(0);

  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_12px_36px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <section className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 space-y-8 sm:space-y-10">
      <ContactReveal className="text-center space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
          Quick Answers
        </div>
        <h2 className="font-luxury text-3xl sm:text-5xl font-normal">
          Pre-Arrival Questions
        </h2>
        <p className={`text-sm sm:text-base max-w-xl mx-auto ${mutedText}`}>
          Helpful details on arrivals, transfers, and coastal stay policies before you reach
          out.
        </p>
      </ContactReveal>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openFaq === idx;
          return (
            <ContactReveal key={item.q} delay={idx * 70}>
              <div
                className={`rounded-2xl border overflow-hidden transition-colors duration-300 ${surfaceCard} ${
                  isOpen ? 'border-[#C89B4B]/60' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-luxury text-lg sm:text-xl font-normal">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#C89B4B] shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div
                  className="grid transition-[grid-template-rows] duration-300 ease-out"
                  style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                >
                  <div className="overflow-hidden">
                    <p
                      className={`px-4 sm:px-6 pb-4 sm:pb-5 text-sm leading-relaxed border-t border-slate-500/10 pt-3.5 ${mutedText}`}
                    >
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            </ContactReveal>
          );
        })}
      </div>
    </section>
  );
}
