'use client';

/**
 * ActivityCard.jsx
 * --------------------------------------------------------------------------
 * Individual wellness, excursion, or charter card styled to match RestaurantCard.
 * - Wrapped in RestaurantReveal for staggered scroll-reveal animation
 * - Category pill badge matches RestaurantCard DINING badge (gold bg, dark text)
 * - Minimalist stock status pill badge on the bottom-left of the image:
 *     * stock >= 10 -> Green dot (Emerald)
 *     * stock 1-9   -> Warning dot (Amber)
 *     * stock === 0 -> Red dot (Rose)
 * - Refined title sizing (text-lg sm:text-[19px]) to reduce awkward wrapping
 * - Displays full description text (no line-clamp truncation)
 * - Footer (Single-row aligned):
 *     * Left:  luxury serif price + small gold uppercase unit label
 *     * Right: gold-outline "Reserve +" pill + circular ShoppingBag button
 *              for quick Add-to-Bag (Concept 3), both wrapped in hover Tooltips
 * --------------------------------------------------------------------------
 */

import React from 'react';
import { Clock, ShoppingBag } from 'lucide-react';
import { formatMoney, resolveImg } from '../../../utils/helpers';
import { getAvailabilityInfo } from '../../../lib/api';
import { Tooltip } from '../../../components/common/UIPrimitives';
import { classifyActivity } from './activitiesConfig';
import { RestaurantReveal } from '../restaurant/RestaurantReveal';

