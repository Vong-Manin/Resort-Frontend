'use client';

import React from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { TRANSFER_ROUTES } from './contactData';
import { ContactReveal } from './ContactReveal';

/**
 * Interactive embedded Google Map paired with Kep Bay directions and transfer times.
 */
export function ContactMapSection({ isDark }) {
  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_12px_36px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">
      <ContactReveal direction="scale">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 rounded-3xl sm:rounded-[32px] border overflow-hidden ${surfaceCard}`}
        >
          {/* Live Embedded Google Map */}
          <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[340px] lg:min-h-[460px] bg-slate-900/10">
            <iframe
              title="Sea Breeze Resort Kep Bay Location Map"
              src="https://www.google.com/maps?q=Kep,+Cambodia&z=13&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[460px] border-0"
            />
          </div>

          {/* Directions & Transfer Times */}
          <div className="lg:col-span-5 p-5 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#C89B4B]">
                <MapPin className="w-3.5 h-3.5" /> Location &amp; Transfers
              </div>
              <h2 className="font-luxury text-2xl sm:text-4xl font-normal leading-tight">
                Finding Us Along Kep Bay
              </h2>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Krabey Coastal Road, Kep, Cambodia — directly overlooking the calm waters
                of Kep Bay and Koh Tonsay.
              </p>
            </div>

            <div className="space-y-3">
              {TRANSFER_ROUTES.map((route) => {
                const Icon = route.icon;
                return (
                  <div
                    key={route.from}
                    className={`px-3.5 sm:px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-xs sm:text-sm ${
                      isDark
                        ? 'bg-[#0b1215] border-white/10'
                        : 'bg-[#FAF8F5] border-[#EAE3D7]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 sm:gap-2.5 font-medium min-w-0">
                      <Icon className="w-4 h-4 text-[#C89B4B] shrink-0" />
                      <span className="truncate">{route.from}</span>
                    </span>
                    <span className="font-mono-code text-[11px] sm:text-xs font-bold text-[#C89B4B] shrink-0">
                      {route.time}
                    </span>
                  </div>
                );
              })}
            </div>

            <a
              href="https://maps.google.com/?q=Kep+Bay+Cambodia"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 px-6 rounded-xl bg-[#102A34] hover:bg-[#19404F] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] text-white dark:text-[#091217] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
            >
              Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </ContactReveal>
    </section>
  );
}
