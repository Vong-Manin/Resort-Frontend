'use client';

/**
 * Clean luxury editorial footer for Sea Breeze Resort.
 * - Theme-matched palette (Light: warm limestone #F3EFE7 | Dark: deep coastal teal #0F242D)
 * - Responsive 4-column grid (1-col Mobile | 2-col Tablet | balanced 4-col Desktop)
 * - Safe text wrapping on small screens (prevents email & Khmer CTA overflow)
 * - Back-to-Top moved to global sticky floating button in ResortApp.jsx
 * - Extra bottom clearance on mobile/desktop for floating Back-to-Top & Concierge buttons
 */

// === SECTION 1: IMPORTS ===
import React from 'react';
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { TRANSLATIONS } from '../../data/translations';
import { RevealOnScroll, Tooltip } from '../common/UIPrimitives';

// === SECTION 2: SITE FOOTER COMPONENT ===
export function SiteFooter({
  t,
  navLinks = [],
  navigate,
  showToast,
  onOpenStaffPortal,
  isDark = false,
}) {
  // --- 2A. Translations & Language Check ---
  const f = t.footer || TRANSLATIONS.EN.footer;
  const isKm = /[\u1780-\u17FF]/.test(String(f.explore || ''));

  const headingCls = isKm
    ? 'text-sm font-bold tracking-normal'
    : 'text-[11px] font-bold uppercase tracking-[0.2em]';

  // --- 2B. Theme-Matched Surface & Accent Tokens ---
  const bgCls = isDark
    ? 'bg-[#0F242D] text-slate-300 border-t border-[#C89B4B]/25'
    : 'bg-[#F3EFE7] text-[#435059] border-t border-[#E2DBD0]';

  const titleCls = isDark ? 'text-white' : 'text-[#102A34]';
  const accentCls = isDark ? 'text-[#E5C17B]' : 'text-[#9A6F1D]';
  const dividerCls = isDark ? 'border-white/10' : 'border-[#DFD8CC]';

  const hoverTextCls = isDark
    ? 'group-hover:text-[#E5C17B]'
    : 'group-hover:text-[#9A6F1D]';

  const legalHoverCls = isDark
    ? 'hover:text-[#E5C17B]'
    : 'hover:text-[#9A6F1D]';

  const socialBaseCls = isDark
    ? 'border-white/20 text-slate-300'
    : 'border-[#CFC7B9] text-[#102A34]';

  const primaryBtnCls = isDark
    ? 'bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217]'
    : 'bg-[#102A34] hover:bg-[#19404F] text-[#F1D399]';

  // === SECTION 3: FOOTER RENDER ===
  return (
    <footer className={`relative mt-auto transition-colors duration-300 ${bgCls}`}>
      <RevealOnScroll>
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-14 pb-8">
          {/* Balanced 4-column editorial layout (extra width on col 2 for Khmer nav links) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.25fr_1fr] gap-8 sm:gap-10 lg:gap-8">
            {/* --- 3A. Brand & Socials --- */}
            <div className="space-y-4 lg:pr-4">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="flex items-center gap-3 text-left cursor-pointer group focus:outline-none"
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden shrink-0 ring-1 ring-[#C89B4B]/50 bg-[#FAF8F5] shadow-sm transition-transform duration-300 group-hover:scale-105">
                  <img
                    src="/logo.svg"
                    alt={`${t.brand} Resort`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span className={`font-luxury text-xl sm:text-2xl font-semibold block leading-none ${titleCls}`}>
                    {t.brand} Resort
                  </span>
                  <span
                    className={`block text-[10px] mt-1 ${accentCls} ${
                      isKm ? 'tracking-normal font-medium' : 'uppercase tracking-[0.2em] font-bold'
                    }`}
                  >
                    {t.tagline}
                  </span>
                </div>
              </button>

              <p className="text-[13px] leading-relaxed opacity-85 max-w-xs">
                {f.aboutText}
              </p>

              <div className="flex items-center gap-2 pt-1">
                <Tooltip label="Follow on Instagram" position="top" align="left">
                  <button
                    type="button"
                    onClick={() => showToast?.('Opening Sea Breeze Resort on Instagram...')}
                    aria-label="Follow on Instagram"
                    className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors duration-200 hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7] hover:border-transparent hover:text-white hover:shadow-md cursor-pointer ${socialBaseCls}`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                  </button>
                </Tooltip>

                <Tooltip label="Follow on Facebook" position="top">
                  <button
                    type="button"
                    onClick={() => showToast?.('Opening Sea Breeze Resort on Facebook...')}
                    aria-label="Follow on Facebook"
                    className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors duration-200 hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white hover:shadow-md cursor-pointer ${socialBaseCls}`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                      <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2V3z" />
                    </svg>
                  </button>
                </Tooltip>

                <Tooltip label="View on Google Maps" position="top">
                  <button
                    type="button"
                    onClick={() => navigate('contact')}
                    aria-label="View on Google Maps"
                    className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors duration-200 hover:bg-[#EA4335] hover:border-[#EA4335] hover:text-white hover:shadow-md cursor-pointer ${socialBaseCls}`}
                  >
                    <MapPin className="w-4 h-4" />
                  </button>
                </Tooltip>
              </div>
            </div>

            {/* --- 3B. Explore Links --- */}
            <div className="space-y-4">
              <div className={`${headingCls} ${accentCls}`}>{f.explore}</div>
              <div className="grid grid-cols-2 sm:flex sm:flex-col gap-2.5 text-[13px] font-medium">
                {navLinks.map((lk) => (
                  <button
                    key={lk.id}
                    type="button"
                    onClick={() => navigate(lk.id)}
                    className="group w-fit text-left cursor-pointer focus:outline-none"
                  >
                    <span
                      className={`inline-block transition-all duration-200 ease-out group-hover:-translate-x-1.5 ${hoverTextCls}`}
                    >
                      {lk.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* --- 3C. Direct Contact (Safe wrapping on mobile/tablet) --- */}
            <div className="space-y-4 min-w-0">
              <div className={`${headingCls} ${accentCls}`}>{f.directContact}</div>
              <div className="flex flex-col gap-3 text-[13px]">
                {/* Address */}
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="group w-fit max-w-full text-left cursor-pointer focus:outline-none"
                >
                  <span className="flex items-start gap-2.5 transition-transform duration-200 ease-out group-hover:-translate-x-1.5">
                    <MapPin
                      className={`w-4 h-4 shrink-0 mt-0.5 transition-colors duration-200 ${accentCls} group-hover:text-[#EA4335]`}
                    />
                    <span className={`transition-colors duration-200 ${hoverTextCls}`}>
                      Krabey Coastal Road, Kep Bay, Cambodia
                    </span>
                  </span>
                </button>

                {/* Phone */}
                <button
                  type="button"
                  onClick={() => showToast?.('Front Desk Phone: +855 36 882 900')}
                  className="group w-fit max-w-full text-left cursor-pointer focus:outline-none"
                >
                  <span className="flex items-center gap-2.5 transition-transform duration-200 ease-out group-hover:-translate-x-1.5">
                    <Phone
                      className={`w-4 h-4 shrink-0 transition-colors duration-200 ${accentCls} ${
                        isDark ? 'group-hover:text-emerald-400' : 'group-hover:text-emerald-600'
                      }`}
                    />
                    <span className={`font-mono-code text-xs transition-colors duration-200 ${hoverTextCls}`}>
                      +855 36 882 900
                    </span>
                  </span>
                </button>

                {/* Email */}
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="group w-fit max-w-full text-left cursor-pointer focus:outline-none"
                >
                  <span className="flex items-start gap-2.5 transition-transform duration-200 ease-out group-hover:-translate-x-1.5">
                    <Mail
                      className={`w-4 h-4 shrink-0 mt-0.5 transition-colors duration-200 ${accentCls} ${
                        isDark ? 'group-hover:text-sky-400' : 'group-hover:text-sky-600'
                      }`}
                    />
                    <span className={`break-all sm:break-normal transition-colors duration-200 ${hoverTextCls}`}>
                      concierge@seabreezeresort.com
                    </span>
                  </span>
                </button>

                {/* Hours */}
                <button
                  type="button"
                  onClick={() => showToast?.('Express Check-In 14:00 · Check-Out 12:00 Noon')}
                  className="group w-fit max-w-full text-left cursor-pointer focus:outline-none"
                >
                  <span className="flex items-start gap-2.5 transition-transform duration-200 ease-out group-hover:-translate-x-1.5">
                    <Clock
                      className={`w-4 h-4 shrink-0 mt-0.5 transition-colors duration-200 ${accentCls} ${
                        isDark ? 'group-hover:text-amber-400' : 'group-hover:text-amber-600'
                      }`}
                    />
                    <span className={`transition-colors duration-200 ${hoverTextCls}`}>
                      {f.hours}
                    </span>
                  </span>
                </button>
              </div>
            </div>

            {/* --- 3D. Reservations & Discreet Staff Access --- */}
            <div className="space-y-4">
              <div className={`${headingCls} ${accentCls}`}>
                {isKm ? 'ការកក់ និងការគ្រប់គ្រង' : f.managementAccess}
              </div>

              <button
                type="button"
                onClick={() => navigate('suites')}
                className={`group w-full sm:w-auto lg:w-full h-11 px-5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors shadow-sm ${primaryBtnCls}`}
              >
                <span>{t.nav?.bookNow || 'Book Now'}</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <p className="text-xs leading-relaxed opacity-75">
                {f.managementDesc}
              </p>

              <button
                type="button"
                onClick={onOpenStaffPortal}
                className={`inline-flex items-start sm:items-center gap-1.5 text-left text-xs font-semibold cursor-pointer transition-colors ${accentCls} hover:underline underline-offset-4`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 sm:mt-0" />
                <span>{f.staffPortal}</span>
              </button>
            </div>
          </div>

          {/* --- 3E. Minimal Bottom Legal Bar (Clears floating Back-to-Top + Concierge controls) --- */}
          <div
            className={`mt-10 sm:mt-12 pt-6 pb-24 sm:pb-20 lg:pb-1 lg:pr-44 border-t ${dividerCls} flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-80`}
          >
            <div className="text-center sm:text-left">{f.rights}</div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={() =>
                  showToast?.('Privacy Policy: Your guest data is encrypted and never shared.')
                }
                className={`cursor-pointer transition-colors ${legalHoverCls}`}
              >
                {f.privacy}
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast?.(
                    'Terms of Stay: Check-in 14:00, Check-out 12:00, flexible pre-arrival cancellation.'
                  )
                }
                className={`cursor-pointer transition-colors ${legalHoverCls}`}
              >
                {f.terms}
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast?.('Cookie Preferences: Essential hospitality session cookies active.')
                }
                className={`cursor-pointer transition-colors ${legalHoverCls}`}
              >
                {f.cookies}
              </button>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </footer>
  );
}