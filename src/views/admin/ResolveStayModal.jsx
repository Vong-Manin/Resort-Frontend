"use client";

/**
 * @file ResolveStayModal.jsx
 * @description Resolution workflow modal for overdue check-ins (No-Show, Reschedule, Cancel)
 * and overdue/late check-outs (Extend Stay, Late Fee, Check Out).
 */


import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CalendarPlus,
  Clock,
  LogIn,
  LogOut,
  UserX,
  XCircle,
} from "lucide-react";
import { ModalWrapper } from "./FrontDeskUI";
import { addDaysISO, diffDaysISO, getTodayISO } from "./frontDeskData";

export default function ResolveStayModal({
  booking,
  alert,
  folioBalance,
  onClose,
  onMarkNoShow,
  onCancelBooking,
  onReschedule,
  onCheckInNow,
  onExtendStay,
  onLateFeeCheckOut,
  onCheckOutNow,
  onGoToBilling,
  isDark,
  t,
}) {
  const isCheckInCase = booking?.status === "Confirmed";
  const todayISO = getTodayISO();

  const [mode, setMode] = useState(isCheckInCase ? "no-show" : "extend");
  const [reason, setReason] = useState("");
  const [newCheckIn, setNewCheckIn] = useState(todayISO);
  const [newCheckOut, setNewCheckOut] = useState(
    addDaysISO(todayISO, Math.max(1, booking?.nights || 2))
  );
  const [extraNights, setExtraNights] = useState(Math.max(1, alert?.daysLate || 1));
  const [lateFee, setLateFee] = useState(25);

  useEffect(() => {
    if (!booking) return;
    setMode(booking.status === "Confirmed" ? "no-show" : "extend");
    setReason("");
    setNewCheckIn(todayISO);
    setNewCheckOut(addDaysISO(todayISO, Math.max(1, booking.nights || 2)));
    setExtraNights(Math.max(1, alert?.daysLate || 1));
    setLateFee(25);
  }, [booking?.id, booking?.status, alert?.daysLate, todayISO]);

  if (!booking) return null;

  const nightlyRate = Math.round(
    Number(booking.total || 0) / Math.max(1, Number(booking.nights || 1))
  );
  const extensionCharge = nightlyRate * Math.max(1, Number(extraNights || 1));
  const extendedCheckOut = addDaysISO(booking.checkOut, Math.max(1, Number(extraNights || 1)));
  const rescheduleNights = diffDaysISO(newCheckIn, newCheckOut);

  const tabClass = (key) =>
    `flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
      mode === key
        ? isDark
          ? "bg-[#C89B4B]/15 border-[#C89B4B] text-[#E5C17B]"
          : "bg-[#C89B4B]/15 border-[#C89B4B] text-[#102A34]"
        : isDark
        ? "bg-transparent border-white/10 text-slate-300 hover:bg-white/5"
        : "bg-white border-[#DCD5C9] text-slate-600 hover:bg-[#F3EFE6]"
    }`;

  return (
    <ModalWrapper
      title={isCheckInCase ? "Resolve Missed / Late Check-In" : "Resolve Late / Overdue Check-Out"}
      onClose={onClose}
      t={t}
    >
      <div className="space-y-4">
        {/* Status Summary Box */}
        <div
          className={`rounded-xl border p-3.5 text-sm space-y-1.5 ${
            alert?.severity === "rose"
              ? isDark
                ? "bg-rose-500/10 border-rose-400/30"
                : "bg-rose-50 border-rose-200"
              : isDark
              ? "bg-amber-500/10 border-amber-400/30"
              : "bg-amber-50 border-amber-200"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className={`font-semibold ${t.heading}`}>
                {booking.guest}{" "}
                <span className={`font-mono-code text-xs ml-1 ${t.accentText}`}>
                  {booking.room}
                </span>
              </p>
              <p className={`text-xs font-mono-code mt-0.5 ${t.muted}`}>
                {booking.id} · {booking.checkIn} → {booking.checkOut}
              </p>
            </div>
            {alert && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                  alert.severity === "rose"
                    ? isDark
                      ? "bg-rose-500/20 text-rose-200 border-rose-400/40"
                      : "bg-white text-rose-700 border-rose-300"
                    : isDark
                    ? "bg-amber-500/20 text-amber-200 border-amber-400/40"
                    : "bg-white text-amber-800 border-amber-300"
                }`}
              >
                <AlertTriangle className="w-3 h-3" />
                {alert.label}
              </span>
            )}
          </div>
          {alert?.detail && (
            <p className={`text-xs leading-relaxed ${t.subText}`}>{alert.detail}</p>
          )}
          <p className={`text-xs pt-0.5 ${t.muted}`}>
            Payment: <strong className={t.heading}>{booking.payment}</strong> · Balance due:{" "}
            <strong className={`font-mono-code ${t.accentText}`}>${folioBalance}</strong>
          </p>
        </div>

        {/* CHECK-IN CASES: Confirmed guest did not check in */}
        {isCheckInCase && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMode("no-show")}
                className={tabClass("no-show")}
              >
                <UserX className="w-3.5 h-3.5" />
                No-Show
              </button>
              <button
                type="button"
                onClick={() => setMode("reschedule")}
                className={tabClass("reschedule")}
              >
                <CalendarClock className="w-3.5 h-3.5" />
                Reschedule
              </button>
              <button
                type="button"
                onClick={() => setMode("cancel")}
                className={tabClass("cancel")}
              >
                <XCircle className="w-3.5 h-3.5" />
                Cancel
              </button>
            </div>

            {mode === "no-show" && (
              <div className="space-y-3">
                <p className={`text-xs leading-relaxed ${t.subText}`}>
                  Marks this booking as <strong>No-Show</strong>, releases room{" "}
                  <span className="font-mono-code">{booking.room}</span> back to Ready (if
                  unoccupied), and excludes it from Old Guest &amp; VIP counts.
                </p>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Optional note (e.g. Called twice, no answer)"
                  className={`w-full resize-none border rounded-xl p-3 text-sm outline-none ${t.input}`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onCheckInNow(booking);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border ${t.outlineBtn}`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Check in now
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkNoShow(booking.id, reason.trim());
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-400 text-white"
                  >
                    <UserX className="w-3.5 h-3.5" />
                    Confirm No-Show
                  </button>
                </div>
              </div>
            )}

            {mode === "reschedule" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${t.muted}`}>
                      New Check-In
                    </label>
                    <input
                      type="date"
                      value={newCheckIn}
                      onChange={(e) => setNewCheckIn(e.target.value)}
                      className={`w-full h-10 border rounded-xl px-3 text-xs font-mono-code outline-none ${t.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${t.muted}`}>
                      New Check-Out
                    </label>
                    <input
                      type="date"
                      value={newCheckOut}
                      onChange={(e) => setNewCheckOut(e.target.value)}
                      className={`w-full h-10 border rounded-xl px-3 text-xs font-mono-code outline-none ${t.input}`}
                    />
                  </div>
                </div>
                {rescheduleNights <= 0 && (
                  <p className="text-xs text-rose-500">
                    Check-out date must be after check-in date.
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.outlineBtn}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={rescheduleNights <= 0}
                    onClick={() => {
                      onReschedule(booking.id, newCheckIn, newCheckOut, rescheduleNights);
                      onClose();
                    }}
                    className={`px-5 py-2 rounded-xl text-xs disabled:opacity-40 ${t.primaryBtn}`}
                  >
                    Save new dates
                  </button>
                </div>
              </div>
            )}

            {mode === "cancel" && (
              <div className="space-y-3">
                <p className={`text-xs leading-relaxed ${t.subText}`}>
                  Cancels this booking, frees the room, and moves it to Guest History as{" "}
                  <strong>Cancelled</strong> (not counted toward VIP).
                </p>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Cancellation reason (e.g. Guest called — flight delayed)"
                  className={`w-full resize-none border rounded-xl p-3 text-sm outline-none ${t.input}`}
                />
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.outlineBtn}`}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onCancelBooking(booking.id, reason.trim());
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-400 text-white"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Confirm Cancel
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* CHECK-OUT CASES: Checked-In guest did not check out */}
        {!isCheckInCase && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMode("extend")}
                className={tabClass("extend")}
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Extend Stay
              </button>
              <button
                type="button"
                onClick={() => setMode("late-fee")}
                className={tabClass("late-fee")}
              >
                <Clock className="w-3.5 h-3.5" />
                Late Fee
              </button>
              <button
                type="button"
                onClick={() => setMode("checkout")}
                className={tabClass("checkout")}
              >
                <LogOut className="w-3.5 h-3.5" />
                Check Out
              </button>
            </div>

            {mode === "extend" && (
              <div className="space-y-3">
                <div>
                  <label className={`block text-xs font-medium mb-1 ${t.muted}`}>
                    Add extra nights (estimated rate: ${nightlyRate}/night)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={extraNights}
                    onChange={(e) => setExtraNights(e.target.value)}
                    className={`w-full h-10 border rounded-xl px-3 text-sm font-mono-code outline-none ${t.input}`}
                  />
                </div>
                <div className={`rounded-xl border p-3 text-xs space-y-1 ${t.cardInset}`}>
                  <div className="flex justify-between">
                    <span className={t.muted}>New check-out date</span>
                    <span className={`font-mono-code font-semibold ${t.heading}`}>
                      {extendedCheckOut}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.muted}>Added to folio</span>
                    <span className={`font-mono-code font-semibold ${t.accentText}`}>
                      +${extensionCharge}
                    </span>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.outlineBtn}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onExtendStay(booking.id, Number(extraNights) || 1, extensionCharge);
                      onClose();
                    }}
                    className={`px-5 py-2 rounded-xl text-xs ${t.primaryBtn}`}
                  >
                    Extend &amp; charge folio
                  </button>
                </div>
              </div>
            )}

            {mode === "late-fee" && (
              <div className="space-y-3">
                <div>
                  <label className={`block text-xs font-medium mb-1 ${t.muted}`}>
                    Late check-out fee ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={lateFee}
                    onChange={(e) => setLateFee(e.target.value)}
                    className={`w-full h-10 border rounded-xl px-3 text-sm font-mono-code outline-none ${t.input}`}
                  />
                </div>
                <p className={`text-xs leading-relaxed ${t.subText}`}>
                  Adds a <strong>Late check-out fee</strong> line item to this guest&apos;s
                  folio. Choose whether to collect payment in Billing or check them out now.
                </p>
                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onLateFeeCheckOut(booking.id, Number(lateFee) || 0, false);
                      onClose();
                      onGoToBilling(booking);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.accentOutlineBtn}`}
                  >
                    Add fee &amp; open Billing
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLateFeeCheckOut(booking.id, Number(lateFee) || 0, true);
                      onClose();
                    }}
                    className={`px-4 py-2 rounded-xl text-xs ${t.primaryBtn}`}
                  >
                    Add fee &amp; Check Out
                  </button>
                </div>
              </div>
            )}

            {mode === "checkout" && (
              <div className="space-y-3">
                {folioBalance > 0 ? (
                  <p className={`text-xs leading-relaxed ${t.subText}`}>
                    Guest still has an unpaid balance of{" "}
                    <strong className={`font-mono-code ${t.accentText}`}>
                      ${folioBalance}
                    </strong>
                    . Collect payment first in Billing, or check out now.
                  </p>
                ) : (
                  <p className={`text-xs leading-relaxed ${t.subText}`}>
                    Folio is settled. Checking out will mark room{" "}
                    <span className="font-mono-code">{booking.room}</span> as{" "}
                    <strong>Needs cleaning</strong> for Housekeeping.
                  </p>
                )}
                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  {folioBalance > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToBilling(booking);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.accentOutlineBtn}`}
                    >
                      Collect payment
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onCheckOutNow(booking.id);
                      onClose();
                    }}
                    className={`px-5 py-2 rounded-xl text-xs ${t.primaryBtn}`}
                  >
                    Check Out Now
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </ModalWrapper>
  );
}