export function ActivityCard({
  item,
  index = 0,
  isDark,
  currency,
  onOpenService,
  onAddToCart, // Optional callback for quick Add-to-Bag action
}) {
  const imgSrc = resolveImg(item.image);
  const availability = getAvailabilityInfo(item);
  const hasDuration = Boolean(item.duration && item.duration.trim().length > 0);
  const categoryKey = classifyActivity(item);

  // Inventory threshold logic for the image status pill
  const stock = Math.max(0, Number(item.stock_quantity ?? 0));
  const unitRaw = String(item.unit_type || '').toLowerCase();
  const isCharter =
    unitRaw === 'charter' ||
    unitRaw === 'vehicle' ||
    unitRaw === 'boat' ||
    categoryKey === 'transfers';

  // Subtle uppercase unit label next to the price
  const unitLabel =
    unitRaw && unitRaw !== 'slot'
      ? unitRaw.toUpperCase()
      : categoryKey === 'transfers'
        ? 'TRIP'
        : categoryKey === 'excursions'
          ? 'TOUR'
          : 'SESSION';

  // Stock badge color & compact label (>=10 green, 1-9 amber, 0 red)
  const stockBadge =
    stock === 0
      ? {
          dot: 'bg-rose-500',
          text: 'Fully booked',
          pill: 'bg-black/65 text-rose-200 border-rose-400/30',
        }
      : stock < 10
        ? {
            dot: 'bg-amber-400',
            text:
              item.capacity_per_unit && isCharter
                ? `${stock} left · max ${item.capacity_per_unit}`
                : `${stock} left`,
            pill: 'bg-black/65 text-amber-100 border-amber-400/30',
          }
        : {
            dot: 'bg-emerald-400',
            text: `${stock} left`,
            pill: 'bg-black/60 text-white border-white/15',
          };

  // Opens the full reservation modal unless out of stock
  const handleOpen = () => {
    if (availability.isOutOfStock) return;
    onOpenService?.(item);
  };

  // Quick Add-to-Bag handler (falls back to opening the modal if not wired yet)
  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (availability.isOutOfStock) return;
    if (onAddToCart) {
      onAddToCart(item);
    } else {
      onOpenService?.(item);
    }
  };

  return (
    <RestaurantReveal delay={(index % 3) * 100} className="h-full">
      <article
        onClick={handleOpen}
        className={`group h-full rounded-3xl border flex flex-col transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          availability.isOutOfStock
            ? 'opacity-75 cursor-not-allowed'
            : 'cursor-pointer hover:-translate-y-1.5'
        } ${
          isDark
            ? 'bg-[#111c21] border-white/[0.09] hover:border-[#C89B4B]/60 hover:shadow-[0_20px_48px_rgba(0,0,0,0.45)]'
            : 'bg-white border-stone-200/85 shadow-[0_10px_30px_rgb(15,23,42,0.05)] hover:shadow-[0_20px_44px_rgb(15,23,42,0.11)] hover:border-[#102A34]/35'
        }`}
      >
        {/* Activity Image + Category Pill (Top-Left) + Stock Status Pill (Bottom-Left) */}
        <div className="relative h-44 sm:h-48 rounded-t-3xl overflow-hidden bg-stone-100 dark:bg-[#0b1215]">
          {imgSrc && (
            <img
              src={imgSrc}
              alt={item.name}
              loading="lazy"
              className={`w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                availability.isOutOfStock
                  ? 'grayscale-[40%]'
                  : 'group-hover:scale-105'
              }`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />

          {/* Category Badge — unified gold background matching RestaurantCard DINING pill */}
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#C89B4B] text-[#091217] text-[10px] font-bold uppercase tracking-wider shadow">
            {categoryKey.toUpperCase()}
          </span>

          {/* Minimalist Stock Status Pill (>=10 green, 1-9 amber, 0 red) */}
          <span
            className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border backdrop-blur-md text-[11px] font-semibold whitespace-nowrap shadow-sm ${stockBadge.pill}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${stockBadge.dot}`} />
            <span>{stockBadge.text}</span>
          </span>
        </div>

        {/* Details & Single-Row Price + Action Footer */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            {/* Show duration only when present (keeps cards clean & airy) */}
            {hasDuration && (
              <div className="flex items-center gap-1.5 text-xs font-medium opacity-70">
                <Clock className="w-3.5 h-3.5 text-[#C89B4B] shrink-0" />
                <span>{item.duration}</span>
              </div>
            )}

            <h3 className="font-luxury text-lg sm:text-[19px] font-normal tracking-tight leading-snug group-hover:text-[#9a6f1d] dark:group-hover:text-[#E5C17B] transition-colors">
              {item.name}
            </h3>
            <p className="text-xs sm:text-sm opacity-75 leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Single-Row Footer: Price (Left) & Reserve + Bag Buttons (Right) */}
          <div className="pt-3.5 border-t border-stone-200/75 dark:border-white/10 flex items-center justify-between gap-2">
            {/* Left: Luxury Price + Gold Unit Label */}
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="font-luxury text-xl sm:text-2xl font-medium tracking-tight leading-none text-[#102A34] dark:text-white whitespace-nowrap">
                {formatMoney(item.price, currency)}
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.1em] text-[#C89B4B] whitespace-nowrap">
                / {unitLabel}
              </span>
            </div>

            {/* Right: Reserve + Pill & Circular Quick Add-to-Bag Button */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Tooltip
                label={
                  availability.isOutOfStock
                    ? 'Currently out of stock'
                    : 'Reserve this activity'
                }
                position="top"
              >
                <button
                  type="button"
                  disabled={availability.isOutOfStock}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpen();
                  }}
                  className={`group/btn h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 border whitespace-nowrap transition-colors ${
                    availability.isOutOfStock
                      ? 'bg-stone-200 border-stone-200 text-stone-500 dark:bg-white/10 dark:border-white/10 dark:text-stone-400 cursor-not-allowed'
                      : isDark
                        ? 'bg-transparent border-[#C89B4B]/60 text-white hover:bg-[#C89B4B] hover:text-[#091217] cursor-pointer'
                        : 'bg-[#FAF8F5] border-[#C89B4B]/70 text-[#102A34] hover:bg-[#102A34] hover:border-[#102A34] hover:text-[#F1D399] cursor-pointer'
                  }`}
                >
                  <span>{availability.isOutOfStock ? 'Sold Out' : 'Reserve'}</span>
                  {!availability.isOutOfStock && (
                    <span
                      aria-hidden="true"
                      className="text-sm leading-none font-normal text-[#C89B4B] group-hover/btn:text-current transition-colors"
                    >
                      +
                    </span>
                  )}
                </button>
              </Tooltip>

              <Tooltip
                label={availability.isOutOfStock ? 'Out of stock' : 'Add to Bag'}
                position="top"
                align="right"
              >
                <button
                  type="button"
                  disabled={availability.isOutOfStock}
                  aria-label={`Add ${item.name} to bag`}
                  onClick={handleQuickAdd}
                  className={`w-9 h-9 shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                    availability.isOutOfStock
                      ? 'bg-stone-200 border-stone-200 text-stone-400 dark:bg-white/10 dark:border-white/10 cursor-not-allowed'
                      : isDark
                        ? 'bg-transparent border-[#C89B4B]/60 text-[#E5C17B] hover:bg-[#C89B4B] hover:text-[#091217] cursor-pointer'
                        : 'bg-[#FAF8F5] border-[#C89B4B]/70 text-[#C89B4B] hover:bg-[#102A34] hover:border-[#102A34] hover:text-[#F1D399] cursor-pointer'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </article>
    </RestaurantReveal>
  );
}