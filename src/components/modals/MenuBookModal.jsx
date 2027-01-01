"use client";

/**
 * MenuBookModal.jsx
 * --------------------------------------------------------------------------
 * Interactive 3-page digital menu book for Sea Breeze Resort:
 * - Page 1: Coastal Dishes (unit_type === 'dish' / Dining)
 * - Page 2: Private Tables & Experiences (unit_type === 'table')
 * - Page 3: Cocktails & Cellar Bar (category === 'Drinks')
 * Features:
 * - Larger food thumbnails with overlaid stock status pill badges
 *   (>=10 green, 1-9 amber, 0 red)
 * - Full item descriptions without "..." truncation
 * - Minimal Bordered Gold quantity stepper (Option 2)
 * - Compact Glass Pill floating bottom order bar (Option 1)
 * --------------------------------------------------------------------------
 */

import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  Plus,
  Minus,
  BookOpen,
  UtensilsCrossed,
  Wine,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Loader2,
} from "lucide-react";
import { formatMoney } from "../../utils/helpers";
import { getAvailabilityInfo } from "../../lib/api";

export function MenuBookModal({
  isOpen,
  onClose,
  services = [],
  isDark,
  currency,
  onConfirmBatch,
}) {
  // Current page index: 0 = Dishes, 1 = Tables, 2 = Drinks
  const [pageIdx, setPageIdx] = useState(0);
  // Tracks selected quantities per service ID: { [serviceId]: quantity }
  const [cart, setCart] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Reset cart & return to page 1 when modal closes
  useEffect(() => {
    if (!isOpen) {
      setCart({});
      setSubmitting(false);
      setPageIdx(0);
    }
  }, [isOpen]);

  // Separate services cleanly into 3 dedicated menu book pages
  const pages = useMemo(() => {
    const dishes = [];
    const tables = [];
    const drinks = [];

    services.forEach((s) => {
      const cat = String(s?.category || "").toLowerCase();
      const unit = String(s?.unit_type || "").toLowerCase();

      if (cat === "drinks") {
        drinks.push(s);
      } else if (unit === "table") {
        tables.push(s);
      } else if (cat === "dining") {
        dishes.push(s);
      }
    });

    return [
      {
        id: "dishes",
        eyebrow: "Chef Kitchen",
        title: "Coastal Dishes",
        icon: UtensilsCrossed,
        items: dishes,
      },
      {
        id: "tables",
        eyebrow: "Private Dining",
        title: "Tables & Experiences",
        icon: Sparkles,
        items: tables,
      },
      {
        id: "drinks",
        eyebrow: "Golden Hour",
        title: "Cocktails & Cellar Bar",
        icon: Wine,
        items: drinks,
      },
    ];
  }, [services]);

  // Compute total selected items and live subtotal
  const { totalCount, totalPrice, selectedItems } = useMemo(() => {
    let count = 0;
    let sum = 0;
    const list = [];

    Object.entries(cart).forEach(([idStr, qty]) => {
      if (qty <= 0) return;
      const srv = services.find((s) => String(s.id) === String(idStr));
      if (!srv) return;
      count += qty;
      sum += Number(srv.price || 0) * qty;
      list.push({
        id: srv.id,
        name: srv.name,
        quantity: qty,
        price: Number(srv.price || 0),
      });
    });

    return { totalCount: count, totalPrice: sum, selectedItems: list };
  }, [cart, services]);

  if (!isOpen) return null;

  const currentPage = pages[pageIdx];
  const PageIcon = currentPage.icon;

  const goPrev = () =>
    setPageIdx((prev) => (prev > 0 ? prev - 1 : pages.length - 1));
  const goNext = () =>
    setPageIdx((prev) => (prev < pages.length - 1 ? prev + 1 : 0));

  const handleAdd = (service) => {
    const maxStock = Math.max(0, Number(service.stock_quantity ?? 0));
    if (maxStock <= 0) return;

    setCart((prev) => {
      const current = prev[service.id] || 0;
      if (current >= maxStock) return prev;
      return { ...prev, [service.id]: current + 1 };
    });
  };

  const handleRemove = (serviceId) => {
    setCart((prev) => {
      const current = prev[serviceId] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[serviceId];
        return next;
      }
      return { ...prev, [serviceId]: current - 1 };
    });
  };

  const handleConfirm = async () => {
    if (selectedItems.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      await onConfirmBatch(selectedItems);
      setCart({});
    } finally {
      setSubmitting(false);
    }
  };

  const renderMenuItem = (item) => {
    const qty = cart[item.id] || 0;
    const maxStock = Math.max(0, Number(item.stock_quantity ?? 0));
    const availability = getAvailabilityInfo(item);
    const isTable = String(item.unit_type || "").toLowerCase() === "table";

    // Matching stock status pill logic (>=10 green, 1-9 amber, 0 red)
    const stockBadge =
      maxStock === 0
        ? {
            dot: "bg-rose-500",
            text: isTable ? "Fully booked" : "Sold out",
            pill: "bg-black/70 text-rose-200 border-rose-400/30",
          }
        : maxStock < 10
          ? {
              dot: "bg-amber-400",
              text: isTable ? `${maxStock} tables` : `${maxStock} left`,
              pill: "bg-black/70 text-amber-100 border-amber-400/30",
            }
          : {
              dot: "bg-emerald-400",
              text: isTable ? `${maxStock} tables` : `${maxStock} left`,
              pill: "bg-black/65 text-white border-white/15",
            };

    return (
      <div
        key={item.id}
        className={`flex items-start gap-3.5 sm:gap-4 p-3 sm:p-3.5 rounded-2xl border transition-colors ${
          isDark
            ? "bg-white/[0.03] border-white/10 hover:border-[#C89B4B]/40"
            : "bg-white border-[#E5DFD5] hover:border-[#C89B4B]/60"
        }`}
      >
        {/* Larger Thumbnail with Overlaid Stock Status Pill */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 border border-[#C89B4B]/20 bg-stone-100 dark:bg-[#0b1215]">
          <img
            src={item.image}
            alt={item.name}
            className={`w-full h-full object-cover ${
              availability.isOutOfStock ? "grayscale-[40%]" : ""
            }`}
          />
          <span
            className={`absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border backdrop-blur-md text-[10px] font-semibold whitespace-nowrap ${stockBadge.pill}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${stockBadge.dot}`}
            />
            {stockBadge.text}
          </span>
        </div>

        {/* Item Details */}
        <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-luxury text-base sm:text-lg font-semibold leading-snug">
                {item.name}
              </h4>
              <span className="font-mono-code text-sm font-bold text-[#C89B4B] shrink-0">
                {formatMoney(item.price, currency)}
              </span>
            </div>

            {/* Full description without line-clamp truncation */}
            <p className="text-xs opacity-70 leading-relaxed mt-1">
              {item.description}
            </p>
          </div>

          {/* Bottom Row: Capacity hint (if table) + Minimal Bordered Gold Stepper (Option 2) */}
          <div className="flex items-center justify-between gap-2 mt-3">
            {isTable && item.capacity_per_unit ? (
              <span className="text-[11px] font-medium opacity-60">
                Up to {item.capacity_per_unit} guests
              </span>
            ) : (
              <span />
            )}

            {availability.isOutOfStock ? (
              <span className="text-[11px] font-semibold opacity-40">
                Sold Out
              </span>
            ) : qty === 0 ? (
              <button
                type="button"
                onClick={() => handleAdd(item)}
                className={`h-8 px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  isDark
                    ? "border-[#C89B4B]/50 text-[#E5C17B] hover:bg-[#C89B4B] hover:text-[#091217]"
                    : "border-[#C89B4B]/60 text-[#102A34] hover:bg-[#C89B4B] hover:text-[#091217]"
                }`}
              >
                + Add
              </button>
            ) : (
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
                  aria-label={`Remove one ${item.name}`}
                  onClick={() => handleRemove(item.id)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isDark
                      ? "bg-white/10 text-slate-200 hover:bg-white/20"
                      : "bg-[#EFE8DC] text-[#102A34] hover:bg-[#E5DAC8]"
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
                  {qty}
                </span>

                {/* Solid Gold Circular Plus Button */}
                <button
                  type="button"
                  aria-label={`Add one more ${item.name}`}
                  onClick={() => handleAdd(item)}
                  disabled={qty >= maxStock}
                  className={`w-7 h-7 rounded-full bg-[#C89B4B] text-[#091217] flex items-center justify-center transition-colors ${
                    qty >= maxStock
                      ? "opacity-40 cursor-not-allowed"
                      : "hover:bg-[#d6aa5b] cursor-pointer"
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-5xl max-h-[90dvh] flex flex-col rounded-3xl border-[6px] sm:border-[10px] shadow-2xl overflow-hidden ${
          isDark
            ? "bg-[#111c21] border-[#0a1419] text-white"
            : "bg-[#FAF8F5] border-[#102A34] text-[#182026]"
        }`}
      >
        {/* Top Book Header */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-b shrink-0 ${
            isDark ? "border-white/10 bg-[#0d171b]" : "border-[#E5DFD5] bg-white"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#C89B4B]" />
            <div>
              <h2 className="font-luxury text-xl sm:text-2xl font-semibold leading-none">
                Sea Breeze Menu Book
              </h2>
              <p className="text-[11px] uppercase tracking-widest opacity-60 mt-1">
                Page {pageIdx + 1} of {pages.length} · Use arrows to flip pages
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Page Switcher Tabs */}
            <div
              className={`inline-flex items-center p-1 rounded-xl border ${
                isDark
                  ? "bg-white/5 border-white/10"
                  : "bg-[#F3EFE9] border-[#E5DFD5]"
              }`}
            >
              {pages.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPageIdx(idx)}
                  className={`h-7 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    pageIdx === idx
                      ? "bg-[#C89B4B] text-[#091217]"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  {p.id === "dishes"
                    ? "Dishes"
                    : p.id === "tables"
                    ? "Tables"
                    : "Drinks"}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-label="Close menu book"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-500/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Page Area with Left (<) and Right (>) Arrows */}
        <div className="relative flex-1 overflow-y-auto overscroll-contain px-5 sm:px-14 py-6 pb-28">
          {/* Left Arrow Button (<) */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous menu page"
            className={`hidden sm:flex fixed sm:absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full border items-center justify-center shadow-lg transition-colors cursor-pointer ${
              isDark
                ? "bg-[#0d171b]/95 border-[#C89B4B]/40 text-[#E5C17B] hover:bg-[#C89B4B] hover:text-[#091217]"
                : "bg-white/95 border-[#C89B4B]/50 text-[#102A34] hover:bg-[#102A34] hover:text-[#F1D399]"
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button (>) */}
          <button
            type="button"
            onClick={goNext}
            aria-label="Next menu page"
            className={`hidden sm:flex fixed sm:absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full border items-center justify-center shadow-lg transition-colors cursor-pointer ${
              isDark
                ? "bg-[#0d171b]/95 border-[#C89B4B]/40 text-[#E5C17B] hover:bg-[#C89B4B] hover:text-[#091217]"
                : "bg-white/95 border-[#C89B4B]/50 text-[#102A34] hover:bg-[#102A34] hover:text-[#F1D399]"
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Active Page Header */}
          <div className="text-center pb-5 mb-5 border-b border-[#C89B4B]/25">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#C89B4B]">
              <PageIcon className="w-3.5 h-3.5" />
              {currentPage.eyebrow}
            </div>
            <h3 className="font-luxury text-3xl font-semibold mt-1">
              {currentPage.title}
            </h3>
            <p className="text-xs opacity-60 mt-1">
              {currentPage.items.length} offerings available
            </p>
          </div>

          {/* 2-Column Clean Menu Grid */}
          {currentPage.items.length === 0 ? (
            <p className="text-center text-sm opacity-60 py-10">
              No items available in this section right now.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentPage.items.map(renderMenuItem)}
            </div>
          )}

          {/* Mobile < > Page Flip Controls */}
          <div className="flex sm:hidden items-center justify-between gap-3 mt-6">
            <button
              type="button"
              onClick={goPrev}
              className="flex-1 h-10 rounded-xl border border-[#C89B4B]/40 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <button
              type="button"
              onClick={goNext}
              className="flex-1 h-10 rounded-xl border border-[#C89B4B]/40 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Floating Order Bar — Option 1: Compact Glass Pill */}
        {totalCount > 0 && (
          <div
            className={`absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[calc(100%-2rem)] max-w-lg px-3 py-2.5 sm:px-4 sm:py-2.5 rounded-full border backdrop-blur-xl shadow-[0_14px_38px_rgba(16,42,52,0.18)] flex items-center justify-between gap-3 ${
              isDark
                ? "bg-[#0d171b]/88 border-[#C89B4B]/45 text-white"
                : "bg-white/88 border-[#C89B4B]/55 text-[#102A34]"
            }`}
          >
            {/* Left: Circular Bag Icon with Count Badge + Text */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-9 h-9 rounded-full bg-[#102A34] text-[#F1D399] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-[#C89B4B] text-[#091217] text-[10px] font-bold font-mono-code flex items-center justify-center shadow">
                  {totalCount}
                </span>
              </div>
              <span className="text-xs font-semibold truncate">
                {totalCount} item{totalCount > 1 ? "s" : ""} selected
              </span>
            </div>

            {/* Right: Crisp Total Price + Solid Gold Confirm Pill */}
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono-code text-sm sm:text-base font-bold">
                {formatMoney(totalPrice, currency)}
              </span>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={submitting}
                className="h-9 sm:h-10 px-4 sm:px-5 rounded-full bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 shadow-sm"
              >
                {submitting && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>{submitting ? "Confirming..." : "Confirm Order →"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}