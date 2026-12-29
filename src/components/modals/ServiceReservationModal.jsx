"use client";

/**
 * ServiceReservationModal.jsx
 * --------------------------------------------------------------------------
 * Modal for reserving a single resort service (Dining, Drinks, Spa, Activities).
 * - Larger 16:10 / sm:h-64 centered hero image so dishes aren't cut off
 * - Live stock availability via getAvailabilityInfo()
 * - Minimal Bordered Gold quantity stepper (Option 2, matches MenuBookModal)
 * - Calculates and displays the live total price before confirmation
 * --------------------------------------------------------------------------
 */

import React, { useState, useEffect } from "react";
import { X, Minus, Plus } from "lucide-react";
import { formatMoney } from "../../utils/helpers";
import { getAvailabilityInfo } from "../../lib/api";

export function ServiceReservationModal({
  service,
  onClose,
  isDark,
  currency,
  onConfirm,
}) {
  const [quantity, setQuantity] = useState(1);

  // Reset quantity back to 1 whenever a different service is opened
  useEffect(() => {
    setQuantity(1);
  }, [service?.id]);

  if (!service) return null;

  const availability = getAvailabilityInfo(service);
  const maxStock = Math.max(0, Number(service.stock_quantity ?? 0));
  const hasDuration = Boolean(
    service.duration && service.duration.trim().length > 0
  );
  const totalPrice = Number(service.price || 0) * quantity;

  // Decrease quantity (minimum 1)
  const handleDecrease = () => {
    setQuantity((q) => Math.max(1, q - 1));
  };

  // Increase quantity (capped at remaining stock)
  const handleIncrease = () => {
    setQuantity((q) => Math.min(maxStock, q + 1));
  };

  // Submit selected quantity & computed total back to parent handler
  const handleConfirm = () => {
    if (availability.isOutOfStock) return;
    onConfirm({
      ...service,
      quantity,
      totalPrice,
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      {/* Modal Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-md w-full max-h-[90dvh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
          isDark
            ? "bg-[#111c21] border-white/15 text-white"
            : "bg-white border-[#E5DFD5] text-[#182026]"
        }`}
      >
        {/* Taller, centered hero image to prevent awkward cropping */}
        <img
          src={service.image}
          alt={service.name}
          className="w-full aspect-[16/10] sm:h-64 object-cover object-center shrink-0"
        />

        {/* Scrollable Details Body */}
        <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-4">
          {/* Header: Category, Title & Close Button */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs font-bold uppercase text-[#C89B4B]">
                {service.category}
                {hasDuration ? ` · ${service.duration}` : ""}
              </span>
              <h3 className="font-luxury text-2xl font-semibold mt-0.5">
                {service.name}
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close service modal"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-500/15 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Service Description */}
          <p className="text-sm opacity-80 leading-relaxed">
            {service.description}
          </p>

          {/* Quantity Selector with Minimal Bordered Gold Stepper */}
          <div
            className={`flex items-center justify-between gap-3 p-3 rounded-2xl border ${
              isDark
                ? "bg-white/[0.03] border-white/10"
                : "bg-stone-50 border-stone-200/80"
            }`}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider opacity-70">
                Quantity
              </p>
              <p
                className={`text-xs mt-0.5 font-medium ${
                  availability.isOutOfStock
                    ? "text-rose-500"
                    : availability.isLowStock
                    ? "text-amber-500"
                    : "opacity-60"
                }`}
              >
                {availability.label}
              </p>
            </div>

            {/* Option 2: Minimal Bordered Gold Stepper */}
            <div
              className={`inline-flex items-center gap-2 rounded-full border p-1 h-9 shadow-sm transition-colors ${
                isDark
                  ? "bg-[#0d171b] border-[#C89B4B]/60"
                  : "bg-white border-[#C89B4B]/70"
              }`}
            >
              {/* Soft Circular Minus Button */}
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={handleDecrease}
                disabled={quantity <= 1 || availability.isOutOfStock}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                  quantity <= 1 || availability.isOutOfStock
                    ? "opacity-40 cursor-not-allowed bg-slate-500/10"
                    : isDark
                    ? "bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer"
                    : "bg-[#EFE8DC] text-[#102A34] hover:bg-[#E5DAC8] cursor-pointer"
                }`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              {/* Crisp Center Quantity */}
              <span
                className={`font-mono-code text-xs font-bold min-w-[1.25rem] text-center ${
                  isDark ? "text-white" : "text-[#102A34]"
                }`}
              >
                {quantity}
              </span>

              {/* Solid Gold Circular Plus Button */}
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={handleIncrease}
                disabled={quantity >= maxStock || availability.isOutOfStock}
                className={`w-7 h-7 rounded-full bg-[#C89B4B] text-[#091217] flex items-center justify-center transition-colors ${
                  quantity >= maxStock || availability.isOutOfStock
                    ? "opacity-40 cursor-not-allowed"
                    : "hover:bg-[#d6aa5b] cursor-pointer"
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Footer: Live Total & Confirm Pill Button */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-500/15">
            <div>
              <span className="block text-[10px] uppercase tracking-wider opacity-60">
                Total ({quantity} × {formatMoney(service.price, currency)})
              </span>
              <span className="font-mono-code text-lg font-bold text-[#C89B4B]">
                {formatMoney(totalPrice, currency)}
              </span>
            </div>

            <button
              type="button"
              disabled={availability.isOutOfStock}
              onClick={handleConfirm}
              className={`h-10 px-5 rounded-full text-xs font-bold transition-colors shadow-sm ${
                availability.isOutOfStock
                  ? "bg-stone-200 text-stone-500 dark:bg-white/10 dark:text-stone-400 cursor-not-allowed"
                  : "bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] cursor-pointer"
              }`}
            >
              {availability.isOutOfStock ? "Out of Stock" : "Confirm Reservation"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}