"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  MapPin,
  Navigation,
  Star,
} from "lucide-react";
import { resortApi } from "../../../lib/api";

// Build 2-letter initials safely when an API review omits `initials`
function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// Sort newest reviews first so newly submitted comments appear on page 1 of Home
function sortNewestFirst(list = []) {
  return [...list].sort((a, b) => {
    const aId = Number(a?.id);
    const bId = Number(b?.id);
    if (!Number.isNaN(aId) && !Number.isNaN(bId) && aId !== bId) {
      return bId - aId;
    }
    return String(b?.created_at || "").localeCompare(
      String(a?.created_at || ""),
    );
  });
}

export function ReviewsAndLocation({
  isDark,
  reviews: externalReviews = [],
  reviewsVersion = 0,
  onOpenReviewsModal,
  navigate,
}) {
  const [reviews, setReviews] = useState(externalReviews);
  const [slideIndex, setSlideIndex] = useState(0);

  // Sync from API if parent hasn't passed reviews yet or on external update events
  const refreshReviews = useCallback(async () => {
    try {
      const data = await resortApi.getReviews();
      if (Array.isArray(data)) {
        setReviews(data);
      }
    } catch (err) {
      console.error("Failed to refresh ReviewsAndLocation:", err);
    }
  }, []);

  // Mirror external reviews from GuestHome immediately
  useEffect(() => {
    if (Array.isArray(externalReviews)) {
      setReviews(externalReviews);
    }
  }, [externalReviews]);

  // Initial fetch + listen for sbr-reviews-updated dispatched by ReviewsModal
  useEffect(() => {
    if (!externalReviews || externalReviews.length === 0) {
      refreshReviews();
    }
    const onUpdated = () => refreshReviews();
    window.addEventListener("sbr-reviews-updated", onUpdated);
    return () => window.removeEventListener("sbr-reviews-updated", onUpdated);
  }, [externalReviews, refreshReviews]);

  // Reset to page 1 whenever reviews are created/updated/deleted
  useEffect(() => {
    setSlideIndex(0);
  }, [reviewsVersion]);

  const orderedReviews = useMemo(() => sortNewestFirst(reviews), [reviews]);

  const totalCount = orderedReviews.length;
  const averageRating = totalCount
    ? (
        orderedReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
        totalCount
      ).toFixed(2)
    : "5.00";

  // Pair reviews into 2-card carousel pages
  const pages = useMemo(() => {
    if (orderedReviews.length === 0) return [];
    const chunks = [];
    for (let i = 0; i < orderedReviews.length; i += 2) {
      chunks.push(orderedReviews.slice(i, i + 2));
    }
    return chunks;
  }, [orderedReviews]);

  // Keep slideIndex valid after deletions
  useEffect(() => {
    if (pages.length > 0 && slideIndex >= pages.length) {
      setSlideIndex(0);
    }
  }, [pages.length, slideIndex]);

  const currentPair = pages[slideIndex] || [];

  return (
    <section id="home-reviews" className="space-y-10">
      {/* Guest Impressions Carousel */}
      <div
        className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${
          isDark ? "bg-[#111c21] border-white/10" : "bg-white border-[#E5DFD5]"
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C89B4B]">
              Verified Guest Reflections
            </span>
            <h2 className="font-luxury text-3xl sm:text-4xl font-semibold mt-1">
              Guest Impressions
            </h2>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold">
            <Star className="w-4 h-4 fill-[#C89B4B] text-[#C89B4B]" />
            <span className="font-mono-code text-[#C89B4B]">
              {averageRating}
            </span>
            <span className="opacity-60">·</span>
            <span>{totalCount} Reviews</span>
          </div>
        </div>

        {/* Active 2-card slide */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {currentPair.map((rev, idx) => (
            <article
              key={rev.id ?? `${slideIndex}-${idx}`}
              className={`p-5 sm:p-6 rounded-2xl border flex flex-col justify-between gap-4 ${
                isDark
                  ? "bg-[#0b1215] border-white/10"
                  : "bg-[#FAF8F5] border-[#E5DFD5]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-0.5 text-[#C89B4B]">
                    {Array.from({ length: Number(rev.rating) || 5 }).map(
                      (_, sIdx) => (
                        <Star
                          key={sIdx}
                          className="w-3.5 h-3.5 fill-[#C89B4B]"
                        />
                      ),
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-500">
                    <CheckCircle2 className="w-3 h-3" /> Verified Stay
                  </span>
                </div>
                <p className="text-sm leading-relaxed opacity-90">
                  “{rev.quote}”
                </p>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-500/15">
                {rev.avatar ? (
                  <img
                    src={rev.avatar}
                    alt={rev.author}
                    className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#C89B4B]/40"
                  />
                ) : (
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono-code shrink-0 ${
                      isDark
                        ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                        : "bg-[#102A34] text-[#F1D399]"
                    }`}
                  >
                    {rev.initials || getInitials(rev.author)}
                  </div>
                )}
                <div className="text-xs min-w-0">
                  <div className="font-bold truncate">{rev.author}</div>
                  <div className="opacity-70 truncate">
                    {rev.country} · {rev.suite}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Carousel controls & Read All modal trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pages.length <= 1}
              onClick={() =>
                setSlideIndex(
                  (prev) => (prev - 1 + pages.length) % pages.length,
                )
              }
              aria-label="Previous reviews"
              className="w-9 h-9 rounded-full border border-[#C89B4B]/40 flex items-center justify-center hover:bg-[#C89B4B]/15 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono-code px-2">
              {pages.length ? `${slideIndex + 1} / ${pages.length}` : "0 / 0"}
            </span>
            <button
              type="button"
              disabled={pages.length <= 1}
              onClick={() => setSlideIndex((prev) => (prev + 1) % pages.length)}
              aria-label="Next reviews"
              className="w-9 h-9 rounded-full border border-[#C89B4B]/40 flex items-center justify-center hover:bg-[#C89B4B]/15 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenReviewsModal}
            className="text-xs font-bold text-[#C89B4B] hover:underline cursor-pointer"
          >
            Read All {totalCount} Reviews →
          </button>
        </div>
      </div>

      {/* Coastal Location & Map */}
      <div
        id="home-location"
        className={`rounded-3xl border overflow-hidden grid grid-cols-1 lg:grid-cols-12 ${
          isDark ? "bg-[#111c21] border-white/10" : "bg-white border-[#E5DFD5]"
        }`}
      >
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C89B4B]">
              <MapPin className="w-4 h-4" />
              <span>Coastal Location</span>
            </div>
            <h3 className="font-luxury text-2xl sm:text-3xl font-semibold">
              Krabey Coastal Road, Kep
            </h3>
            <p className="text-sm opacity-75 leading-relaxed">
              Direct beachfront access along Kep Bay, minutes from the Kep Crab
              Market and private boat piers to Koh Tonsay.
            </p>
          </div>

          {typeof navigate === "function" && (
            <div>
              <button
                type="button"
                onClick={() => navigate("contact")}
                className="h-10 px-4 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Directions</span>
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 min-h-[260px] lg:min-h-[320px]">
          <iframe
            title="Sea Breeze Resort Kep Bay Map"
            src="https://www.openstreetmap.org/export/embed.html?bbox=104.295%2C10.465%2C104.355%2C10.505&layer=mapnik&marker=10.482%2C104.325"
            className="w-full h-full border-0"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
