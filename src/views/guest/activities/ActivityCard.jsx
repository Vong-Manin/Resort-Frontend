"use client";

/**
 * src/views/guest/activities/ActivityCard.jsx
 * --------------------------------------------------------------------------
 * Individual wellness, excursion, or charter card styled to match RestaurantCard.
 *
 * UI Structure:
 *   - Wrapped in shared ScrollReveal with staggered column delay.
 *   - Top image: gold category badge (top-left) + live stock pill (bottom-left:
 *     >=10 emerald, 1-9 amber, 0 rose).
 *   - Body: optional duration, serif title, full description.
 *   - Footer: luxury price + unit label (left), "Reserve +" button to open the
 *     booking modal + shared WishlistButton (ShoppingBag) to save without checkout.
 * --------------------------------------------------------------------------
 */

import React from "react";
import { Clock } from "lucide-react";
import { formatMoney, resolveImg } from "../../../utils/helpers";
import { getAvailabilityInfo } from "../../../lib/api";
import { Tooltip } from "../../../components/common/UIPrimitives";
import { ScrollReveal } from "../../../components/common/ScrollReveal";
import { WishlistButton } from "../../../components/common/WishlistButton";
import { classifyActivity } from "./activitiesConfig";

export function ActivityCard({
  item,
  index = 0,
  isDark,
  currency,
  favServices = [],
  onToggleServiceFav,
  onOpenService,
}) {
  const imgSrc = resolveImg(item.image);
  const availability = getAvailabilityInfo(item);
  const isSaved = favServices.includes(item.id);
  const hasDuration = Boolean(item.duration && item.duration.trim().length > 0);
  const categoryKey = classifyActivity(item);

  // Determine stock threshold and readable unit label
  const stock = Math.max(0, Number(item.stock_quantity ?? 0));
  const unitRaw = String(item.unit_type || "").toLowerCase();
  const isCharter =
    unitRaw === "charter" ||
    unitRaw === "vehicle" ||
    unitRaw === "boat" ||
    categoryKey === "transfers";

  const unitLabel =
    unitRaw && unitRaw !== "slot"
      ? unitRaw.toUpperCase()
      : categoryKey === "transfers"
        ? "TRIP"
        : categoryKey === "excursions"
          ? "TOUR"
          : "SESSION";

  // Stock badge tone: 0 -> rose, 1-9 -> amber, >=10 -> emerald
  const stockBadge =
    stock === 0
      ? {
          dot: "bg-rose-500",
          text: "Fully booked",
          pill: "bg-black/65 text-rose-200 border-rose-400/30",
        }
      : stock < 10
        ? {
            dot: "bg-amber-400",
            text:
              item.capacity_per_unit && isCharter
                ? `${stock} left · max ${item.capacity_per_unit}`
                : `${stock} left`,
            pill: "bg-black/65 text-amber-100 border-amber-400/30",
          }
        : {
            dot: "bg-emerald-400",
            text: `${stock} left`,
            pill: "bg-black/60 text-white border-white/15",
          };

  // Opens the reservation modal when clicking the card or "Reserve +"
  const handleOpen = () => {
    if (availability.isOutOfStock) return;
    onOpenService?.(item);
  };

  return (
    <ScrollReveal delay={(index % 3) * 100} className="h-full">
      <article
        onClick={handleOpen}
        className={`group h-full rounded-3xl border flex flex-col transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          availability.isOutOfStock
            ? "opacity-75 cursor-not-allowed"
            : "cursor-pointer hover:-translate-y-1.5"
        } ${
          isDark
            ? "bg-[#111c21] border-white/[0.09] hover:border-[#C89B4B]/60 hover:shadow-[0_20px_48px_rgba(0,0,0,0.45)]"
            : "bg-white border-stone-200/85 shadow-[0_10px_30px_rgb(15,23,42,0.05)] hover:shadow-[0_20px_44px_rgb(15,23,42,0.11)] hover:border-[#102A34]/35"
        }`}
      >
        {/* Cover Photo + Category Pill + Stock Status Pill */}
        <div className="relative h-44 sm:h-48 rounded-t-3xl overflow-hidden bg-stone-100 dark:bg-[#0b1215]">
          {imgSrc && (
            <img
              src={imgSrc}
              alt={item.name}
              loading="lazy"
              className={`w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                availability.isOutOfStock
                  ? "grayscale-[40%]"
                  : "group-hover:scale-105"
              }`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />

          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#C89B4B] text-[#091217] text-[10px] font-bold uppercase tracking-wider shadow">
            {categoryKey.toUpperCase()}
          </span>

          <span
            className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border backdrop-blur-md text-[11px] font-semibold whitespace-nowrap shadow-sm ${stockBadge.pill}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${stockBadge.dot}`}
            />
            <span>{stockBadge.text}</span>
          </span>
        </div>

        {/* Card Details + Single-Row Footer */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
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

          {/* Footer: Price (Left) & Reserve + Wishlist Button (Right) */}
          <div className="pt-3.5 border-t border-stone-200/75 dark:border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="font-luxury text-xl sm:text-2xl font-medium tracking-tight leading-none text-[#102A34] dark:text-white whitespace-nowrap">
                {formatMoney(item.price, currency)}
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.1em] text-[#C89B4B] whitespace-nowrap">
                / {unitLabel}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Opens the activity reservation modal */}
              <Tooltip
                label={
                  availability.isOutOfStock
                    ? "Currently out of stock"
                    : "Reserve this activity"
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
                      ? "bg-stone-200 border-stone-200 text-stone-500 dark:bg-white/10 dark:border-white/10 dark:text-stone-400 cursor-not-allowed"
                      : isDark
                        ? "bg-transparent border-[#C89B4B]/60 text-white hover:bg-[#C89B4B] hover:text-[#091217] cursor-pointer"
                        : "bg-[#FAF8F5] border-[#C89B4B]/70 text-[#102A34] hover:bg-[#102A34] hover:border-[#102A34] hover:text-[#F1D399] cursor-pointer"
                  }`}
                >
                  <span>
                    {availability.isOutOfStock ? "Sold Out" : "Reserve"}
                  </span>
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

              {/* Saves/removes this activity in Wishlist (never opens reservation modal) */}
              <WishlistButton
                isSaved={isSaved}
                onToggle={() => onToggleServiceFav?.(item.id)}
                label={item.name}
                variant="inline"
                isDark={isDark}
              />
            </div>
          </div>
        </div>
      </article>
    </ScrollReveal>
  );
}
