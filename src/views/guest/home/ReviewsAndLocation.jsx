"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Star,
} from "lucide-react";
import { GUEST_REVIEWS } from "../../../data/reviews";
import { RevealOnScroll } from "../../../components/common/UIPrimitives";

/**
 * Paginated Verified Guest Impressions alongside the Kep Coastal Location card.
 */
export function ReviewsAndLocation({ isDark, onOpenReviewsModal, navigate }) {
  const [reviewPage, setReviewPage] = useState(0);

  const totalReviewPages = Math.ceil(GUEST_REVIEWS.length / 2);
  const visibleReviews = GUEST_REVIEWS.slice(
    reviewPage * 2,
    reviewPage * 2 + 2
  );

  return (
    <section
      id="home-reviews"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 scroll-mt-24"
    >
      {/* Verified Guest Reflections */}
      <RevealOnScroll delay={60} className="lg:col-span-7">
        <div
          className={`h-full p-5 sm:p-7 rounded-3xl border flex flex-col justify-between gap-5 ${
            isDark
              ? "bg-[#111c21] border-white/[0.08]"
              : "bg-white border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)]"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C89B4B]">
                Verified Guest Reflections
              </span>
              <h3 className="font-luxury text-2xl sm:text-3xl font-normal mt-0.5">
                Guest Impressions
              </h3>
            </div>
            <div
              className={`inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full border text-xs font-semibold ${
                isDark
                  ? "bg-[#0b1215] border-white/10 text-slate-200"
                  : "bg-[#FAF8F5] border-[#E5DFD5] text-[#102A34]"
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-[#C89B4B] text-[#C89B4B]" />
              <span className="font-mono-code font-bold">4.96</span>
              <span className="opacity-40">·</span>
              <span className="opacity-80">128 Reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visibleReviews.map((rev) => (
              <div
                key={rev.id}
                className={`relative overflow-hidden p-4 sm:p-5 rounded-2xl border border-l-2 border-l-[#C89B4B] flex flex-col justify-between gap-4 ${
                  isDark
                    ? "bg-[#0b1215] border-white/[0.06]"
                    : "bg-[#FAF8F5] border-[#EAE4DA]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="font-luxury text-7xl leading-none text-[#c9a96e]/20 select-none pointer-events-none absolute -top-1 right-3"
                >
                  “
                </span>
                <div className="relative z-10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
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
                  <p className="text-[13.5px] leading-relaxed opacity-90">
                    “{rev.quote}”
                  </p>
                </div>
                <div className="relative z-10 flex items-center gap-3 pt-3 border-t border-slate-500/10">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono-code shrink-0 ${
                      isDark
                        ? "bg-[#C89B4B]/20 text-[#E5C17B] border border-[#C89B4B]/30"
                        : "bg-[#102A34] text-[#F1D399]"
                    }`}
                  >
                    {rev.initials}
                  </div>
                  <div className="text-xs min-w-0">
                    <div className="font-bold truncate">{rev.author}</div>
                    <div className="opacity-65 truncate">
                      {rev.country} · {rev.suite}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-500/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setReviewPage(
                    (p) => (p - 1 + totalReviewPages) % totalReviewPages
                  )
                }
                aria-label="Previous reviews"
                className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                  isDark
                    ? "bg-[#0b1215] border-white/15 text-slate-200 hover:border-[#d4b475] hover:text-[#d4b475]"
                    : "bg-[#FAF8F5] border-stone-200 text-[#102A34] hover:border-[#c9a96e] hover:text-[#c9a96e]"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono-code font-semibold px-1.5 opacity-80">
                {reviewPage + 1} / {totalReviewPages}
              </span>
              <button
                type="button"
                onClick={() => setReviewPage((p) => (p + 1) % totalReviewPages)}
                aria-label="Next reviews"
                className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                  isDark
                    ? "bg-[#0b1215] border-white/15 text-slate-200 hover:border-[#d4b475] hover:text-[#d4b475]"
                    : "bg-[#FAF8F5] border-stone-200 text-[#102A34] hover:border-[#c9a96e] hover:text-[#c9a96e]"
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={onOpenReviewsModal}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#C89B4B] hover:text-[#b48636] transition-colors cursor-pointer"
            >
              <span>Read All 128 Reviews</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </RevealOnScroll>

      {/* Kep Coastal Location Card */}
      <RevealOnScroll delay={160} className="lg:col-span-5">
        <div
          className={`h-full p-5 sm:p-7 rounded-3xl border flex flex-col justify-between gap-5 ${
            isDark
              ? "bg-[#111c21] border-white/[0.08]"
              : "bg-white border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)]"
          }`}
        >
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C89B4B]">
                Coastal Location
              </span>
              <h3 className="font-luxury text-2xl sm:text-3xl font-normal mt-0.5">
                Krabey Coastal Road, Kep
              </h3>
              <p
                className={`text-sm mt-1.5 leading-relaxed ${
                  isDark ? "text-slate-300" : "text-[#4A5560]"
                }`}
              >
                Set along a secluded 140-meter limestone headland overlooking
                Koh Tonsay and the calm waters of Kep Bay.
              </p>
            </div>
            <div
              className={`divide-y rounded-2xl border px-3.5 sm:px-4 ${
                isDark
                  ? "bg-[#0b1215]/70 border-white/[0.06] divide-white/[0.06]"
                  : "bg-[#FAF8F5] border-[#EAE4DA] divide-[#EAE4DA]"
              }`}
            >
              {[
                {
                  icon: Compass,
                  time: "10 min",
                  label: "Kep Crab Market & Sailing Club",
                },
                {
                  icon: Clock,
                  time: "35 min",
                  label: "Kampot Rail Station",
                },
                {
                  icon: Car,
                  time: "Daily",
                  label:
                    "Private SUV Airport Transfer (Phnom Penh / Sihanoukville)",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="py-3 flex items-center gap-3 text-xs"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono-code font-bold text-[#C89B4B] w-12 sm:w-14 shrink-0">
                      {item.time}
                    </span>
                    <span
                      className={isDark ? "text-slate-200" : "text-[#2C363F]"}
                    >
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className={`mt-auto p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isDark
                ? "bg-[#0b1215] border-white/10"
                : "bg-[#FAF8F5] border-[#E5DFD5]"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="text-xs min-w-0">
                <div className="font-bold font-mono-code truncate">
                  10.4833° N, 104.3167° E
                </div>
                <div className="opacity-70">Direct Beachfront Access</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("contact")}
              className="w-full sm:w-auto h-9 px-4 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer transition-colors shrink-0"
            >
              Directions
            </button>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}