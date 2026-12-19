'use client';

/**
 * Contact & Concierge page for Sea Breeze Resort.
 * - Editorial hero banner
 * - Split 2-column layout: Kep Bay Desk & quick contact actions (left) + Inquiry form with confirmation state (right)
 * - Clean hover feedback, copyable phone/email, and responsive spacing
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { HERO_SLIDES } from '../../data/media';

const CONTACT_DETAILS = [
  {
    id: 'address',
    label: 'Address',
    value: 'Krabey Coastal Road, Kep, Cambodia',
    icon: MapPin,
    copyValue: 'Krabey Coastal Road, Kep, Cambodia',
  },
  {
    id: 'phone',
    label: 'Reservations & Desk',
    value: '+855 36 882 900',
    icon: Phone,
    copyValue: '+85536882900',
  },
  {
    id: 'email',
    label: 'Concierge Email',
    value: 'concierge@seabreezeresort.com',
    icon: Mail,
    copyValue: 'concierge@seabreezeresort.com',
  },
  {
    id: 'hours',
    label: 'Front Desk Hours',
    value: 'Front Desk Open 24/7',
    icon: Clock,
  },
];

export function GuestContact({
  t,
  isDark,
}) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [copiedId, setCopiedId] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const heroImg = HERO_SLIDES[4]?.url || HERO_SLIDES[0]?.url;

  const handleCopy = async (item) => {
    if (!item.copyValue) return;
    try {
      await navigator.clipboard?.writeText(item.copyValue);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
  };

  const inputCls = `w-full h-11 px-4 rounded-xl border text-sm outline-none transition-colors ${
    isDark
      ? 'bg-[#0b1215] border-white/15 text-slate-100 placeholder:text-slate-500 focus:border-[#C89B4B]'
      : 'bg-[#FAF8F5] border-stone-300/80 text-[#182026] placeholder:text-slate-400 focus:border-[#102A34] focus:bg-white'
  }`;

  return (
    <div className="pb-16 sm:pb-24 space-y-12 sm:space-y-14">
      {/* Page Hero Banner */}
      <section className="relative h-[280px] sm:h-[340px] lg:h-[380px] flex items-end overflow-hidden">
        <img
          src={heroImg}
          alt="Contact Sea Breeze Resort"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#091217]/90 via-[#091217]/45 to-[#091217]/25 pointer-events-none" />
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-12 text-white space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5C17B]">
            DIRECT CONCIERGE
          </div>
          <h1 className="font-luxury text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight">
            {t?.nav?.contact ? `Contact ${t.nav.contact}` : 'Contact Sea Breeze Resort'}
          </h1>
          <p className="text-xs sm:text-base text-slate-200 max-w-2xl">
            Reach our reservations desk or private chauffeur team anytime.
          </p>
        </div>
      </section>

      {/* Main Split Grid */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Kep Bay Desk */}
          <div
            className={`lg:col-span-5 rounded-3xl border p-6 sm:p-8 space-y-6 ${
              isDark
                ? 'bg-[#111c21] border-white/[0.09]'
                : 'bg-white border-stone-200/85 shadow-[0_12px_36px_rgba(15,23,42,0.05)]'
            }`}
          >
            <div className="space-y-1.5 pb-4 border-b border-stone-200/80 dark:border-white/10">
              <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                COASTAL DESK
              </div>
              <h2 className="font-luxury text-3xl font-normal tracking-tight">
                Kep Bay Desk
              </h2>
              <p className="text-xs sm:text-sm opacity-75">
                Check-In 14:00 · Check-Out 12:00 · Private SUV transfers on request.
              </p>
            </div>

            <div className="space-y-3">
              {CONTACT_DETAILS.map((item) => {
                const Icon = item.icon;
                const isCopied = copiedId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                      isDark
                        ? 'bg-[#0b1215] border-white/10'
                        : 'bg-[#FAF8F5] border-stone-200/80'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B]/15 dark:text-[#E5C17B] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-60">
                          {item.label}
                        </div>
                        <div className="text-sm font-semibold truncate">
                          {item.value}
                        </div>
                      </div>
                    </div>

                    {item.copyValue && (
                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        title={`Copy ${item.label}`}
                        className={`h-8 px-2.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                          isCopied
                            ? 'bg-[#102A34] text-[#F1D399] border-[#102A34] dark:bg-[#C89B4B] dark:text-[#091217]'
                            : isDark
                            ? 'border-white/15 text-slate-200 hover:border-[#C89B4B]'
                            : 'bg-white border-stone-300 text-[#182026] hover:border-[#102A34]'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <a
              href="https://maps.google.com/?q=Kep+Cambodia"
              target="_blank"
              rel="noreferrer"
              className={`w-full h-11 px-4 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                isDark
                  ? 'border-white/15 text-slate-100 hover:border-[#C89B4B]'
                  : 'border-stone-300 text-[#182026] hover:border-[#102A34] hover:bg-[#FAF8F5]'
              }`}
            >
              <span>View on Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Right: Send an Inquiry */}
          <div
            className={`lg:col-span-7 rounded-3xl border p-6 sm:p-8 lg:p-10 space-y-6 ${
              isDark
                ? 'bg-[#111c21] border-white/[0.09]'
                : 'bg-white border-stone-200/85 shadow-[0_12px_36px_rgba(15,23,42,0.05)]'
            }`}
          >
            <div className="space-y-1.5 pb-4 border-b border-stone-200/80 dark:border-white/10">
              <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9a6f1d] dark:text-[#E5C17B]">
                CONCIERGE RESPONSE WITHIN 2 HOURS
              </div>
              <h2 className="font-luxury text-3xl sm:text-4xl font-normal tracking-tight">
                Send an Inquiry
              </h2>
              <p className="text-xs sm:text-sm opacity-75">
                Custom villa requests, dietary notes, airport transfers, or celebration setups.
              </p>
            </div>

            {submitted ? (
              <div
                className={`rounded-2xl border p-7 text-center space-y-3 ${
                  isDark
                    ? 'bg-[#0b1215] border-[#C89B4B]/40'
                    : 'bg-[#FAF8F5] border-stone-200'
                }`}
              >
                <CheckCircle2 className="w-9 h-9 text-[#C89B4B] mx-auto" />
                <h3 className="font-luxury text-2xl font-normal">
                  Inquiry Received
                </h3>
                <p className="text-sm opacity-75 max-w-md mx-auto">
                  Thank you, <strong className="font-semibold">{form.name}</strong>. Our Kep Bay concierge team will reply to <strong className="font-semibold">{form.email}</strong> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', email: '', message: '' });
                  }}
                  className="h-10 px-5 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold opacity-80">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your Name"
                      className={inputCls}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold opacity-80">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="Email Address"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold opacity-80">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="How can we assist your upcoming stay?"
                    className={`w-full p-4 rounded-xl border text-sm outline-none resize-y min-h-[132px] transition-colors ${
                      isDark
                        ? 'bg-[#0b1215] border-white/15 text-slate-100 placeholder:text-slate-500 focus:border-[#C89B4B]'
                        : 'bg-[#FAF8F5] border-stone-300/80 text-[#182026] placeholder:text-slate-400 focus:border-[#102A34] focus:bg-white'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className="h-11 px-6 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
                >
                  <span>Send Message</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}