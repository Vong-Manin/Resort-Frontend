"use client";

import React from "react";
import { AlertCircle, Award, Printer } from "lucide-react";
import { StyledSelect, Tooltip } from "../../../components/common/UIPrimitives";
import { getFolioTotals, getGuestTier } from "../frontDeskData";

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
  isDark,
  t,
}) {
  const guestTier = getGuestTier(reservations, selectedBillingGuest);
  const vipDiscount = Math.round(folioSubtotal * guestTier.discountRate);
  const discountedBalance = Math.max(0, folioBalance - vipDiscount);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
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

        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className={`font-luxury font-semibold text-2xl print:text-slate-900 ${t.heading}`}>
                Guest folio
              </h3>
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
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <StyledSelect
              value={selectedBillingGuest.id}
              onChange={(e) => {
                const target = reservations.find((r) => r.id === e.target.value);
                setSelectedBillingId(e.target.value);
                if (target) {
                  const totals = getFolioTotals(target, folios);
                  const tier = getGuestTier(reservations, target);
                  const disc = Math.round(totals.subtotal * tier.discountRate);
                  const netBalance = Math.max(0, totals.balance - disc);
                  setPaymentAmount(netBalance > 0 ? String(netBalance) : "");
                }
              }}
              isDark={isDark}
              className="min-w-[200px]"
            >
              {reservations.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.guest} ({r.room})
                </option>
              ))}
            </StyledSelect>
            <button
              type="button"
              onClick={() => setShowAddCharge((v) => !v)}
              className={`border h-11 text-xs font-medium px-4 rounded-xl whitespace-nowrap transition-colors ${t.outlineBtn}`}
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
              value={newCharge.qty}
              onChange={(e) => setNewCharge({ ...newCharge, qty: e.target.value })}
              className={`w-16 h-10 border rounded-xl px-3 text-xs outline-none ${t.input}`}
            />
            <input
              type="number"
              required
              placeholder="Amount ($)"
              value={newCharge.amount}
              onChange={(e) => setNewCharge({ ...newCharge, amount: e.target.value })}
              className={`w-28 h-10 border rounded-xl px-3 text-xs outline-none ${t.input}`}
            />
            <button type="submit" className={`h-10 text-xs px-4 rounded-xl ${t.primaryBtn}`}>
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
                  ${item.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={`border-t pt-4 space-y-2 text-sm ${t.border}`}>
          <div className={`flex justify-between ${t.muted}`}>
            <span>Subtotal</span>
            <span className="font-mono-code">${folioSubtotal}</span>
          </div>
          {vipDiscount > 0 && (
            <div className={`flex justify-between font-medium ${t.emeraldText}`}>
              <span>VIP 5% discount ({guestTier.vipReason})</span>
              <span className="font-mono-code">-${vipDiscount}</span>
            </div>
          )}
          <div className={`flex justify-between ${t.muted}`}>
            <span>Tax and service fee</span>
            <span className="font-mono-code">${folioTax}</span>
          </div>
          <div className={`flex justify-between ${t.emeraldText}`}>
            <span>Paid so far</span>
            <span className="font-mono-code">${paidSoFar}</span>
          </div>
          <div
            className={`flex justify-between print:text-slate-900 font-semibold text-base pt-2 border-t ${t.border} ${t.heading}`}
          >
            <span>Balance due</span>
            <span className={`font-mono-code ${t.accentText}`}>${discountedBalance}</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end print:hidden">
          <Tooltip label="Print or save folio as PDF" position="top" align="right">
            <button
              type="button"
              onClick={() => window.print()}
              className={`inline-flex items-center gap-2 border text-xs font-medium px-5 py-2.5 rounded-xl transition-colors ${t.outlineBtn}`}
            >
              <Printer className="w-4 h-4" />
              Print invoice
            </button>
          </Tooltip>
        </div>
      </div>

      <div className={`border rounded-2xl p-6 space-y-5 transition-colors print:hidden ${t.card}`}>
        <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>Take payment</h3>

        <div className="grid grid-cols-2 gap-2.5">
          {["Cash", "Credit card", "Bank transfer", "Charge to room"].map((m) =>
            m === "Charge to room" ? (
              <Tooltip key={m} label="For spa, dining & tours only" position="top" align="right">
                <button
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-medium border transition-colors ${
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
                onClick={() => setPaymentMethod(m)}
                className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition-colors ${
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
              Use Cash, Credit card, or Bank transfer to settle the room folio. Charge to
              room is for spa, dining, and tours only.
            </span>
          </div>
        )}

        <div>
          <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>Amount</label>
          <input
            type="number"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
            placeholder={`$${discountedBalance}`}
            className={`w-full h-11 border rounded-xl px-4 text-sm font-mono-code outline-none ${t.input}`}
          />
        </div>

        <button
          type="button"
          disabled={paymentMethod === "Charge to room"}
          onClick={handleRecordPayment}
          className={`w-full text-sm h-11 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed ${t.primaryBtn}`}
        >
          Record payment
        </button>

        <p className={`text-xs text-center ${t.subtle}`}>
          Refunds and discounts need manager approval.
        </p>
      </div>
    </section>
  );
}