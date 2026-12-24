"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Star, X } from "lucide-react";
import { GUEST_REVIEWS } from "../../../data/reviews";

/**
 * Full-screen modal displaying category rating bars and filterable guest reviews.
 */
export function ReviewsModal({ isOpen, onClose, isDark }) {
  const [reviewFilter, setReviewFilter] = useState("All");

  // Close modal on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredModalReviews =
    reviewFilter === "All"
      ? GUEST_REVIEWS
      : GUEST_REVIEWS.filter((r) => r.categories.includes(reviewFilter));

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-3xl w-full max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
          isDark
            ? "bg-[#111c21] border-white/15 text-slate-100"
            : "bg-white border-stone-200 text-[#182026]"
        }`}
      >
        {/* Modal Header */}
        <div
          className={`px-4 sm:px-6 py-4 sm:py-5 border-b flex items-start justify-between gap-4 shrink-0 ${
            isDark ? "border-white/10" : "border-stone-200/80"
          }`}
        >
          <div>
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C89B4B]">
              Verified Guest Feedback
            </span>
            <h3 className="font-luxury text-xl sm:text-3xl font-normal mt-0.5">
              Guest Impressions · Sea Breeze Resort
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reviews modal"
            className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
              isDark
                ? "hover:bg-white/10 text-slate-300"
                : "hover:bg-stone-100 text-slate-600"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Rating Summary Bars */}
        <div
          className={`px-4 sm:px-6 py-4 sm:py-5 border-b grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-center shrink-0 ${
            isDark
              ? "bg-[#0b1215]/70 border-white/10"
              : "bg-[#FAF8F5] border-stone-200/80"
          }`}
        >
          <div className="sm:col-span-4 text-center sm:text-left">
            <div className="inline-flex items-baseline gap-2">
              <span className="font-luxury text-4xl sm:text-5xl font-normal text-[#C89B4B] font-mono-code">
                4.96
              </span>
              <Star className="w-5 h-5 sm:w-6 sm:h-6 fill-[#C89B4B] text-[#C89B4B]" />
            </div>
            <div className="text-xs font-semibold opacity-75 mt-1">
              Based on 128 verified guest stays
            </div>
          </div>
          <div className="sm:col-span-8 grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-2.5">
            {[
              { label: "Hospitality", score: 4.98 },
              { label: "Architecture", score: 4.97 },
              { label: "Dining", score: 4.95 },
              { label: "Location", score: 4.96 },
            ].map((cat) => (
              <div key={cat.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold opacity-80">{cat.label}</span>
                  <span className="font-mono-code font-bold text-[#C89B4B]">
                    {cat.score.toFixed(2)}
                  </span>
                </div>
                <div
                  className={`h-1.5 rounded-full overflow-hidden ${
                    isDark ? "bg-white/10" : "bg-stone-200"
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#c9a96e] to-[#e5c17b]"
                    style={{ width: `${(cat.score / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          className={`px-4 sm:px-6 py-3 border-b flex flex-wrap gap-2 shrink-0 ${
            isDark ? "border-white/10" : "border-stone-200/80"
          }`}
        >
          {["All", "VIP Villas", "Signature Suites", "Dining & Spa"].map(
            (pill) => (
              <button
                key={pill}
                type="button"
                onClick={() => setReviewFilter(pill)}
                className={`h-8 px-3 sm:px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  reviewFilter === pill
                    ? "bg-[#C89B4B] text-[#091217] border-[#C89B4B]"
                    : isDark
                      ? "bg-[#0b1215] border-white/15 text-slate-300 hover:border-[#C89B4B]"
                      : "bg-white border-stone-200 text-[#182026] hover:border-[#C89B4B]"
                }`}
              >
                {pill}
              </button>
            )
          )}
        </div>

        {/* Scrollable Reviews List */}
        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-3.5 sm:space-y-4">
          {filteredModalReviews.map((rev) => (
            <div
              key={rev.id}
              className={`relative p-4 sm:p-5 rounded-2xl border space-y-3 ${
                isDark
                  ? "bg-[#0b1215] border-white/[0.08]"
                  : "bg-[#FAF8F5] border-stone-200/80"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono-code shrink-0 ${
                      isDark
                        ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                        : "bg-[#102A34] text-[#F1D399]"
                    }`}
                  >
                    {rev.initials}
                  </div>
                  <div className="text-xs min-w-0">
                    <div className="font-bold text-sm truncate">
                      {rev.author}{" "}
                      <span className="font-normal opacity-65">
                        · {rev.country}
                      </span>
                    </div>
                    <div className="opacity-70 truncate">
                      {rev.suite} · {rev.date}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5 text-[#C89B4B]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-[#C89B4B]"
                      />
                    ))}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      isDark
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-emerald-50 text-emerald-800 border border-emerald-200/70"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" /> Verified Stay
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed opacity-90">
                “{rev.quote}”
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}