"use client";

import React from "react";
import { BedDouble, Eye, Heart, Maximize2, Trash2, Users } from "lucide-react";
import { HERO_SLIDES } from "../../../data/media";
import { formatMoney } from "../../../utils/helpers";

export function GuestWishlistTab({
  savedRooms = [],
  currency,
  cardSurface,
  onToggleFav,
  onInspectRoom,
  onReserveRoom,
  onBrowseSuites,
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-stone-200/80 dark:border-white/10">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9a6f1d] dark:text-[#E5C17B]">
            CURATED SHORTLIST
          </span>
          <h2 className="font-luxury text-2xl sm:text-3xl font-normal mt-0.5">
            Saved Suites &amp; Villas
          </h2>
          <p className="text-xs sm:text-sm opacity-75 mt-1">
            Review your saved suites at a glance and reserve when you are ready.
          </p>
        </div>
        <span className="text-xs font-mono-code font-bold opacity-75">
          {savedRooms.length} saved item{savedRooms.length === 1 ? "" : "s"}
        </span>
      </div>

      {savedRooms.length === 0 ? (
        <div
          className={`p-8 sm:p-12 rounded-3xl border text-center space-y-4 ${cardSurface}`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] mx-auto flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-luxury text-2xl font-normal">
              Your wishlist is empty
            </h3>
            <p className="text-xs sm:text-sm opacity-70 max-w-md mx-auto">
              Tap the heart icon on any villa or suite to save it here for quick
              comparison and booking.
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {savedRooms.map((room) => {
            const imgUrl =
              room.gallery?.[0]?.url || room.image || HERO_SLIDES[0]?.url;
            return (
              <article
                key={room.id}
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
                    {room.category || "Suite"}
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
                    <h3 className="font-luxury text-xl sm:text-2xl font-normal leading-snug">
                      {room.name}
                    </h3>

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
                      {room.bed && (
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="w-3.5 h-3.5 text-[#C89B4B]" />
                          {room.bed}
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
      )}
    </section>
  );
}
