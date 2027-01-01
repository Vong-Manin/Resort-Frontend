"use client";

/**
 * @file sections/bookingManagement/ServicePaymentModal.jsx
 * @description Quick payment collection modal triggered before starting an unpaid
 * "Pay on arrival" service booking (Cash, Card, KHQR, or Charge to Room).
 */


import React, { useState } from "react";
import { Check } from "lucide-react";
import { ModalWrapper } from "../../FrontDeskUI";

export default function ServicePaymentModal({
  booking,
  onClose,
  onConfirm,
  onPayNow,
  t = {},
}) {
  const [payMethod, setPayMethod] = useState("Cash");

  if (!booking) return null;

  const isPaid = Number(booking.balance || 0) <= 0;
  const isChargeToRoom = payMethod === "Charge to Room";

  return (
    <ModalWrapper title={`Payment · ${booking.id}`} onClose={onClose} t={t}>
      <div className="space-y-4 text-xs">
        <div>
          <p className={`font-semibold text-sm ${t.heading}`}>
            Collect Payment to Start Service
          </p>
          <p className={`mt-1 ${t.muted}`}>
            {booking.guest} · {booking.itemTitle} has a{" "}
            <strong className="text-rose-600 dark:text-rose-300">
              ${booking.balance.toLocaleString()} due
            </strong>{" "}
            (Pay on arrival).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {["Cash", "Card", "KHQR", "Charge to Room"].map((method) => {
            const active = payMethod === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => setPayMethod(method)}
                className={`h-10 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  active ? t.payMethodActive : t.payMethodIdle
                }`}
              >
                {method}
              </button>
            );
          })}
        </div>

        <div
          className={`flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t ${t.border}`}
        >
            <div className="flex flex-col-reverse sm:flex-row gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => {
                onConfirm(booking, payMethod);
                onClose();
              }}
              className={`h-9 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
            >
              <Check className="w-3.5 h-3.5" />
              {isPaid
                ? "Start Service"
                : isChargeToRoom
                ? "Charge to Room & Start"
                : `Collect (${payMethod}) & Start`}
            </button>
          </div>
          {onPayNow && !isPaid ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onPayNow(booking);
              }}
              className={`h-9 px-3.5 rounded-xl border text-xs font-semibold cursor-pointer ${t.outlineBtn}`}
            >
              Pay now →
            </button>
          ) : (
            <span />
          )}

          
        </div>
      </div>
    </ModalWrapper>
  );
}