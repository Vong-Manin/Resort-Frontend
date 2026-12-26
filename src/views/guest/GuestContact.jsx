'use client';

/**
 * Editorial Contact page orchestrator for Sea Breeze Resort (Kep Bay).
 * Composes modular sections from ./contact/ to isolate form, copy,
 * parallax, and FAQ state for smooth performance.
 */

import React from 'react';
import { ContactHero } from './contact/ContactHero';
import { ContactDeskCard } from './contact/ContactDeskCard';
import { ContactInquiryForm } from './contact/ContactInquiryForm';
import { ContactDepartments } from './contact/ContactDepartments';
import { ContactMapSection } from './contact/ContactMapSection';
import { ContactFaqAccordion } from './contact/ContactFaqAccordion';

export function GuestContact({ isDark, onToast, onSubmitInquiry }) {
  return (
    <div className="pb-16 sm:pb-24">
      {/* 1. Cinematic Parallax Hero + Floating Response Strip */}
      <ContactHero isDark={isDark} />

      {/* 2. Main Contact Grid (Kep Bay Desk + Smart Inquiry Form) */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          <ContactDeskCard isDark={isDark} onToast={onToast} />
          <ContactInquiryForm
            isDark={isDark}
            onToast={onToast}
            onSubmitInquiry={onSubmitInquiry}
          />
        </div>
      </section>

      {/* 3. Department Directory */}
      <ContactDepartments isDark={isDark} />

      {/* 4. Interactive Map & Getting Here */}
      <ContactMapSection isDark={isDark} />

      {/* 5. Pre-Arrival FAQs Accordion */}
      <ContactFaqAccordion isDark={isDark} />
    </div>
  );
}