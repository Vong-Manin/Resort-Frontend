"use client";

/**
 * src/components/cards/ShowcaseCards.jsx
 * --------------------------------------------------------------------------
 * Reusable room and experience card variants for Sea Breeze Resort:
 *   1. SuiteCard                       - Listing-page card (Compare + Wishlist
 *                                        ShoppingBag + Details + Reserve) with
 *                                        real MySQL status badges & blocking.
 *   2. ExperienceCard                  - Legacy listing card for services.
 *   3. EditorialSuiteShowcaseCard      - Home page hover-reveal suite card.
 *   4. EditorialExperienceShowcaseCard - Home page hover-reveal experience card.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React from "react";
import {
  ArrowRight,
  BedDouble,
  Maximize2,
  Scale,
  Star,
  Users,
} from "lucide-react";
import { TRANSLATIONS } from "../../data/translations";
import { formatMoney, resolveImg } from "../../utils/helpers";
import { LuxuryTierBadge, Tooltip } from "../common/UIPrimitives";
import { WishlistButton } from "../common/WishlistButton";

/**
 * Maps a room's MySQL status into a clean badge label, pill color,
 * and reserve-button availability flag.
 */
function getRoomStatusMeta(status) {
  const normalized = String(status || "Available").toLowerCase();

  if (normalized === "available") {
    return {
      isAvailable: true,
      badgeLabel: "Available",
      buttonLabel: null,
      badgeClass: "bg-emerald-600/90 text-white",
    };
  }

  if (normalized === "dirty") {
    return {
      isAvailable: false,
      badgeLabel: "Cleaning",
      buttonLabel: "Cleaning",
      badgeClass: "bg-amber-600/90 text-white",
    };
  }

  if (normalized === "maintenance") {
    return {
      isAvailable: false,
      badgeLabel: "Maintenance",
      buttonLabel: "Maintenance",
      badgeClass: "bg-slate-600/90 text-white",
    };
  }

  if (normalized === "occupied") {
    return {
      isAvailable: false,
      badgeLabel: "Occupied",
      buttonLabel: "Occupied",
      badgeClass: "bg-rose-600/90 text-white",
    };
  }

  if (normalized === "booked") {
    return {
      isAvailable: false,
      badgeLabel: "Booked",
      buttonLabel: "Booked",
      badgeClass: "bg-rose-600/90 text-white",
    };
  }

  return {
    isAvailable: false,
    badgeLabel: status || "Unavailable",
    buttonLabel: "Unavailable",
    badgeClass: "bg-slate-600/90 text-white",
  };
}

/* ==========================================================================
 * SECTION 2: SUITE CARD (Suites Listing Page)
 * ========================================================================== */
