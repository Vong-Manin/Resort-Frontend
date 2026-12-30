"use client";

import React from "react";
import {
  BedDouble,
  Clock,
  Eye,
  Maximize2,
  ShoppingBag,
  Trash2,
  Users,
} from "lucide-react";
import { HERO_SLIDES } from "../../../data/media";
import { formatMoney, resolveImg } from "../../../utils/helpers";

export function GuestWishlistTab({
  savedRooms = [],
  savedServices = [],
  currency,
  cardSurface,
  onToggleFav,
  onToggleServiceFav,
  onOpenService,
  onInspectRoom,
  onReserveRoom,
  onBrowseSuites,
}) {
  const totalCount = savedRooms.length + savedServices.length;

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-stone-200/80 dark:border-white/10">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9a6f1d] dark:text-[#E5C17B]">
            CURATED SHORTLIST
          </span>
          <h2 className="font-luxury text-2xl sm:text-3xl font-normal mt-0.5">
            Saved Wishlist
          </h2>
          <p className="text-xs sm:text-sm opacity-75 mt-1">
            Review your saved suites, dining, and experiences at a glance.
          </p>
        </div>
        <span className="text-xs font-mono-code font-bold opacity-75">
          {totalCount} saved item{totalCount === 1 ? "" : "s"}
        </span>
      </div>

      {totalCount === 0 ? (
        <div
          className={`p-8 sm:p-12 rounded-3xl border text-center space-y-4 ${cardSurface}`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] mx-auto flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-luxury text-2xl font-normal">
              Your wishlist is empty
            </h3>
            <p className="text-xs sm:text-sm opacity-70 max-w-md mx-auto">
              Tap the bag icon on any villa, suite, dish, or experience to save
              it here for quick review and booking later.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseSuites}
            className="h-10 px-5 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer"
          >
            Explore Suites →
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Saved Suites & Villas */}
          {savedRooms.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-luxury text-xl sm:text-2xl font-normal">
                  Suites &amp; Villas
                </h3>
                <span className="text-xs font-mono-code opacity-65">
                  {savedRooms.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {savedRooms.map((room) => {
                  const imgUrl =
                    resolveImg(room.gallery?.[0]?.url || room.image) ||
                    HERO_SLIDES[0]?.url;
                  const bedsLabel = room.beds
                    ? `${room.beds} Bed${room.beds > 1 ? "s" : ""}`
                    : room.bed;

                  return (
                    <article
                      key={`room-${room.id}`}
                      className={`rounded-3xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 ${cardSurface}`}
                    >
                      <div className="relative h-48 overflow-hidden bg-stone-200 dark:bg-[#0b1215]">
                        <img
                          src={imgUrl}
                          alt={room.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#102A34]/90 text-[#F1D399] text-[10px] font-bold uppercase tracking-wider">
                          {room.category || room.badge || "Suite"}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleFav?.(room.id)}
                          aria-label={`Remove ${room.name} from wishlist`}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <h4 className="font-luxury text-xl sm:text-2xl font-normal leading-snug">
                            {room.name}
                          </h4>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs opacity-75">
                            {room.size && (
                              <span className="inline-flex items-center gap-1">
                                <Maximize2 className="w-3.5 h-3.5 text-[#C89B4B]" />
                                {room.size} m²
                              </span>
                            )}
                            {room.capacity && (
                              <span className="inline-flex items-center gap-1">
                                <Users className="w-3.5 h-3.5 text-[#C89B4B]" />
                                {room.capacity} Guests
                              </span>
                            )}
                            {bedsLabel && (
                              <span className="inline-flex items-center gap-1">
                                <BedDouble className="w-3.5 h-3.5 text-[#C89B4B]" />
                                {bedsLabel}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="pt-3.5 border-t border-stone-200/75 dark:border-white/10 space-y-3">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[11px] uppercase tracking-wider opacity-65">
                              Nightly Rate
                            </span>
                            <span className="font-mono-code text-base font-bold text-[#9a6f1d] dark:text-[#E5C17B]">
                              {formatMoney(room.price, currency)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onInspectRoom?.(room)}
                              className="flex-1 h-9 px-3 rounded-xl border border-stone-300 dark:border-white/15 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#C89B4B] transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Inspect</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onReserveRoom?.(room)}
                              className="flex-1 h-9 px-3 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
                            >
                              Reserve Now
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* Saved Dining & Experiences */}
          {savedServices.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-luxury text-xl sm:text-2xl font-normal">
                  Dining &amp; Experiences
                </h3>
                <span className="text-xs font-mono-code opacity-65">
                  {savedServices.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {savedServices.map((srv) => {
                  const imgUrl = resolveImg(srv.image) || HERO_SLIDES[0]?.url;
                  const stock = Math.max(0, Number(srv.stock_quantity ?? 0));
                  const isOutOfStock = stock <= 0;

                  return (
                    <article
                      key={`srv-${srv.id}`}
                      className={`rounded-3xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 ${cardSurface}`}
                    >
                      <div className="relative h-48 overflow-hidden bg-stone-200 dark:bg-[#0b1215]">
                        <img
                          src={imgUrl}
                          alt={srv.name}
                          className={`w-full h-full object-cover ${
                            isOutOfStock ? "grayscale-[40%]" : ""
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#C89B4B] text-[#091217] text-[10px] font-bold uppercase tracking-wider">
                          {srv.category || "Experience"}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleServiceFav?.(srv.id)}
                          aria-label={`Remove ${srv.name} from wishlist`}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <h4 className="font-luxury text-xl sm:text-2xl font-normal leading-snug">
                            {srv.name}
                          </h4>

                          {srv.duration && (
                            <div className="inline-flex items-center gap-1.5 text-xs opacity-75">
                              <Clock className="w-3.5 h-3.5 text-[#C89B4B]" />
                              <span>{srv.duration}</span>
                            </div>
                          )}
                        </div>

                        <div className="pt-3.5 border-t border-stone-200/75 dark:border-white/10 space-y-3">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[11px] uppercase tracking-wider opacity-65">
                              Price
                            </span>
                            <span className="font-mono-code text-base font-bold text-[#9a6f1d] dark:text-[#E5C17B]">
                              {formatMoney(srv.price, currency)}
                            </span>
                          </div>

                          <button
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => onOpenService?.(srv)}
                            className={`w-full h-9 px-3 rounded-xl text-xs font-bold transition-colors ${
                              isOutOfStock
                                ? "bg-stone-200 text-stone-500 dark:bg-white/10 dark:text-stone-400 cursor-not-allowed"
                                : "bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] cursor-pointer"
                            }`}
                          >
                            {isOutOfStock ? "Out of Stock" : "Reserve Now"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}