"use client";

/**
 * @file sections/BillingView.jsx
 * @description Payment Management & Guest Folio view supporting itemized charges,
 * VIP discounts, partial deposit / full payment collection, and printable tax invoices.
 */


import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Printer,
} from "lucide-react";
import { Tooltip } from "../../../components/common/UIPrimitives";
import { PaymentProgressCard, PortalBadge } from "../FrontDeskUI";
import {
  CHECK_IN_POLICY,
  checkInPaymentGate,
  checkOutPaymentGate,
  getBookingFinancials,
  getFolioTotals,
  getGuestTier,
} from "../frontDeskData";
import GuestCombobox from "@/components/common/GuestCombobox";

export default function BillingView({
  reservations,
  folios,
  selectedBillingGuest,
  setSelectedBillingId,
  activeFolioItems,
  folioSubtotal,
  folioTax,
  paidSoFar,
  folioBalance,
  showAddCharge,
  setShowAddCharge,
  newCharge,
  setNewCharge,
  handleAddFolioCharge,
  paymentMethod,
  setPaymentMethod,
  paymentAmount,
  setPaymentAmount,
  handleRecordPayment,
  financials = null,
  policy = CHECK_IN_POLICY,
  billingReturnTo = null,
  onBackFromBilling = null,
  onProceedToCheckIn = null,
  onProceedToCheckOut = null,
  isDark,
  t,
}) {
  const [showExtraPayment, setShowExtraPayment] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    setShowExtraPayment(false);
    setPaymentError("");
  }, [selectedBillingGuest?.id]);

  const activePolicy = policy || CHECK_IN_POLICY;
  const guestTier = getGuestTier(reservations, selectedBillingGuest);
  const isVoid =
    selectedBillingGuest?.status === "Cancelled" ||
    selectedBillingGuest?.status === "No-Show";

  const hasFinancials = Boolean(financials);
  const vipDiscount = hasFinancials
    ? Number(financials.discount || 0)
    : Math.round(folioSubtotal * (guestTier?.discountRate || 0));

  const netTotal = hasFinancials
    ? Number(financials.netTotal || 0)
    : Math.max(0, Number(folioSubtotal || 0) + Number(folioTax || 0) - vipDiscount);

  const discountedBalance = isVoid
    ? 0
    : hasFinancials
    ? Number(financials.balance || 0)
    : Math.max(0, Number(folioBalance || 0) - vipDiscount);

  const paidPercent = hasFinancials
    ? Number(financials.paidPercent || 0)
    : netTotal > 0
    ? Math.min(100, Math.round((Number(paidSoFar || 0) / netTotal) * 100))
    : 100;

  const paymentStatus = hasFinancials
    ? financials.status
    : !isVoid && discountedBalance <= 0 && netTotal > 0
    ? "Paid"
    : Number(paidSoFar || 0) > 0
    ? "Partial"
    : "Pending";

  const resolvedFinancials = hasFinancials
    ? { ...financials, isVoid, balance: discountedBalance }
    : {
        subtotal: Number(folioSubtotal || 0),
        tax: Number(folioTax || 0),
        discount: vipDiscount,
        discountRate: Number(guestTier?.discountRate || 0),
        tierLabel: guestTier?.label || null,
        netTotal,
        paid: Number(paidSoFar || 0),
        balance: discountedBalance,
        paidPercent,
        status: paymentStatus,
        isVoid,
      };

  const isWaitingCheckIn = selectedBillingGuest?.status === "Confirmed";
  const isInHouse = selectedBillingGuest?.status === "Checked-In";
  const isSettled = !isVoid && discountedBalance <= 0;

  const checkInGate = checkInPaymentGate(resolvedFinancials, activePolicy);
  const checkOutGate = checkOutPaymentGate(resolvedFinancials);

  const policyGate = isVoid
    ? null
    : isWaitingCheckIn
    ? checkInGate
    : isInHouse
    ? checkOutGate.allowed
      ? { allowed: true, message: checkOutGate.message }
      : { allowed: false, reason: checkOutGate.reason }
    : discountedBalance > 0
    ? {
        allowed: false,
        reason: `Remaining balance of $${discountedBalance.toLocaleString()} is due.`,
      }
    : { allowed: true, message: "Paid in full ($0 due)." };

  const showNextStepCard =
    !isVoid && (isSettled || (isWaitingCheckIn && checkInGate.allowed));

  // Quick-fill amount chips for partial deposits & full settlement
  const minShortfall =
    isWaitingCheckIn && !checkInGate.allowed ? checkInGate.shortfall : 0;
  const halfAmount = Math.ceil(discountedBalance * 0.5);
  const depositPctLabel = Math.round((activePolicy.minDepositRate || 0.3) * 100);

  const quickAmounts = [];
  if (discountedBalance > 0) {
    quickAmounts.push({ label: `Full ($${discountedBalance.toLocaleString()})`, value: discountedBalance });
    if (
      activePolicy.mode === "PARTIAL_DEPOSIT" &&
      minShortfall > 0 &&
      minShortfall < discountedBalance
    ) {
      quickAmounts.push({
        label: `Min ${depositPctLabel}% ($${minShortfall.toLocaleString()})`,
        value: minShortfall,
      });
    }
    if (
      halfAmount > 0 &&
      halfAmount < discountedBalance &&
      halfAmount !== minShortfall
    ) {
      quickAmounts.push({
        label: `50% ($${halfAmount.toLocaleString()})`,
        value: halfAmount,
      });
    }
  }

  // Map reservations to the format GuestCombobox expects
  const guestOptions = reservations.map((r) => ({
    bookingId: r.id,
    name: r.guest,
    room: r.room,
  }));

  const selectedGuestOption = {
    bookingId: selectedBillingGuest.id,
    name: selectedBillingGuest.guest,
    room: selectedBillingGuest.room,
  };

  const handleSelectGuest = (guestOption) => {
    const target = reservations.find((r) => r.id === guestOption.bookingId);
    setSelectedBillingId(guestOption.bookingId);
    setShowExtraPayment(false);
    setPaymentError("");

    if (target) {
      const fin =
        typeof getBookingFinancials === "function"
          ? getBookingFinancials(target, folios, reservations)
          : (() => {
              const totals = getFolioTotals(target, folios);
              const tier = getGuestTier(reservations, target);
              const disc = Math.round(totals.subtotal * tier.discountRate);
              return { balance: Math.max(0, totals.balance - disc) };
            })();
      setPaymentAmount(fin.balance > 0 ? String(fin.balance) : "");
    }
  };

  const onSubmitPayment = () => {
    if (paymentMethod === "Charge to room") return;
    const amt = Number(paymentAmount);
    if (!amt || amt <= 0) {
      setPaymentError("Enter a payment amount greater than $0.");
      return;
    }
    setPaymentError("");
    handleRecordPayment();
  };

  const backLabel =
    billingReturnTo === "Check-in & Check-out"
      ? "Back to Arrivals"
      : `Back to ${billingReturnTo}`;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* LEFT: GUEST FOLIO & INVOICE */}
      <div
        className={`lg:col-span-2 border rounded-2xl p-6 transition-colors print:border-0 print:bg-white print:text-slate-900 ${t.card}`}
      >
        <div className="hidden print:flex items-center gap-3 pb-4 mb-4 border-b border-slate-300">
          <img
            src="/logo.svg"
            alt="Sea Breeze Logo"
            className="w-12 h-12 rounded-full object-contain"
          />
          <div>
            <h2 className="font-luxury text-2xl font-semibold">Sea Breeze Resort</h2>
            <p className="text-xs text-slate-500">Guest Folio &amp; Tax Invoice</p>
          </div>
        </div>

        {billingReturnTo && onBackFromBilling && (
          <button
            type="button"
            onClick={onBackFromBilling}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold mb-3 hover:underline cursor-pointer print:hidden ${t.accentText}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {backLabel}
          </button>
        )}

        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className={`font-luxury font-semibold text-2xl print:text-slate-900 ${t.heading}`}>
                Guest folio
              </h3>
              <span className="print:hidden">
                <PortalBadge
                  status={resolvedFinancials.status}
                  label={
                    resolvedFinancials.status === "Partial"
                      ? `Partial · ${resolvedFinancials.paidPercent}%`
                      : undefined
                  }
                  isDark={isDark}
                />
              </span>
              {guestTier.label === "VIP" && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    isDark
                      ? "bg-[#C89B4B]/20 text-[#E5C17B] border-[#C89B4B]/45"
                      : "bg-[#C89B4B]/15 text-[#9A6F26] border-[#C89B4B]/45"
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  VIP · 5% Discount Applied
                </span>
              )}
            </div>
            <p className={`text-xs mt-1 ${t.muted}`}>
              {selectedBillingGuest.guest} ·{" "}
              <span className={`font-mono-code ${t.accentText}`}>
                {selectedBillingGuest.id}
              </span>{" "}
              · Room{" "}
              <span className="font-mono-code">{selectedBillingGuest.room}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <div className="min-w-[220px]">
              <GuestCombobox
                guests={guestOptions}
                selectedGuest={selectedGuestOption}
                onSelect={handleSelectGuest}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAddCharge((v) => !v)}
              className={`border h-11 text-xs font-medium px-4 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${t.outlineBtn}`}
            >
              + Add charge
            </button>
          </div>
        </div>

        {showAddCharge && (
          <form
            onSubmit={handleAddFolioCharge}
            className={`mb-5 p-4 rounded-xl border flex flex-wrap gap-3 items-end print:hidden ${t.cardInset}`}
          >
            <input
              type="text"
              required
              placeholder="Charge description"
              value={newCharge.desc}
              onChange={(e) => setNewCharge({ ...newCharge, desc: e.target.value })}
              className={`flex-1 min-w-[180px] h-10 border rounded-xl px-3 text-xs outline-none ${t.input}`}
            />
            <input
              type="number"
              min={1}
              aria-label="Quantity"
              value={newCharge.qty}
              onChange={(e) => setNewCharge({ ...newCharge, qty: e.target.value })}
              className={`w-16 h-10 border rounded-xl px-3 text-xs outline-none ${t.input}`}
            />
            <input
              type="number"
              required
              min={1}
              placeholder="Amount ($)"
              value={newCharge.amount}
              onChange={(e) => setNewCharge({ ...newCharge, amount: e.target.value })}
              className={`w-28 h-10 border rounded-xl px-3 text-xs outline-none ${t.input}`}
            />
            <button
              type="submit"
              className={`h-10 text-xs px-4 rounded-xl cursor-pointer ${t.primaryBtn}`}
            >
              Add
            </button>
          </form>
        )}

        <table className="w-full text-left border-collapse text-sm mb-6">
          <thead>
            <tr className={`border-b text-sm ${t.border} ${t.muted}`}>
              <th className="pb-3 font-semibold">Description</th>
              <th className="pb-3 font-semibold text-center">Qty</th>
              <th className="pb-3 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${t.divider}`}>
            {activeFolioItems.map((item) => (
              <tr key={item.id}>
                <td className={`py-3.5 print:text-slate-900 ${t.bodyText}`}>{item.desc}</td>
                <td className={`py-3.5 text-center font-mono-code text-xs ${t.muted}`}>
                  {item.qty}
                </td>
                <td className={`py-3.5 text-right font-mono-code print:text-slate-900 ${t.bodyText}`}>
                  ${Number(item.amount).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={`border-t pt-4 space-y-2 text-sm ${t.border}`}>
          <div className={`flex justify-between ${t.muted}`}>
            <span>Subtotal</span>
            <span className="font-mono-code">${Number(folioSubtotal).toLocaleString()}</span>
          </div>
          {vipDiscount > 0 && (
            <div className={`flex justify-between font-medium ${t.emeraldText}`}>
              <span>
                VIP 5% discount{guestTier.vipReason ? ` (${guestTier.vipReason})` : ""}
              </span>
              <span className="font-mono-code">-${vipDiscount.toLocaleString()}</span>
            </div>
          )}
          <div className={`flex justify-between ${t.muted}`}>
            <span>Tax and service fee</span>
            <span className="font-mono-code">${Number(folioTax).toLocaleString()}</span>
          </div>
          <div className={`flex justify-between ${t.emeraldText}`}>
            <span>Paid so far</span>
            <span className="font-mono-code">${Number(paidSoFar).toLocaleString()}</span>
          </div>
          <div
            className={`flex justify-between print:text-slate-900 font-semibold text-base pt-2 border-t ${t.border} ${t.heading}`}
          >
            <span>Balance due</span>
            <span className={`font-mono-code ${discountedBalance > 0 ? t.accentText : t.emeraldText}`}>
              ${discountedBalance.toLocaleString()}
            </span>
          </div>
        </div>

        {!isVoid && (
          <div className="mt-5 print:hidden">
            <PaymentProgressCard
              financials={resolvedFinancials}
              policyGate={policyGate}
              isDark={isDark}
              t={t}
            />
          </div>
        )}

        <div className="mt-6 flex justify-end print:hidden">
          <Tooltip label="Print or save folio as PDF" position="top" align="right">
            <button
              type="button"
              onClick={() => window.print()}
              className={`inline-flex items-center gap-2 border text-xs font-medium px-5 py-2.5 rounded-xl transition-colors cursor-pointer ${t.outlineBtn}`}
            >
              <Printer className="w-4 h-4" />
              Print invoice
            </button>
          </Tooltip>
        </div>
      </div>

      {/* RIGHT: NEXT STEP & TAKE PAYMENT */}
      <div className={`border rounded-2xl p-6 space-y-5 transition-colors print:hidden ${t.card}`}>
        <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
          {isSettled && !showExtraPayment ? "Payment complete" : "Take payment"}
        </h3>

        {isVoid ? (
          <div
            className={`rounded-2xl border p-4 text-xs leading-relaxed ${
              isDark
                ? "bg-white/5 border-white/10 text-slate-300"
                : "bg-[#FAF8F4] border-[#DCD5C9] text-slate-600"
            }`}
          >
            This booking is <strong>{selectedBillingGuest.status}</strong> and is not
            eligible for payment collection, check-in, or check-out.
          </div>
        ) : (
          <>
            {/* One-Click Next Step Card (appears as soon as Paid or Deposit Policy is met) */}
            {showNextStepCard && (
              <div
                className={`rounded-2xl border p-4 space-y-3 ${
                  isSettled
                    ? isDark
                      ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-100"
                      : "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : isDark
                    ? "bg-[#C89B4B]/12 border-[#C89B4B]/35 text-[#F3DFB4]"
                    : "bg-[#C89B4B]/10 border-[#C89B4B]/35 text-[#6F4E12]"
                }`}
              >
                <div className="flex items-start gap-2.5 text-xs">
                  {isSettled ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                  ) : (
                    <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#C89B4B]" />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {isSettled
                        ? "Paid in full ($0 due)"
                        : `Deposit verified (${resolvedFinancials.paidPercent}% paid)`}
                    </p>
                    <p className="opacity-85 mt-0.5">
                      {selectedBillingGuest.guest} · {selectedBillingGuest.room}
                      {!isSettled &&
                        ` · $${discountedBalance.toLocaleString()} due at check-out`}
                    </p>
                  </div>
                </div>

                {isWaitingCheckIn && onProceedToCheckIn && (
                  <button
                    type="button"
                    onClick={() => onProceedToCheckIn(selectedBillingGuest)}
                    className={`w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${t.primaryBtn}`}
                  >
                    Continue to Check-In →
                  </button>
                )}

                {isInHouse && isSettled && onProceedToCheckOut && (
                  <button
                    type="button"
                    onClick={() => onProceedToCheckOut(selectedBillingGuest)}
                    className={`w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${t.primaryBtn}`}
                  >
                    Check out guest →
                  </button>
                )}
              </div>
            )}

            {/* Collapse redundant $0 payment form until staff opt into an adjustment */}
            {isSettled && !showExtraPayment ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setShowExtraPayment(true)}
                  className={`w-full py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${t.outlineBtn}`}
                >
                  + Record adjustment / extra payment
                </button>
                <p className={`text-xs text-center ${t.subtle}`}>
                  Refunds and discounts need manager approval.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  {["Cash", "Credit card", "Bank transfer", "Charge to room"].map((m) =>
                    m === "Charge to room" ? (
                      <Tooltip key={m} label="For spa, dining & tours only" position="top" align="right">
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentMethod(m);
                            setPaymentError("");
                          }}
                          className={`w-full py-2.5 px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                            paymentMethod === m ? t.payMethodActive : t.payMethodIdle
                          }`}
                        >
                          {m}
                        </button>
                      </Tooltip>
                    ) : (
                      <button
                        type="button"
                        key={m}
                        onClick={() => {
                          setPaymentMethod(m);
                          setPaymentError("");
                        }}
                        className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          paymentMethod === m ? t.payMethodActive : t.payMethodIdle
                        }`}
                      >
                        {m}
                      </button>
                    )
                  )}
                </div>

                {paymentMethod === "Charge to room" && (
                  <div
                    className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                      isDark
                        ? "bg-amber-500/10 border-amber-400/30 text-amber-200"
                        : "bg-amber-50 border-amber-200 text-amber-800"
                    }`}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Use Cash, Credit card, or Bank transfer to settle the room folio.
                      Charge to room is for spa, dining, and tours only.
                    </span>
                  </div>
                )}

                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>
                    Amount
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={paymentAmount}
                    onChange={(e) => {
                      setPaymentAmount(e.target.value);
                      if (paymentError) setPaymentError("");
                    }}
                    placeholder={`$${discountedBalance}`}
                    className={`w-full h-11 border rounded-xl px-4 text-sm font-mono-code outline-none ${t.input}`}
                  />

                  {quickAmounts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {quickAmounts.map((chip) => (
                        <button
                          type="button"
                          key={chip.label}
                          onClick={() => {
                            setPaymentAmount(String(chip.value));
                            setPaymentError("");
                          }}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${t.outlineBtn}`}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {paymentError && (
                  <p role="alert" className="text-xs font-medium text-rose-500">
                    {paymentError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={paymentMethod === "Charge to room"}
                  onClick={onSubmitPayment}
                  className={`w-full text-sm h-11 rounded-xl cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${t.primaryBtn}`}
                >
                  Record payment
                </button>

                {isSettled && showExtraPayment && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowExtraPayment(false);
                      setPaymentError("");
                    }}
                    className={`w-full text-xs font-medium hover:underline cursor-pointer ${t.muted}`}
                  >
                    Cancel adjustment
                  </button>
                )}

                <p className={`text-xs text-center ${t.subtle}`}>
                  Refunds and discounts need manager approval.
                </p>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}