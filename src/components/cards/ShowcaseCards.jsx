'use client';

/**
 * Room and experience card variants for Sea Breeze Resort:
 *   - SuiteCard / ExperienceCard: full booking cards used on listing pages
 *   - EditorialSuiteShowcaseCard / EditorialExperienceShowcaseCard:
 *     Home page editorial cards with visible tier/category badges,
 *     full-height photo by default, and smooth non-snapping hover reveal
 */

import React from 'react';
import { ArrowRight, Heart, Scale, Star } from 'lucide-react';
import { TRANSLATIONS } from '../../data/translations';
import { formatMoney } from '../../utils/helpers';
import { LuxuryTierBadge, Tooltip } from '../common/UIPrimitives';

/* ==========================================================================
 * 1. SUITE CARD (Listing Page — wishlist, compare, details & reserve)
 * ========================================================================== */
export function SuiteCard({
  room,
  t,
  isDark,
  currency,
  favs,
  compareIds = [],
  onToggleFav,
  onToggleCompare,
  onDetails,
  onReserve,
}) {
  const isFav = favs.includes(room.id);
  const isCompared = compareIds.includes(room.id);
  const cardLabels = t?.cards || TRANSLATIONS.EN.cards;

  return (
    <div
      className={`group relative h-full flex flex-col rounded-3xl overflow-hidden transition-all duration-300 hover:-translate-y-1 ${
        isDark
          ? 'bg-[#111c21] border border-white/[0.08] hover:border-[#C89B4B]/60 hover:shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
          : 'bg-white border border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)] hover:shadow-[0_14px_40px_rgb(15,23,42,0.09)] hover:border-[#c9a96e]/60'
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-none -translate-x-full opacity-0 group-hover:opacity-100 group-hover:transition-transform group-hover:duration-700 group-hover:translate-x-full"
      />

      <div onClick={onDetails} className="relative aspect-[16/10] overflow-hidden cursor-pointer">
        <img
          src={room.gallery[0].url}
          alt={room.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-3.5 left-3.5 z-20">
          <LuxuryTierBadge tier={room.tier} label={room.badge} />
        </div>
        <div className="absolute top-3.5 right-3.5 z-20 flex gap-1.5">
          {onToggleCompare && (
            <Tooltip label={isCompared ? 'Remove from Compare' : 'Compare Suite'} position="bottom" align="right">
              <button
                type="button"
                aria-label={isCompared ? 'Remove from Compare' : 'Compare Suite'}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCompare(room.id);
                }}
                className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors ${
                  isCompared ? 'bg-[#C89B4B] text-[#091217]' : 'bg-black/45 hover:bg-black/65 text-white'
                }`}
              >
                <Scale className="w-4 h-4" />
              </button>
            </Tooltip>
          )}
          <Tooltip label={isFav ? 'Saved' : 'Save to Wishlist'} position="bottom" align="right">
            <button
              type="button"
              aria-label={isFav ? 'Saved' : 'Save to Wishlist'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFav(room.id);
              }}
              className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs font-medium opacity-75">
          <span className="truncate">
            {room.size} m² · {room.beds} Bed{room.beds > 1 ? 's' : ''} · Max {room.capacity}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-[#C89B4B] shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#C89B4B]" /> {room.rating}
          </span>
        </div>

        <h3
          onClick={onDetails}
          className="font-luxury text-2xl font-semibold mt-1.5 line-clamp-1 cursor-pointer hover:text-[#C89B4B] transition-colors"
        >
          {room.name}
        </h3>

        <p className={`text-sm mt-1.5 line-clamp-2 min-h-[2.6rem] leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>
          {room.description}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-500/15 flex items-center justify-between gap-2">
          <div>
            <span className="font-mono-code text-lg font-bold">{formatMoney(room.price, currency)}</span>
            <span className="text-xs opacity-65"> {cardLabels.perNight}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDetails}
              className={`h-10 px-4 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                isDark ? 'border-white/15 hover:bg-white/10' : 'border-[#DCD5C9] hover:bg-[#F4F1EB]'
              }`}
            >
              {cardLabels.details}
            </button>
            <button
              type="button"
              onClick={onReserve}
              className="h-10 px-5 rounded-xl bg-[#102A34] hover:bg-[#19404F] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] text-white dark:text-[#091217] text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
            >
              {cardLabels.reserve}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * 2. EXPERIENCE CARD (Restaurant & Activities Listing Pages)
 * ========================================================================== */
export function ExperienceCard({ srv, t, isDark, currency, onOpen }) {
  const cardLabels = t?.cards || TRANSLATIONS.EN.cards;
  const catStyle =
    srv.category === 'Dining'
      ? 'bg-amber-600/90 text-white'
      : srv.category === 'Spa'
      ? 'bg-teal-700/90 text-white'
      : 'bg-indigo-700/90 text-white';

  return (
    <div
      className={`group relative h-full flex flex-col rounded-3xl overflow-hidden transition-all duration-300 hover:-translate-y-1 ${
        isDark
          ? 'bg-[#111c21] border border-white/[0.08] hover:border-[#C89B4B]/60 hover:shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
          : 'bg-white border border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)] hover:shadow-[0_14px_40px_rgb(15,23,42,0.09)] hover:border-[#c9a96e]/60'
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-none -translate-x-full opacity-0 group-hover:opacity-100 group-hover:transition-transform group-hover:duration-700 group-hover:translate-x-full"
      />

      <div onClick={onOpen} className="relative aspect-[16/10] overflow-hidden cursor-pointer">
        <img
          src={srv.image}
          alt={srv.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out"
        />
        <span className={`absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider backdrop-blur-md ${catStyle}`}>
          {srv.category}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="text-xs opacity-65 font-medium">
          {srv.duration} · {cardLabels.availableDaily}
        </div>
        <h3 className="font-luxury text-2xl font-semibold mt-1 line-clamp-1">{srv.name}</h3>
        <p className={`text-sm mt-1.5 line-clamp-3 min-h-[3.9rem] leading-relaxed ${isDark ? 'text-slate-300' : 'text-[#4A5560]'}`}>
          {srv.description}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-500/15 flex items-center justify-between gap-2">
          <span className="font-mono-code text-base font-bold text-[#C89B4B]">
            {formatMoney(srv.price, currency)}
          </span>
          <button
            type="button"
            onClick={onOpen}
            className={`h-10 px-5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
              isDark
                ? 'border-white/15 hover:bg-[#C89B4B] hover:text-[#091217]'
                : 'border-[#102A34] text-[#102A34] hover:bg-[#102A34] hover:text-white'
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
 * 3. EDITORIAL SUITE SHOWCASE CARD (Home Page — badge overlay + fluid hover)
 * ========================================================================== */
export function EditorialSuiteShowcaseCard({
  room,
  t,
  currency,
  onClick,
  featured = false,
  className = '',
}) {
  const cardLabels = t?.cards || TRANSLATIONS.EN.cards;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick?.()}
      className={`group relative h-[480px] rounded-3xl overflow-hidden cursor-pointer border border-stone-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111c21] shadow-[0_8px_28px_rgb(15,23,42,0.06)] hover:shadow-[0_22px_48px_rgb(15,23,42,0.16)] transition-shadow duration-500 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e] ${className}`}
    >
      {/* Full-bleed image: GPU scale only, zero height reflow */}
      <img
        src={room.gallery[0].url}
        alt={room.name}
        className="absolute inset-0 w-full h-full object-cover will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:-translate-y-6"
      />

      {/* Subtle top gradient for badge contrast */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/35 via-black/10 to-transparent pointer-events-none" />

      {/* Always-visible tier badge */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
        <LuxuryTierBadge tier={room.tier} label={room.badge} />
        {featured && (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/55 backdrop-blur-md text-white border border-white/20">
            Featured
          </span>
        )}
      </div>

      {/* Rating badge */}
      <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white text-[11px] font-mono-code font-bold">
        <Star className="w-3 h-3 fill-[#E5C17B] text-[#E5C17B]" />
        <span>{room.rating}</span>
      </div>

      {/* Smooth GPU slide-up panel: never clips price or Explore */}
      <div className="absolute inset-x-0 bottom-0 z-20 bg-white dark:bg-[#111c21] px-5 py-5 sm:px-6 sm:py-5 border-t border-stone-200/60 dark:border-white/10 will-change-transform translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9a7836] dark:text-[#E5C17B] truncate">
          {room.size} m² · {room.view}
        </div>
        <h3 className="font-luxury text-[22px] sm:text-2xl font-semibold leading-snug mt-1 text-[#182026] dark:text-white truncate">
          {room.name}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5 line-clamp-2">
          {room.description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-stone-200/70 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="text-sm font-mono-code font-semibold text-[#182026] dark:text-white whitespace-nowrap">
            <span className="text-[#9a7836] dark:text-[#F1D399] font-bold">
              {formatMoney(room.price, currency)}
            </span>{' '}
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
              {cardLabels.perNight}
            </span>
          </div>

          <span className="group/btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4EFE6] text-[#102A34] hover:bg-[#102A34] hover:text-white dark:bg-[#C89B4B]/20 dark:text-[#F1D399] dark:hover:bg-[#C89B4B] dark:hover:text-[#091217] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-300">
            Explore
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * 4. EDITORIAL EXPERIENCE SHOWCASE CARD (Home Page — category badge + hover)
 * ========================================================================== */
export function EditorialExperienceShowcaseCard({
  srv,
  t,
  currency,
  onClick,
  className = '',
}) {
  const cardLabels = t?.cards || TRANSLATIONS.EN.cards;
  const badgeTone =
    srv.category === 'Dining'
      ? 'bg-amber-600/90 text-white border-amber-300/30'
      : srv.category === 'Spa'
      ? 'bg-teal-700/90 text-white border-teal-300/30'
      : 'bg-indigo-700/90 text-white border-indigo-300/30';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick?.()}
      className={`group relative h-[470px] rounded-3xl overflow-hidden cursor-pointer border border-stone-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111c21] shadow-[0_8px_28px_rgb(15,23,42,0.06)] hover:shadow-[0_22px_48px_rgb(15,23,42,0.16)] transition-shadow duration-500 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e] ${className}`}
    >
      {/* Full-bleed image: GPU scale only, zero height reflow */}
      <img
        src={srv.image}
        alt={srv.name}
        className="absolute inset-0 w-full h-full object-cover will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:-translate-y-6"
      />

      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/35 via-black/10 to-transparent pointer-events-none" />

      <span className={`absolute top-4 left-4 z-20 px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider backdrop-blur-md shadow-md ${badgeTone}`}>
        {srv.category}
      </span>

      <span className="absolute top-4 right-4 z-20 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white text-[11px] font-mono-code font-semibold">
        {srv.duration}
      </span>

      {/* Smooth GPU slide-up panel: never clips price or Explore */}
      <div className="absolute inset-x-0 bottom-0 z-20 bg-white dark:bg-[#111c21] px-5 py-5 sm:px-6 sm:py-5 border-t border-stone-200/60 dark:border-white/10 will-change-transform translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9a7836] dark:text-[#E5C17B] truncate">
          {srv.category} · {srv.duration}
        </div>
        <h3 className="font-luxury text-[22px] sm:text-2xl font-semibold leading-snug mt-1 text-[#182026] dark:text-white truncate">
          {srv.name}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5 line-clamp-2">
          {srv.description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-stone-200/70 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="text-sm font-mono-code font-semibold text-[#182026] dark:text-white whitespace-nowrap">
            <span className="text-[#9a7836] dark:text-[#F1D399] font-bold">
              {formatMoney(srv.price, currency)}
            </span>{' '}
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
              {cardLabels.perExp || '/ exp'}
            </span>
          </div>

          <span className="group/btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4EFE6] text-[#102A34] hover:bg-[#102A34] hover:text-white dark:bg-[#C89B4B]/20 dark:text-[#F1D399] dark:hover:bg-[#C89B4B] dark:hover:text-[#091217] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors duration-300">
            Explore
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
