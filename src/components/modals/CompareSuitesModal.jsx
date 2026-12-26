"use client";

import React from "react";
import { X } from "lucide-react";
import { formatMoney } from "../../utils/helpers";

export function CompareSuitesModal({
  isOpen,
  onClose,
  comparedRooms,
  isDark,
  currency,
  onReserve,
}) {
  if (!isOpen || comparedRooms.length === 0) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-4xl w-full max-h-[85dvh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
          isDark
            ? "bg-[#111c21] border-white/15 text-white"
            : "bg-white border-[#E5DFD5] text-[#182026]"
        }`}
      >
        {/* Fixed Modal Header */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-500/15 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-luxury text-xl sm:text-3xl font-semibold leading-tight truncate">
              Compare Suites Side by Side
            </h3>
            <p className="text-[11px] opacity-65 md:hidden mt-0.5">
              Swipe left or right to compare ({comparedRooms.length} selected)
            </p>
          </div>
          <button
            type="button"
            aria-label="Close comparison"
            onClick={onClose}
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
              isDark
                ? "hover:bg-white/10 text-slate-200"
                : "hover:bg-stone-100 text-[#182026]"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 md:pb-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible">
            {comparedRooms.map((rm) => {
              const isBooked =
                rm.status === "Booked" || rm.status === "Occupied";
              return (
                <div
                  key={rm.id}
                  className={`w-[82%] sm:w-[65%] md:w-auto shrink-0 snap-center p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                    isDark
                      ? "bg-[#0b1215] border-white/10"
                      : "bg-[#FAF8F5] border-[#E5DFD5]"
                  }`}
                >
                  <div className="space-y-3">
                    <img
                      src={rm.gallery?.[0]?.url || rm.image}
                      alt={rm.name}
                      className="w-full h-36 sm:h-32 object-cover rounded-xl"
                    />
                    <div className="font-luxury text-xl font-semibold leading-snug line-clamp-1">
                      {rm.name}
                    </div>
                    <div className="text-xs space-y-2">
                      <div className="flex justify-between gap-2">
                        <span className="opacity-65">Nightly Rate</span>
                        <strong className="font-mono-code text-[#C89B4B]">
                          {formatMoney(rm.price, currency)}
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="opacity-65">Area</span>
                        <strong>{rm.size} m²</strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="opacity-65">Bedding</span>
                        <strong className="text-right">{rm.bed}</strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="opacity-65">Max Guests</span>
                        <strong>{rm.capacity} Guests</strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="opacity-65">View</span>
                        <strong className="text-right">{rm.view}</strong>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isBooked}
                    onClick={() => {
                      onClose();
                      onReserve(rm);
                    }}
                    className={`w-full h-10 rounded-xl text-xs font-bold transition-colors ${
                      isBooked
                        ? "bg-slate-400/30 text-slate-500 cursor-not-allowed"
                        : "bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] cursor-pointer"
                    }`}
                  >
                    {isBooked ? "Booked" : "Reserve Suite"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}