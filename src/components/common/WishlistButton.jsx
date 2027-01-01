"use client";

/**
 * Reusable WishlistButton (ShoppingBag icon) for Suites, Dining & Activities.
 * - variant="overlay": circular translucent button placed over SuiteCard images.
 * - variant="inline":  circular bordered button placed inside Restaurant/Activity card footers.
 */

import React from "react";
import { ShoppingBag } from "lucide-react";
import { Tooltip } from "./UIPrimitives";

export function WishlistButton({
  isSaved = false,
  onToggle,
  label = "item",
  variant = "overlay",
  isDark = false,
  tooltipPosition,
  tooltipAlign = "right",
  className = "",
}) {
  const isOverlay = variant === "overlay";
  const resolvedPos = tooltipPosition || (isOverlay ? "bottom" : "top");
  const tooltipLabel = isSaved ? "Saved in Wishlist" : "Save to Wishlist";

  const buttonClasses = isOverlay
    ? `w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors ${
        isSaved
          ? "bg-[#C89B4B] text-[#091217] shadow-sm"
          : "bg-black/45 hover:bg-[#C89B4B] text-white hover:text-[#091217]"
      }`
    : `w-9 h-9 shrink-0 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
        isSaved
          ? "bg-[#C89B4B] border-[#C89B4B] text-[#091217] shadow-sm"
          : isDark
            ? "bg-transparent border-[#C89B4B]/60 text-[#E5C17B] hover:bg-[#C89B4B] hover:text-[#091217]"
            : "bg-[#FAF8F5] border-[#C89B4B]/70 text-[#C89B4B] hover:bg-[#102A34] hover:border-[#102A34] hover:text-[#F1D399]"
      }`;

  const iconClasses = isOverlay
    ? "w-3.5 h-3.5 sm:w-4 sm:h-4"
    : "w-4 h-4";

  return (
    <Tooltip label={tooltipLabel} position={resolvedPos} align={tooltipAlign}>
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={
          isSaved
            ? `Remove ${label} from wishlist`
            : `Save ${label} to wishlist`
        }
        onClick={(e) => {
          e.stopPropagation();
          onToggle?.();
        }}
        className={`${buttonClasses} ${className}`}
      >
        <ShoppingBag
          className={iconClasses}
          strokeWidth={isSaved ? 2.2 : 1.75}
        />
      </button>
    </Tooltip>
  );
}