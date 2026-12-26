'use client';

import React, { useState } from 'react';
import { Check, Clock, Copy, MessageCircle, Send } from 'lucide-react';
import { CONTACT_ITEMS } from './contactData';
import { ContactReveal } from './ContactReveal';

/**
 * Kep Bay Desk card with one-click clipboard copy feedback,
 * WhatsApp & Telegram quick chat buttons, and Front Desk hours.
 */
export function ContactDeskCard({ isDark, onToast }) {
  const [copiedId, setCopiedId] = useState('');

  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_12px_36px_rgb(15,23,42,0.04)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  const handleCopy = async (id, text, label) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Ignore if clipboard API is unavailable or blocked
    }
    setCopiedId(id);
    onToast?.(`${label} copied to clipboard.`);
    setTimeout(() => setCopiedId((prev) => (prev === id ? '' : prev)), 2000);
  };

  return (
    <ContactReveal direction="left" className="lg:col-span-5 space-y-6">
      <div
        className={`p-5 sm:p-7 lg:p-8 rounded-3xl border space-y-5 sm:space-y-6 ${surfaceCard}`}
      >
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C89B4B]">
            Direct Hospitality Line
          </div>
          <h2 className="font-luxury text-2xl sm:text-3xl font-normal">Kep Bay Desk</h2>
          <p className={`text-sm leading-relaxed ${mutedText}`}>
            Available 24/7 via phone, email, or instant concierge chat.
          </p>
        </div>

        {/* Contact Details with Copy Buttons */}
        <div className="space-y-3">
          {CONTACT_ITEMS.map((item) => {
            const Icon = item.icon;
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className={`group p-3.5 sm:p-4 rounded-2xl border flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-all duration-300 hover:border-[#C89B4B]/55 ${
                  isDark
                    ? 'bg-[#0b1215] border-white/10'
                    : 'bg-[#FAF8F5] border-[#EAE3D7]'
                }`}
              >
                <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C89B4B]">
                      {item.label}
                    </div>
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      className="block text-sm font-semibold mt-0.5 break-words sm:truncate hover:text-[#C89B4B] transition-colors"
                    >
                      {item.value}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.value, item.label)}
                  className={`h-8 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                    isCopied
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                      : isDark
                        ? 'border-white/15 hover:bg-white/10'
                        : 'bg-white border-[#DCD5C9] hover:border-[#C89B4B]'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 opacity-70" /> Copy
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Instant Messaging Quick Buttons */}
        <div className="pt-2 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-65">
            Instant Messaging
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            <a
              href="https://wa.me/85536882900"
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
            <a
              href="https://t.me/seabreezeresort"
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
            >
              <Send className="w-3.5 h-3.5" /> Telegram
            </a>
          </div>
        </div>

        {/* Front Desk Hours Notice */}
        <div
          className={`p-4 rounded-2xl border flex items-start sm:items-center gap-3 text-xs ${
            isDark
              ? 'bg-white/[0.02] border-white/10 text-slate-300'
              : 'bg-[#F4EFE6]/70 border-[#E5DFD5] text-[#4A5560]'
          }`}
        >
          <Clock className="w-4 h-4 text-[#C89B4B] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong className={isDark ? 'text-white' : 'text-[#182026]'}>
              Front Desk Hours:
            </strong>{' '}
            Open 24 hours daily · Multilingual Khmer, English &amp; French hosts.
          </span>
        </div>
      </div>
    </ContactReveal>
  );
}
