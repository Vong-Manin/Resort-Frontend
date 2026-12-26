"use client";

import React, { useState, useMemo } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  Printer,
  QrCode,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { HERO_SLIDES } from "../../../data/media";
import { formatMoney, printOfficialReceipt } from "../../../utils/helpers";
import { StatusBadge } from "../../../components/common/UIPrimitives";
import { LuxuryReceiptVoucher } from "../../../components/common/LuxuryReceiptVoucher";

const STAY_FILTER_TABS = [
  { id: "all", label: "All Stays" },
  { id: "confirmed", label: "Upcoming" },
  { id: "cancelled", label: "Trash / Cancelled" },
];

export function GuestStaysTab({
  list = [],
  stats,
  rooms = [],
  isDark,
  currency,
  cardSurface,
  onCancelRes,
}) {
  const [stayTab, setStayTab] = useState("all");
  const [voucherRes, setVoucherRes] = useState(null);
  const [confirmCancelId, setConfirmCancelId] = useState(null);

  const visibleStays = useMemo(() => {
    if (stayTab === "confirmed") {
      return list.filter((r) => String(r.status).toLowerCase() === "confirmed");
    }
    if (stayTab === "cancelled") {
      return list.filter((r) => String(r.status).toLowerCase() === "cancelled");
    }
    return list;
  }, [list, stayTab]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div
          className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border space-y-1.5 sm:space-y-2 ${cardSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] opacity-65">
              Total Stays
            </span>
            <CalendarCheck2 className="w-4 h-4 text-[#C89B4B] shrink-0" />
          </div>
          <div className="font-mono-code text-xl sm:text-3xl font-bold">
            {stats.totalCount}
          </div>
          <p className="text-[11px] sm:text-xs opacity-65">
            All recorded reservations
          </p>
        </div>

        <div
          className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border space-y-1.5 sm:space-y-2 ${cardSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] opacity-65">
              Upcoming
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          </div>
          <div className="font-mono-code text-xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.confirmedCount}
          </div>
          <p className="text-[11px] sm:text-xs opacity-65">
            Confirmed &amp; active
          </p>
        </div>

        <div
          className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border space-y-1.5 sm:space-y-2 ${cardSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] opacity-65">
              Cancelled
            </span>
            <Trash2 className="w-4 h-4 text-rose-500 shrink-0" />
          </div>
          <div className="font-mono-code text-xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400">
            {stats.cancelledCount}
          </div>
          <p className="text-[11px] sm:text-xs opacity-65">
            Cancelled bookings
          </p>
        </div>

        <div
          className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border space-y-1.5 sm:space-y-2 ${cardSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] opacity-65">
              Active Spend
            </span>
            <CreditCard className="w-4 h-4 text-[#C89B4B] shrink-0" />
          </div>
          <div className="font-mono-code text-lg sm:text-2xl xl:text-3xl font-bold text-[#9a6f1d] dark:text-[#E5C17B] truncate">
            {formatMoney(stats.activeSpend, currency)}
          </div>
          <p className="text-[11px] sm:text-xs opacity-65">
            Confirmed stays total
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 border-b border-stone-200/80 dark:border-white/10">
        <div className="flex overflow-x-auto sm:flex-wrap items-center gap-2 pb-1 sm:pb-0">
          {STAY_FILTER_TABS.map((tab) => {
            const active = stayTab === tab.id;
            const count =
              tab.id === "all"
                ? stats.totalCount
                : tab.id === "confirmed"
                  ? stats.confirmedCount
                  : stats.cancelledCount;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStayTab(tab.id);
                  setConfirmCancelId(null);
                }}
                className={`h-9 sm:h-10 px-3.5 sm:px-4 rounded-2xl text-xs font-bold inline-flex items-center gap-2 border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#102A34] text-[#F1D399] border-[#102A34] dark:bg-[#C89B4B] dark:text-[#091217] dark:border-[#C89B4B] shadow-sm"
                    : isDark
                      ? "bg-[#111c21] border-white/10 text-slate-300 hover:border-[#C89B4B]/60"
                      : "bg-white border-stone-200 text-[#182026] hover:border-[#102A34]/40"
                }`}
              >
                {tab.id === "cancelled" && <Trash2 className="w-3.5 h-3.5" />}
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md font-mono-code text-[11px] ${
                    active
                      ? "bg-[#F1D399]/20 text-[#F1D399] dark:bg-[#091217]/20 dark:text-[#091217]"
                      : isDark
                        ? "bg-white/10 text-slate-300"
                        : "bg-stone-100 text-slate-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs opacity-75">
          <ShieldCheck className="w-4 h-4 text-[#C89B4B] shrink-0" />
          <span>Protected Direct Resort Booking</span>
        </div>
      </section>

      {/* Reservations List */}
      <section className="space-y-4">
        {visibleStays.length === 0 ? (
          <div
            className={`p-8 sm:p-12 rounded-3xl border text-center space-y-2 ${cardSurface}`}
          >
            <div className="font-luxury text-xl sm:text-2xl font-normal">
              {stayTab === "cancelled"
                ? "Trash is empty"
                : stayTab === "confirmed"
                  ? "No upcoming stays"
                  : "No reservations found"}
            </div>
            <p className="text-xs sm:text-sm opacity-70">
              {stayTab === "cancelled"
                ? "Cancelled reservations will appear here for your records."
                : "Your confirmed coastal villas and suites will be listed here."}
            </p>
          </div>
        ) : (
          visibleStays.map((res) => {
            const roomObj = rooms.find(
              (r) => r.id === res.roomId || r.code === res.roomNumber,
            );
            const thumbUrl =
              roomObj?.gallery?.[0]?.url ||
              roomObj?.image ||
              HERO_SLIDES[0]?.url;
            const isCancelled =
              String(res.status).toLowerCase() === "cancelled";
            const isConfirmingCancel = confirmCancelId === res.id;

            return (
              <article
                key={res.id}
                className={`p-4 sm:p-6 rounded-3xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 transition-all ${cardSurface} ${
                  isCancelled ? "opacity-80" : ""
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                  <img
                    src={thumbUrl}
                    alt={res.roomName}
                    className="w-full sm:w-28 h-40 sm:h-24 rounded-2xl object-cover shrink-0 bg-stone-200 dark:bg-[#0b1215]"
                  />

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code font-bold text-xs sm:text-sm text-[#9a6f1d] dark:text-[#E5C17B]">
                        #{res.id}
                      </span>
                      <StatusBadge status={res.status} isDark={isDark} />
                      <StatusBadge status={res.paymentStatus} isDark={isDark} />
                    </div>

                    <h3 className="font-luxury text-xl sm:text-2xl font-semibold leading-snug break-words">
                      {res.roomNumber} · {res.roomName}
                    </h3>

                    <div className="text-xs font-mono-code opacity-75">
                      {res.checkIn} → {res.checkOut} ({res.nights} nights ·{" "}
                      {res.guests} guests)
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-200/70 dark:border-white/10 shrink-0">
                  <div className="font-mono-code text-lg font-bold sm:mr-2">
                    {formatMoney(res.total, currency)}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setVoucherRes(res)}
                      className="flex-1 sm:flex-initial h-10 px-4 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Voucher &amp; QR</span>
                    </button>

                    {res.status === "Confirmed" && !isConfirmingCancel && (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(res.id)}
                        className="flex-1 sm:flex-initial h-10 px-4 rounded-xl border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}

                    {res.status === "Confirmed" && isConfirmingCancel && (
                      <div className="inline-flex items-center gap-1.5 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => {
                            onCancelRes?.(res.id);
                            setConfirmCancelId(null);
                          }}
                          className="flex-1 sm:flex-initial h-10 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer transition-colors"
                        >
                          Confirm Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="h-10 px-3 rounded-xl border border-stone-300 dark:border-white/20 text-xs font-bold cursor-pointer"
                        >
                          Keep
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Voucher & QR Receipt Modal */}
      {voucherRes && (
        <div
          onClick={() => setVoucherRes(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4 my-auto"
          >
            {LuxuryReceiptVoucher ? (
              <LuxuryReceiptVoucher
                reservation={voucherRes}
                room={rooms.find(
                  (r) =>
                    r.id === voucherRes.roomId ||
                    r.code === voucherRes.roomNumber,
                )}
                isDark={isDark}
                currency={currency}
              />
            ) : (
              <div className="p-6 rounded-2xl bg-[#111c21] text-white text-sm border border-white/10">
                Receipt voucher component could not be loaded.
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pb-2">
              <button
                type="button"
                onClick={() => printOfficialReceipt(voucherRes, currency)}
                className="flex-1 sm:flex-initial h-10 px-5 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setVoucherRes(null)}
                className="flex-1 sm:flex-initial h-10 px-5 rounded-xl bg-white/15 text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
