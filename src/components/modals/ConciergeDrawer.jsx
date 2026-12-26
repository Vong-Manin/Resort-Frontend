"use client";

import React from "react";
import { X } from "lucide-react";

const CONCIERGE_FAQS = [
  {
    q: "Check-In & Check-Out Times",
    a: "Express Check-In begins at 14:00 and Check-Out is at 12:00 noon.",
  },
  {
    q: "Airport & Kampot Transfers",
    a: "Private SUV transfers are available daily from Phnom Penh & Sihanoukville.",
  },
  {
    q: "Cancellation Policy",
    a: "Cancel upcoming reservations directly from My Stays before check-in.",
  },
];

export function ConciergeDrawer({
  isOpen,
  onClose,
  isDark,
  onMessageFrontDesk,
}) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-sm h-full p-5 sm:p-6 flex flex-col justify-between gap-4 border-l overflow-hidden ${
          isDark
            ? "bg-[#111c21] border-white/10 text-white"
            : "bg-white border-[#E5DFD5] text-[#182026]"
        }`}
      >
        <div className="flex-1 overflow-y-auto overscroll-contain space-y-4 pr-1">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase text-[#C89B4B]">
                24/7 Hospitality Desk
              </div>
              <h3 className="font-luxury text-2xl font-semibold">
                Resort Concierge
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close concierge drawer"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-500/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-2.5 text-xs">
            {CONCIERGE_FAQS.map((faq) => (
              <div
                key={faq.q}
                className={`p-3.5 rounded-2xl border ${
                  isDark
                    ? "bg-[#0b1215] border-white/10"
                    : "bg-[#FAF8F5] border-[#E5DFD5]"
                }`}
              >
                <div className="font-bold text-[#C89B4B]">{faq.q}</div>
                <p className="opacity-80 mt-1 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onClose();
            onMessageFrontDesk();
          }}
          className="shrink-0 w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer transition-colors"
        >
          Message Front Desk Directly →
        </button>
      </div>
    </div>
  );
}