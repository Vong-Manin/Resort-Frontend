"use client";

/**
 * @file ReservationDetailModal.jsx
 * @description Read-only reservation overview modal with stay alerts, VIP tier badge,
 * payment progress summary, preferences/notes, and status-aware quick actions.
 */


import React from "react";
import {
  AlertTriangle,
  Award,
  BedDouble,
  CalendarDays,
  ClipboardCheck,
  History,
  LogIn,
  LogOut,
  Mail,
  Phone,
  Receipt,
  StickyNote,
  UserCheck,
  Users,
} from "lucide-react";
import { ModalWrapper, PaymentProgressCard, PortalBadge } from "./FrontDeskUI";
import {
  CHECK_IN_POLICY,
  checkInPaymentGate,
  checkOutPaymentGate,
  getGuestKey,
} from "./frontDeskData";

export default function ReservationDetailModal({
  booking,
  alert,
  tier,
  folioTotals,
  financials = null,
  policy = CHECK_IN_POLICY,
  onClose,
  onOpenChecklist,
  onOpenGuestHistory,
  onGoToBilling,
  onResolveBooking,
  onCheckIn,
  onCheckOut,
  isDark,
  t,
}) {
  if (!booking) return null;

  const isNoShow = booking.status === "No-Show";
  const isCancelled = booking.status === "Cancelled";
  const isRejected = booking.status === "Rejected";
  const isInactive = isCancelled || isNoShow || isRejected;
  const isPending = booking.status === "Pending";
  const isConfirmed = booking.status === "Confirmed";
  const isCheckedIn = booking.status === "Checked-In";
  const isCheckedOut = booking.status === "Checked-Out";

  const items = folioTotals?.items || [];
  const extraItems = items.slice(1);

  const hasFinancials = Boolean(financials);
  const subtotal = hasFinancials
    ? Number(financials.subtotal || 0)
    : Number(folioTotals?.subtotal || 0);
  const tax = hasFinancials
    ? Number(financials.tax || 0)
    : Number(folioTotals?.tax || 0);
  const paid = hasFinancials
    ? Number(financials.paid || 0)
    : Number(folioTotals?.paid || 0);

  // Keep VIP discount active internally without displaying "5%"
  const isVip = tier?.label === "VIP" && !isInactive;
  const vipDiscount = hasFinancials
    ? Number(financials.discount || 0)
    : isVip
    ? Math.round(subtotal * (tier?.discountRate || 0))
    : 0;

  const netTotal = hasFinancials
    ? Number(financials.netTotal || 0)
    : Math.max(0, Number(folioTotals?.total || 0) - vipDiscount);

  const netBalance = isInactive
    ? 0
    : hasFinancials
    ? Number(financials.balance || 0)
    : Math.max(0, Number(folioTotals?.balance || 0) - vipDiscount);

  const paidPercent = hasFinancials
    ? Number(financials.paidPercent || 0)
    : netTotal > 0
    ? Math.min(100, Math.round((paid / netTotal) * 100))
    : 100;

  const paymentStatus = hasFinancials
    ? financials.status
    : !isInactive && netBalance <= 0 && netTotal > 0
    ? "Paid"
    : paid > 0
    ? "Partial"
    : "Pending";

  const resolvedFinancials = hasFinancials
    ? { ...financials, isVoid: isInactive, balance: netBalance }
    : {
        subtotal,
        tax,
        discount: vipDiscount,
        discountRate: isVip ? Number(tier?.discountRate || 0) : 0,
        tierLabel: isVip ? tier?.label : null,
        netTotal,
        paid,
        balance: netBalance,
        paidPercent,
        status: paymentStatus,
        isVoid: isInactive,
      };

  const outGate = checkOutPaymentGate(resolvedFinancials);
  const policyGate = isInactive
    ? null
    : isConfirmed
    ? checkInPaymentGate(resolvedFinancials, policy)
    : isCheckedIn
    ? outGate.allowed
      ? { allowed: true, message: outGate.message }
      : { allowed: false, reason: outGate.reason }
    : isCheckedOut
    ? netBalance > 0
      ? {
          allowed: false,
          reason: `Remaining balance of $${netBalance.toLocaleString()} must be settled in Billing.`,
        }
      : { allowed: true, message: "Paid in full ($0 due)." }
    : null;

  const noteLines = String(booking.notes || "")
    .split(" | ")
    .map((line) => line.trim())
    .filter(Boolean);

  const alertBoxClass =
    alert?.severity === "rose"
      ? isDark
        ? "bg-rose-500/10 border-rose-400/30 text-rose-200"
        : "bg-rose-50 border-rose-200 text-rose-800"
      : alert?.severity === "amber"
      ? isDark
        ? "bg-amber-500/10 border-amber-400/30 text-amber-200"
        : "bg-amber-50 border-amber-200 text-amber-800"
      : isDark
      ? "bg-sky-500/10 border-sky-400/30 text-sky-200"
      : "bg-sky-50 border-sky-200 text-sky-800";

  return (
    <ModalWrapper title="Booking Details" onClose={onClose} t={t}>
      <div className="space-y-4">
        {/* Header: Guest, Loyalty Mark & Booking Status */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className={`font-semibold text-lg leading-snug ${t.heading}`}>
                {booking.guest}
              </h4>

              {tier?.label === "VIP" && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                    isDark
                      ? "bg-[#C89B4B]/20 text-[#E5C17B] border-[#C89B4B]/45"
                      : "bg-[#C89B4B]/15 text-[#9A6F26] border-[#C89B4B]/45"
                  }`}
                >
                  <Award className="w-3 h-3" />
                  VIP
                </span>
              )}

              {tier?.label === "Old Guest" && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                    isDark
                      ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
                      : "bg-sky-50 text-sky-700 border-sky-200"
                  }`}
                >
                  <UserCheck className="w-3 h-3" />
                  Old Guest · {tier.timesStayed}x
                </span>
              )}
            </div>

            <p className={`font-mono-code text-xs mt-1 ${t.accentText}`}>{booking.id}</p>
          </div>

          <div className="shrink-0">
            {isNoShow ? (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                  isDark
                    ? "bg-slate-500/20 text-slate-300 border-slate-400/30"
                    : "bg-slate-100 text-slate-700 border-slate-300"
                }`}
              >
                ● No-Show
              </span>
            ) : (
              <PortalBadge status={booking.status} isDark={isDark} />
            )}
          </div>
        </div>

        {/* Stay Alert Banner (Missed Check-In / Overdue Out / Today) */}
        {alert && (
          <div className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${alertBoxClass}`}>
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{alert.label}</p>
              {alert.detail && <p className="mt-0.5 opacity-90">{alert.detail}</p>}
            </div>
          </div>
        )}

        {/* Stay & Contact Summary */}
        <div className={`rounded-xl border p-3.5 space-y-2.5 text-xs ${t.cardInset}`}>
          <div className="flex items-center gap-2">
            <BedDouble className={`w-4 h-4 shrink-0 ${t.accentText}`} />
            <span className={`font-semibold ${t.heading}`}>
              <span className="font-mono-code mr-1.5">{booking.room}</span>
              {booking.roomName || "Resort Room"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className={`inline-flex items-center gap-1.5 ${t.subText}`}>
              <CalendarDays className={`w-3.5 h-3.5 ${t.muted}`} />
              <span className="font-mono-code">
                {booking.checkIn} → {booking.checkOut}
              </span>
            </span>
            <span className={`inline-flex items-center gap-1.5 ${t.muted}`}>
              <Users className="w-3.5 h-3.5" />
              {booking.nights} night{booking.nights === 1 ? "" : "s"} ·{" "}
              {booking.guestsCount || 2} guest{(booking.guestsCount || 2) === 1 ? "" : "s"}
            </span>
          </div>

          {(booking.email || booking.phone) && (
            <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 border-t ${t.border}`}>
              {booking.email && (
                <span className={`inline-flex items-center gap-1.5 ${t.subText}`}>
                  <Mail className={`w-3.5 h-3.5 ${t.muted}`} />
                  {booking.email}
                </span>
              )}
              {booking.phone && (
                <span className={`inline-flex items-center gap-1.5 font-mono-code ${t.subText}`}>
                  <Phone className={`w-3.5 h-3.5 ${t.muted}`} />
                  {booking.phone}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Billing Summary */}
        <div className={`rounded-xl border p-3.5 space-y-3 text-xs ${t.cardInset}`}>
          <div className="flex items-center justify-between">
            <span className={`font-semibold inline-flex items-center gap-1.5 ${t.heading}`}>
              <Receipt className={`w-3.5 h-3.5 ${t.accentText}`} />
              Payment Summary
            </span>
            {isInactive && (
              <span className={t.muted}>
                {isNoShow
                  ? "No-Show (not counted)"
                  : isRejected
                  ? "Rejected (not counted)"
                  : "Cancelled (not counted)"}
              </span>
            )}
          </div>

          <div className={`space-y-1.5 ${isInactive ? "opacity-60" : ""}`}>
            <div className="flex justify-between">
              <span className={t.muted}>
                Room &amp; charges ({items.length} item{items.length === 1 ? "" : "s"})
              </span>
              <span className={`font-mono-code ${isInactive ? "line-through" : ""} ${t.bodyText}`}>
                ${subtotal.toLocaleString()}
              </span>
            </div>

            {extraItems.length > 0 && (
              <div className={`pl-3 space-y-0.5 ${t.muted}`}>
                {extraItems.map((item) => (
                  <div key={item.id} className="flex justify-between gap-2">
                    <span className="truncate">+ {item.desc}</span>
                    <span className="font-mono-code shrink-0">${item.amount}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between">
              <span className={t.muted}>Tax (10%)</span>
              <span className={`font-mono-code ${isInactive ? "line-through" : ""} ${t.bodyText}`}>
                ${tax.toLocaleString()}
              </span>
            </div>

            {vipDiscount > 0 && (
              <div className="flex justify-between">
                <span className={t.emeraldText}>VIP discount</span>
                <span className={`font-mono-code font-semibold ${t.emeraldText}`}>
                  -${vipDiscount.toLocaleString()}
                </span>
              </div>
            )}

            {isInactive && (
              <div className={`flex justify-between pt-2 border-t font-semibold ${t.border}`}>
                <span className={t.heading}>Original total</span>
                <span className="font-mono-code line-through text-slate-400">
                  ${netTotal.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {!isInactive && (
            <PaymentProgressCard
              financials={resolvedFinancials}
              policyGate={policyGate}
              onCollectPayment={() => onGoToBilling(booking)}
              isDark={isDark}
              t={t}
            />
          )}
        </div>

        {/* Preferences & Notes */}
        {(booking.preferences || noteLines.length > 0) && (
          <div className={`rounded-xl border p-3.5 space-y-2 text-xs ${t.cardInset}`}>
            <div className={`font-semibold inline-flex items-center gap-1.5 ${t.heading}`}>
              <StickyNote className={`w-3.5 h-3.5 ${t.accentText}`} />
              Preferences &amp; Notes
            </div>

            {booking.preferences && (
              <p className={`leading-relaxed ${t.subText}`}>
                <strong className={t.heading}>Preferences:</strong> {booking.preferences}
              </p>
            )}

            {noteLines.length > 0 && (
              <ul className={`space-y-1 ${t.subText}`}>
                {noteLines.map((line, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {line}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Status-Aware Action Buttons */}
        <div className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t ${t.border}`}>
          <button
            type="button"
            onClick={() => onOpenGuestHistory(getGuestKey(booking))}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${t.outlineBtn}`}
          >
            <History className="w-3.5 h-3.5" />
            Guest History
          </button>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {isConfirmed && (
              <>
                {alert && (alert.isOverdue || alert.severity === "amber") && (
                  <button
                    type="button"
                    onClick={() => onResolveBooking(booking)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      alert.isOverdue
                        ? "bg-rose-500 hover:bg-rose-400 text-white"
                        : t.accentOutlineBtn + " border"
                    }`}
                  >
                    Resolve
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenChecklist(booking)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${t.outlineBtn}`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  Checklist
                </button>
                <button
                  type="button"
                  onClick={() => onCheckIn(booking)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs ${t.primaryBtn}`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Check In
                </button>
              </>
            )}

            {isCheckedIn && (
              <>
                {alert && (alert.isOverdue || alert.severity === "amber") && (
                  <button
                    type="button"
                    onClick={() => onResolveBooking(booking)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      alert.isOverdue
                        ? "bg-rose-500 hover:bg-rose-400 text-white"
                        : t.accentOutlineBtn + " border"
                    }`}
                  >
                    Resolve
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onGoToBilling(booking)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${t.accentOutlineBtn}`}
                >
                  <Receipt className="w-3.5 h-3.5" />
                  Billing
                </button>
                <button
                  type="button"
                  onClick={() => onCheckOut(booking.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs ${t.primaryBtn}`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Check Out
                </button>
              </>
            )}

            {isCheckedOut && (
              <button
                type="button"
                onClick={() => onGoToBilling(booking)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs ${t.primaryBtn}`}
              >
                <Receipt className="w-3.5 h-3.5" />
                {netBalance > 0
                  ? `Settle $${netBalance.toLocaleString()}`
                  : "Open Folio"}
              </button>
            )}

            {(isInactive || isPending) && (
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-colors ${t.outlineBtn}`}
              >
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
}