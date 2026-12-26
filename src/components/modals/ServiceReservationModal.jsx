"use client";

import React from "react";
import { X } from "lucide-react";
import { formatMoney } from "../../utils/helpers";

export function ServiceReservationModal({
  service,
  onClose,
  isDark,
  currency,
  onConfirm,
}) {
  if (!service) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-md w-full max-h-[86dvh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
          isDark
            ? "bg-[#111c21] border-white/15 text-white"
            : "bg-white border-[#E5DFD5] text-[#182026]"
        }`}
      >
        <img
          src={service.image}
          alt={service.name}
          className="w-full h-40 sm:h-44 object-cover shrink-0"
        />
        <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs font-bold uppercase text-[#C89B4B]">
                {service.category} · {service.duration}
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
          <p className="text-sm opacity-80 leading-relaxed">
            {service.description}
          </p>
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-500/15">
            <span className="font-mono-code text-lg font-bold text-[#C89B4B]">
              {formatMoney(service.price, currency)}
            </span>
            <button
              type="button"
              onClick={() => onConfirm(service)}
              className="h-10 px-5 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer transition-colors"
            >
              Confirm Reservation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}