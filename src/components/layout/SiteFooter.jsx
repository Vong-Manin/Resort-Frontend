'use client';

/**
 * Shared modern dark coastal footer for Sea Breeze Resort.
 * Preserves the original editorial layout, social tooltips, direct contact,
 * and Staff & Management Portal 2FA entry point.
 */

import React from 'react';
import { Clock, Mail, MapPin, Phone, Shield, ShieldCheck, Waves } from 'lucide-react';
import { TRANSLATIONS } from '../../data/translations';
import { KhmerPkaChanBackdrop, RevealOnScroll, Tooltip } from '../common/UIPrimitives';

export function SiteFooter({ t, navLinks, navigate, showToast, onOpenStaffPortal }) {
  const f = t.footer || TRANSLATIONS.EN.footer;

  return (
    <footer className="relative overflow-hidden bg-[#0B1920] text-slate-300 border-t border-[#c9a96e]/30 mt-auto">
      <KhmerPkaChanBackdrop tone="gold" />
      <RevealOnScroll className="relative z-10">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 pt-16 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand & Socials */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 rounded-xl bg-[#C89B4B] flex items-center justify-center shadow-md">
                  <Waves className="w-5 h-5 text-[#091217]" />
                </div>
                <div>
                  <span className="font-luxury text-2xl font-semibold block leading-none">
                    {t.brand} Resort
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.22em] text-[#c9a96e] uppercase">
                    {t.tagline}
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-400">{f.aboutText}</p>
              <div className="flex items-center gap-2.5 pt-1">
                <Tooltip label="Follow on Instagram" position="top" align="left">
                  <button
                    type="button"
                    onClick={() => showToast('Opening Sea Breeze Resort on Instagram...')}
                    aria-label="Follow on Instagram"
                    className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7] hover:border-transparent hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer"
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
                    onClick={() => showToast('Opening Sea Breeze Resort on Facebook...')}
                    aria-label="Follow on Facebook"
                    className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer"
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
                    className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-[#EA4335] hover:border-[#EA4335] hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4" />
                  </button>
                </Tooltip>
              </div>
            </div>

            {/* Explore links */}
            <div className="lg:col-span-2 space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#c9a96e]">
                {f.explore}
              </div>
              <div className="flex flex-col gap-2.5 text-sm">
                {navLinks.map((lk) => (
                  <button
                    key={lk.id}
                    type="button"
                    onClick={() => navigate(lk.id)}
                    className="inline-block text-left text-slate-300 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-[#d4b475] cursor-pointer w-fit"
                  >
                    {lk.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Direct Contact */}
            <div className="lg:col-span-3 space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#c9a96e]">
                {f.directContact}
              </div>
              <div className="space-y-3 text-sm text-slate-300">
                <div
                  onClick={() => navigate('contact')}
                  className="group flex items-start gap-3 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-white cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-slate-400 group-hover:text-rose-500 transition-colors duration-300 shrink-0 mt-0.5" />
                  <span>Krabey Coastal Road, Kep Bay, Cambodia</span>
                </div>
                <div
                  onClick={() => showToast('Front Desk Phone: +855 36 882 900')}
                  className="group flex items-start gap-3 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-white cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition-colors duration-300 shrink-0 mt-0.5" />
                  <span className="font-mono-code text-xs mt-0.5">+855 36 882 900</span>
                </div>
                <div
                  onClick={() => navigate('contact')}
                  className="group flex items-start gap-3 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-white cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-slate-400 group-hover:text-sky-400 transition-colors duration-300 shrink-0 mt-0.5" />
                  <span>concierge@seabreezeresort.com</span>
                </div>
                <div
                  onClick={() => showToast('Express Check-In 14:00 · Check-Out 12:00 Noon')}
                  className="group flex items-start gap-3 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-white cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-colors duration-300 shrink-0 mt-0.5" />
                  <span>{f.hours}</span>
                </div>
              </div>
            </div>

            {/* Staff & Management Portal */}
            <div className="lg:col-span-3">
              <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c9a96e]">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{f.managementAccess}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-400">{f.managementDesc}</p>
                <button
                  type="button"
                  onClick={onOpenStaffPortal}
                  className="w-full h-10 px-4 rounded-xl bg-white/[0.06] hover:bg-[#C89B4B] hover:text-[#091217] border border-white/15 hover:border-[#C89B4B] text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{f.staffPortal}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div>{f.rights}</div>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => showToast('Privacy Policy: Your guest data is encrypted and never shared.')}
                className="hover:text-[#c9a96e] transition-colors cursor-pointer"
              >
                {f.privacy}
              </button>
              <button
                type="button"
                onClick={() => showToast('Terms of Stay: Check-in 14:00, Check-out 12:00, flexible pre-arrival cancellation.')}
                className="hover:text-[#c9a96e] transition-colors cursor-pointer"
              >
                {f.terms}
              </button>
              <button
                type="button"
                onClick={() => showToast('Cookie Preferences: Essential hospitality session cookies active.')}
                className="hover:text-[#c9a96e] transition-colors cursor-pointer"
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