export function SuiteCard({
  room,
  t,
  isDark,
  currency,
  nights = 0,
  favs = [],
  compareIds = [],
  onToggleFav,
  onToggleCompare,
  onDetails,
  onReserve,
}) {
  // Check whether this room is already saved in Wishlist or selected for Compare
  const isFav = favs.includes(room.id) || favs.includes(room.code);
  const isCompared = compareIds.includes(room.id);

  const cardLabels = t?.cards || TRANSLATIONS.EN.cards;
  const statusMeta = getRoomStatusMeta(room.status);
  const isUnavailable = !statusMeta.isAvailable;
  const coverImage = resolveImg(room?.gallery?.[0]?.url);

  return (
    <div
      className={`group relative h-full flex flex-col rounded-3xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] hover:-translate-y-1 ${
        isDark
          ? "bg-[#111c21] border border-white/[0.08] hover:border-[#C89B4B]/60 hover:shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
          : "bg-white border border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)] hover:shadow-[0_14px_40px_rgb(15,23,42,0.09)] hover:border-[#c9a96e]/60"
      }`}
    >
      {/* Subtle diagonal light sweep across the card on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-none -translate-x-full opacity-0 group-hover:opacity-100 group-hover:transition-transform group-hover:duration-1000 group-hover:translate-x-full"
      />

      {/* Cover Image + Top Overlay Badges (Left) & Compare/Wishlist Buttons (Right) */}
      <div
        onClick={onDetails}
        className="relative aspect-[16/10] overflow-hidden cursor-pointer bg-stone-900/20"
      >
        {coverImage && (
          <img
            src={coverImage}
            alt={room.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,0.8,0.25,1)]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />

        {/* Overlay bar: tier & availability pills on left, Compare & Save on right */}
        <div className="absolute top-3 inset-x-3 z-20 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <LuxuryTierBadge tier={room.tier} label={room.badge} />
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${statusMeta.badgeClass}`}
            >
              {statusMeta.badgeLabel}
            </span>
          </div>

          <div className="flex gap-1.5 shrink-0">
            {/* Compare Suite Toggle Button */}
            {onToggleCompare && (
              <Tooltip
                label={isCompared ? "Remove from Compare" : "Compare Suite"}
                position="bottom"
                align="right"
              >
                <button
                  type="button"
                  aria-label={
                    isCompared ? "Remove from Compare" : "Compare Suite"
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCompare(room.id);
                  }}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors ${
                    isCompared
                      ? "bg-[#C89B4B] text-[#091217]"
                      : "bg-black/45 hover:bg-black/65 text-white"
                  }`}
                >
                  <Scale className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </Tooltip>
            )}

            {/* Shared Wishlist Button (ShoppingBag) — saves/removes without redirecting to checkout */}
            <WishlistButton
              isSaved={isFav}
              onToggle={() => onToggleFav?.(room.id)}
              label={room.name}
              variant="overlay"
            />
          </div>
        </div>
      </div>

      {/* Card Body: Specs, Title, Description, Rate & Action Buttons */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Room specs (size, beds, capacity) + guest rating */}
        <div className="flex items-center justify-between gap-2 text-xs font-medium">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0 text-[#102A34] dark:text-slate-200">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Maximize2 className="w-3.5 h-3.5 text-[#C89B4B] shrink-0" />
              <span>{room.size} m²</span>
            </span>
            <span aria-hidden="true" className="opacity-30">
              ·
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <BedDouble className="w-3.5 h-3.5 text-[#C89B4B] shrink-0" />
              <span>
                {room.beds} Bed{room.beds > 1 ? "s" : ""}
              </span>
            </span>
            <span aria-hidden="true" className="opacity-30">
              ·
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Users className="w-3.5 h-3.5 text-[#C89B4B] shrink-0" />
              <span>Max {room.capacity}</span>
            </span>
          </div>

          <span className="inline-flex items-center gap-1 font-bold text-[#C89B4B] shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#C89B4B]" /> {room.rating}
          </span>
        </div>

        {/* Suite Title */}
        <h3
          onClick={onDetails}
          className="font-luxury text-lg sm:text-[19px] font-normal tracking-tight leading-snug mt-1.5 cursor-pointer hover:text-[#C89B4B] transition-colors"
        >
          {room.name}
        </h3>

        {/* Suite Description */}
        <p
          className={`text-xs sm:text-sm mt-1.5 mb-4 leading-relaxed ${
            isDark ? "text-slate-300" : "text-[#4A5560]"
          }`}
        >
          {room.description}
        </p>

        {/* Footer: Nightly Price (with optional multi-night total) + Details & Reserve Pills */}
        <div className="mt-auto pt-4 border-t border-stone-200/75 dark:border-white/10 space-y-3">
          <div>
            <div className="flex items-start gap-1.5">
              <span className="font-luxury text-2xl font-medium tracking-tight leading-none text-[#102A34] dark:text-white">
                {formatMoney(room.price, currency)}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C89B4B] pt-0.5">
                / NIGHT
              </span>
            </div>
            {nights > 0 && (
              <div className="text-[11px] font-mono-code font-semibold text-[#C89B4B] mt-1">
                {formatMoney(room.price * nights, currency)} total ({nights}N)
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Secondary: Open Suite Details page */}
            <button
              type="button"
              onClick={onDetails}
              className={`h-9 px-4 rounded-full border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                isDark
                  ? "bg-transparent border-white/15 text-slate-200 hover:border-white/35"
                  : "bg-white border-stone-200 text-[#102A34] hover:border-stone-300"
              }`}
            >
              {cardLabels.details}
            </button>

            {/* Primary: Start Booking Checkout flow (disabled if room is Dirty/Booked/Occupied/Maintenance) */}
            <button
              type="button"
              disabled={isUnavailable}
              onClick={() => !isUnavailable && onReserve?.()}
              className={`group/btn h-9 px-4 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                isUnavailable
                  ? "bg-stone-200 border-stone-200 text-stone-500 dark:bg-white/10 dark:border-white/10 dark:text-stone-400 cursor-not-allowed"
                  : isDark
                    ? "bg-transparent border-[#C89B4B]/60 text-white hover:bg-[#C89B4B] hover:text-[#091217] cursor-pointer"
                    : "bg-[#FAF8F5] border-[#C89B4B]/70 text-[#102A34] hover:bg-[#102A34] hover:border-[#102A34] hover:text-[#F1D399] cursor-pointer"
              }`}
            >
              <span>
                {isUnavailable ? statusMeta.buttonLabel : cardLabels.reserve}
              </span>
              {!isUnavailable && (
                <span
                  aria-hidden="true"
                  className="text-sm leading-none font-normal text-[#C89B4B] group-hover/btn:text-current transition-colors"
                >
                  +
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * SECTION 3: EXPERIENCE CARD (Compact Listing Card Variant)
 * ========================================================================== */
export function ExperienceCard({ srv, t, isDark, currency, onOpen }) {
  const cardLabels = t?.cards || TRANSLATIONS.EN.cards;
  const coverImage = resolveImg(srv?.image);
  const catStyle =
    srv.category === "Dining"
      ? "bg-amber-600/90 text-white"
      : srv.category === "Spa"
        ? "bg-teal-700/90 text-white"
        : "bg-indigo-700/90 text-white";

  return (
    <div
      className={`group relative h-full flex flex-col rounded-3xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] hover:-translate-y-1 ${
        isDark
          ? "bg-[#111c21] border border-white/[0.08] hover:border-[#C89B4B]/60 hover:shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
          : "bg-white border border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)] hover:shadow-[0_14px_40px_rgb(15,23,42,0.09)] hover:border-[#c9a96e]/60"
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-none -translate-x-full opacity-0 group-hover:opacity-100 group-hover:transition-transform group-hover:duration-1000 group-hover:translate-x-full"
      />

      <div
        onClick={onOpen}
        className="relative aspect-[16/10] overflow-hidden cursor-pointer bg-stone-900/20"
      >
        {coverImage && (
          <img
            src={coverImage}
            alt={srv.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,0.8,0.25,1)]"
          />
        )}
        <span
          className={`absolute top-3 left-3 z-20 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider backdrop-blur-md ${catStyle}`}
        >
          {srv.category}
        </span>
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <div className="text-xs opacity-65 font-medium">
          {srv.duration} · {cardLabels.availableDaily}
        </div>
        <h3 className="font-luxury text-lg sm:text-[19px] font-normal tracking-tight leading-snug mt-1">
          {srv.name}
        </h3>
        <p
          className={`text-xs sm:text-sm mt-1.5 mb-4 leading-relaxed ${
            isDark ? "text-slate-300" : "text-[#4A5560]"
          }`}
        >
          {srv.description}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-500/15 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-code text-base font-bold text-[#C89B4B]">
            {formatMoney(srv.price, currency)}
          </span>
          <button
            type="button"
            onClick={onOpen}
            className={`h-10 px-4 sm:px-5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
              isDark
                ? "border-white/15 hover:bg-[#C89B4B] hover:text-[#091217]"
                : "border-[#102A34] text-[#102A34] hover:bg-[#102A34] hover:text-white"
            }`}
          >
            {cardLabels.reserve} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * SECTION 4: EDITORIAL SUITE SHOWCASE CARD (Home Page Hover Slide-Up)
 * ========================================================================== */
export function EditorialSuiteShowcaseCard({
  room,
  t,
  currency,
  onClick,
  className = "",
}) {
  const cardLabels = t?.cards || TRANSLATIONS.EN.cards;
  const coverImage = resolveImg(room?.gallery?.[0]?.url);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`group relative h-[380px] sm:h-[420px] lg:h-[440px] rounded-2xl overflow-hidden cursor-pointer border border-stone-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111c21] shadow-[0_8px_28px_rgb(15,23,42,0.05)] hover:shadow-[0_24px_52px_rgb(15,23,42,0.14)] transition-shadow duration-700 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e] ${className}`}
    >
      {coverImage && (
        <img
          src={coverImage}
          alt={room.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover will-change-transform transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] lg:group-hover:scale-[1.04] lg:group-hover:-translate-y-4"
        />
      )}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/30 to-transparent pointer-events-none" />
      <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20">
        <LuxuryTierBadge tier={room.tier} label={room.badge} />
      </div>

      {/* Info panel: always visible on mobile; slides up smoothly on desktop hover */}
      <div className="absolute inset-x-0 bottom-0 z-20 bg-white/95 dark:bg-[#111c21]/95 backdrop-blur-md px-4 py-3.5 sm:px-6 sm:py-5 border-t border-stone-200/60 dark:border-white/10 will-change-transform translate-y-0 lg:translate-y-full lg:group-hover:translate-y-0 lg:group-focus-within:translate-y-0 transition-transform duration-[850ms] ease-[cubic-bezier(0.25,0.8,0.25,1)]">
        <div className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 transition-opacity duration-700 delay-75 ease-out">
          <div className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#9a7836] dark:text-[#E5C17B] truncate">
            {room.size} m² · {room.view}
          </div>
          <h3 className="font-luxury text-xl sm:text-[24px] font-normal leading-snug mt-0.5 sm:mt-1 text-[#182026] dark:text-white truncate">
            {room.name}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1 sm:mt-1.5 line-clamp-2">
            {room.description}
          </p>
          <div className="mt-3 sm:mt-4 pt-3 border-t border-stone-200/70 dark:border-white/10 flex items-center justify-between gap-2">
            <div className="text-sm font-mono-code font-semibold text-[#182026] dark:text-white whitespace-nowrap">
              <span className="text-[#9a7836] dark:text-[#F1D399] font-bold">
                {formatMoney(room.price, currency)}
              </span>{" "}
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                {cardLabels.perNight}
              </span>
            </div>
            <span className="group/btn inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#F4EFE6] text-[#102A34] hover:bg-[#102A34] hover:text-white dark:bg-[#C89B4B]/20 dark:text-[#F1D399] dark:hover:bg-[#C89B4B] dark:hover:text-[#091217] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-300">
              Explore{" "}
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * SECTION 5: EDITORIAL EXPERIENCE SHOWCASE CARD (Home Page Hover Slide-Up)
 * ========================================================================== */
export function EditorialExperienceShowcaseCard({
  srv,
  t,
  currency,
  onClick,
  className = "",
}) {
  const cardLabels = t?.cards || TRANSLATIONS.EN.cards;
  const coverImage = resolveImg(srv?.image);
  const badgeTone =
    srv.category === "Dining"
      ? "bg-amber-600/90 text-white border-amber-300/30"
      : srv.category === "Spa"
        ? "bg-teal-700/90 text-white border-teal-300/30"
        : "bg-indigo-700/90 text-white border-indigo-300/30";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`group relative h-[360px] sm:h-[400px] lg:h-[420px] rounded-2xl overflow-hidden cursor-pointer border border-stone-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111c21] shadow-[0_8px_28px_rgb(15,23,42,0.05)] hover:shadow-[0_24px_52px_rgb(15,23,42,0.14)] transition-shadow duration-700 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e] ${className}`}
    >
      {coverImage && (
        <img
          src={coverImage}
          alt={srv.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover will-change-transform transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] lg:group-hover:scale-[1.04] lg:group-hover:-translate-y-4"
        />
      )}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/30 to-transparent pointer-events-none" />
      <span
        className={`absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider backdrop-blur-md shadow-sm ${badgeTone}`}
      >
        {srv.category}
      </span>

      {/* Info panel: always visible on mobile; slides up smoothly on desktop hover */}
      <div className="absolute inset-x-0 bottom-0 z-20 bg-white/95 dark:bg-[#111c21]/95 backdrop-blur-md px-4 py-3.5 sm:px-6 sm:py-5 border-t border-stone-200/60 dark:border-white/10 will-change-transform translate-y-0 lg:translate-y-full lg:group-hover:translate-y-0 lg:group-focus-within:translate-y-0 transition-transform duration-[850ms] ease-[cubic-bezier(0.25,0.8,0.25,1)]">
        <div className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 transition-opacity duration-700 delay-75 ease-out">
          <div className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#9a7836] dark:text-[#E5C17B] truncate">
            {srv.category} · {srv.duration}
          </div>
          <h3 className="font-luxury text-xl sm:text-[24px] font-normal leading-snug mt-0.5 sm:mt-1 text-[#182026] dark:text-white truncate">
            {srv.name}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1 sm:mt-1.5 line-clamp-2">
            {srv.description}
          </p>
          <div className="mt-3 sm:mt-4 pt-3 border-t border-stone-200/70 dark:border-white/10 flex items-center justify-between gap-2">
            <div className="text-sm font-mono-code font-semibold text-[#182026] dark:text-white whitespace-nowrap">
              <span className="text-[#9a7836] dark:text-[#F1D399] font-bold">
                {formatMoney(srv.price, currency)}
              </span>{" "}
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                {cardLabels.perExp || "/ exp"}
              </span>
            </div>
            <span className="group/btn inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#F4EFE6] text-[#102A34] hover:bg-[#102A34] hover:text-white dark:bg-[#C89B4B]/20 dark:text-[#F1D399] dark:hover:bg-[#C89B4B] dark:hover:text-[#091217] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-300">
              Explore{" "}
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}