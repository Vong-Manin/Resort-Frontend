"use client";

/**
 * @file sections/ArrivalsView.jsx
 * @description Check-in & Check-out operations desk with Arrivals, Currently Staying,
 * and Departures tabs, plus inline Check-in, Check-out, and No-show workflows.
 */


import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BedDouble,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  History,
  KeyRound,
  LogIn,
  LogOut,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import { ModalWrapper, PortalBadge } from "../FrontDeskUI";
import {
  CHECK_IN_POLICY,
  INITIAL_HOUSEKEEPING,
  INITIAL_ROOMS,
  checkInPaymentGate,
  checkOutPaymentGate,
  getBookingFinancials,
  getGuestTier,
  getStayAlert,
  getTodayISO,
} from "../frontDeskData";

const DESK_TABS = [
  { key: "Arrivals", label: "Arrivals" },
  { key: "Staying", label: "Currently Staying" },
  { key: "Departures", label: "Departures" },
];

const ID_TYPES = ["Passport", "National ID", "Driver's License"];

function normalizeTab(rawTab) {
  if (rawTab === "Staying" || rawTab === "Currently Staying") return "Staying";
  if (rawTab === "Departures" || rawTab === "Expected Departures") return "Departures";
  return "Arrivals";
}

function isApprovedForArrival(status) {
  return status === "Approved" || status === "Confirmed";
}

function datesOverlap(startA, endA, startB, endB) {
  if (!startA || !endA || !startB || !endB) return false;
  return startA < endB && startB < endA;
}

function hasEarlyCheckInRequest(booking) {
  if (booking?.earlyCheckIn) return true;
  const text = `${booking?.preferences || ""} ${booking?.notes || ""}`.toLowerCase();
  return /early\s*check[- ]?in|arriving\s*early/.test(text);
}

function hasLateCheckOutRequest(booking) {
  if (booking?.lateCheckOut) return true;
  const text = `${booking?.preferences || ""} ${booking?.notes || ""}`.toLowerCase();
  return /late\s*check[- ]?out/.test(text);
}

function buildInitialHistory(booking) {
  if (Array.isArray(booking?.stayHistory) && booking.stayHistory.length > 0) {
    return booking.stayHistory;
  }
  const rows = [
    {
      id: `${booking.id}-booked`,
      action: "Reservation registered",
      by: "System",
      time: booking.checkIn || "Recorded",
      note: `${booking.room} · ${booking.roomName}`,
    },
  ];
  if (booking.status === "Checked-In") {
    rows.unshift({
      id: `${booking.id}-checkin`,
      action: "Checked-In",
      by: booking.checkedInBy || "Front Desk",
      time: booking.checkedInAt || "Recorded",
      note: booking.checkInNotes || "Guest checked in.",
    });
  }
  return rows;
}

export default function ArrivalsView({
  reservations = [],
  rooms = INITIAL_ROOMS,
  housekeeping = INITIAL_HOUSEKEEPING,
  adFilter = "Arrivals",
  setAdFilter,
  autoOpenAdId = null,
  onAutoOpenHandled,
  folios = {},
  staffName = "Front Desk",
  onDirectCheckIn,
  requestCheckIn,
  handleCheckOut,
  onMarkNoShow,
  onSyncOperations,
  goToBilling,
  matchesSearch = () => true,
  isDark = false,
  t = {},
}) {
  const todayISO = getTodayISO();
  const [activeTab, setActiveTab] = useState(normalizeTab(adFilter));
  const [onlySpecialTiming, setOnlySpecialTiming] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [confirmationBanner, setConfirmationBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [overrides, setOverrides] = useState({});
  const [historyByBooking, setHistoryByBooking] = useState({});
  const handledAutoOpenIdRef = useRef(null);

  useEffect(() => {
    setActiveTab(normalizeTab(adFilter));
  }, [adFilter]);

  const enrichedReservations = useMemo(() => {
    return reservations.map((r) => {
      const ov = overrides[r.id] || {};
      const status = ov.status || r.status;
      const room = ov.room || r.room;
      const financials = getBookingFinancials(
        { ...r, ...ov, status, room },
        folios,
        reservations
      );
      const alert = getStayAlert({ ...r, ...ov, status, room }, todayISO);
      const tier = getGuestTier(reservations, r);

      return {
        ...r,
        ...ov,
        status,
        room,
        earlyCheckIn:
          ov.earlyCheckIn !== undefined ? ov.earlyCheckIn : hasEarlyCheckInRequest(r),
        lateCheckOut:
          ov.lateCheckOut !== undefined ? ov.lateCheckOut : hasLateCheckOutRequest(r),
        additionalGuests: Array.isArray(ov.additionalGuests)
          ? ov.additionalGuests
          : Array.isArray(r.additionalGuests)
          ? r.additionalGuests
          : [],
        financials,
        alert,
        tier,
      };
    });
  }, [reservations, folios, overrides, todayISO]);

  useEffect(() => {
    if (!autoOpenAdId) {
      handledAutoOpenIdRef.current = null;
      return;
    }
    if (handledAutoOpenIdRef.current === autoOpenAdId) return;

    const found = enrichedReservations.find((r) => r.id === autoOpenAdId);
    if (!found) return;

    handledAutoOpenIdRef.current = autoOpenAdId;
    setSubmitError("");
    if (found.status === "Checked-In") {
      setActiveModal({ type: "checkout", bookingId: found.id });
    } else if (isApprovedForArrival(found.status)) {
      setActiveModal({ type: "checkin", bookingId: found.id });
    }
    onAutoOpenHandled?.();
  }, [autoOpenAdId, enrichedReservations, onAutoOpenHandled]);

  const arrivalsList = useMemo(
    () =>
      enrichedReservations.filter(
        (r) =>
          isApprovedForArrival(r.status) &&
          r.checkIn <= todayISO &&
          r.checkOut > todayISO
      ),
    [enrichedReservations, todayISO]
  );

  const stayingList = useMemo(
    () => enrichedReservations.filter((r) => r.status === "Checked-In"),
    [enrichedReservations]
  );

  const departuresList = useMemo(
    () =>
      enrichedReservations.filter(
        (r) =>
          r.status === "Checked-In" &&
          (r.checkOut === todayISO || r.checkOut < todayISO)
      ),
    [enrichedReservations, todayISO]
  );

  const counts = {
    Arrivals: arrivalsList.length,
    Staying: stayingList.length,
    Departures: departuresList.length,
  };

  const currentList = useMemo(() => {
    const base =
      activeTab === "Arrivals"
        ? arrivalsList
        : activeTab === "Staying"
        ? stayingList
        : departuresList;

    return base
      .filter((r) => {
        if (!onlySpecialTiming) return true;
        return activeTab === "Arrivals" ? r.earlyCheckIn : r.lateCheckOut;
      })
      .filter((r) =>
        matchesSearch(`${r.id} ${r.guest} ${r.room} ${r.roomName} ${r.phone} ${r.email}`)
      );
  }, [activeTab, arrivalsList, stayingList, departuresList, onlySpecialTiming, matchesSearch]);

  const activeBooking = useMemo(() => {
    if (!activeModal?.bookingId) return null;
    const base = enrichedReservations.find((r) => r.id === activeModal.bookingId);
    if (!base) return null;
    const extraHist = historyByBooking[base.id] || [];
    return {
      ...base,
      stayHistory: [...extraHist, ...buildInitialHistory(base)],
    };
  }, [activeModal, enrichedReservations, historyByBooking]);

  const roomStatusMap = useMemo(() => {
    const hkMap = new Map(housekeeping.map((h) => [h.room, h.status]));
    return new Map(
      rooms.map((rm) => [
        rm.room,
        {
          ...rm,
          hkStatus: hkMap.get(rm.room) || "Unknown",
        },
      ])
    );
  }, [rooms, housekeeping]);

  const getAvailableRoomsForBooking = (booking) => {
    return Array.from(roomStatusMap.values()).filter((rm) => {
      // Allow the guest's own booked room even if its status is "Reserved"
      const isBookedRoom = rm.room === booking.room;
      const isEligibleStatus =
        rm.status === "Available" ||
        (rm.status === "Reserved" && isBookedRoom);

      if (!isEligibleStatus || rm.hkStatus !== "Ready") return false;

      const hasConflict = enrichedReservations.some((other) => {
        if (other.id === booking.id) return false;
        if (other.room !== rm.room) return false;
        if (
          other.status === "Cancelled" ||
          other.status === "Declined" ||
          other.status === "No-show" ||
          other.status === "Completed"
        ) {
          return false;
        }
        return datesOverlap(booking.checkIn, booking.checkOut, other.checkIn, other.checkOut);
      });
      return !hasConflict;
    });
  };

  const handleTabSwitch = (tabKey) => {
    setActiveTab(tabKey);
    setOnlySpecialTiming(false);
    setAdFilter?.(tabKey);
  };

  const openActionModal = (booking, forcedType = null) => {
    const type =
      forcedType || (booking.status === "Checked-In" ? "checkout" : "checkin");
    setSubmitError("");
    setActiveModal({ type, bookingId: booking.id });
  };

  const appendOperationHistory = (bookingId, entry) => {
    setHistoryByBooking((prev) => ({
      ...prev,
      [bookingId]: [
        {
          id: `${bookingId}-${Date.now()}`,
          by: staffName,
          time: new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          ...entry,
        },
        ...(prev[bookingId] || []),
      ],
    }));
  };

  const handleCompleteCheckIn = async (booking, details) => {
    setSubmitting(true);
    setSubmitError("");
    try {
      const handler = onDirectCheckIn || requestCheckIn;
      if (!handler) {
        throw new Error("Check-in service is not connected.");
      }
      await handler(booking.id, details);
      await onSyncOperations?.({ action: "checkin", bookingId: booking.id, details });

      const nextRoom = details.assignedRoom || booking.room;
      setOverrides((prev) => ({
        ...prev,
        [booking.id]: {
          ...(prev[booking.id] || {}),
          status: "Checked-In",
          room: nextRoom,
          idType: details.idType,
          idNumber: details.idNumber,
          phone: details.confirmedPhone || booking.phone,
          email: details.confirmedEmail || booking.email,
          earlyCheckIn: details.earlyCheckIn,
          earlyCheckInTime: details.earlyCheckInTime,
          additionalGuests: details.additionalGuests,
          checkInNotes: details.notes,
          checkedInBy: staffName,
          checkedInAt: details.checkedInAt,
        },
      }));

      appendOperationHistory(booking.id, {
        action: "Checked-In",
        note: [
          `Room ${nextRoom}`,
          details.keyIssued ? "Key issued" : "Key pending",
          details.earlyCheckIn
            ? `Early check-in ${details.earlyCheckInTime || ""}`
            : null,
          details.notes ? `Note: ${details.notes}` : null,
        ]
          .filter(Boolean)
          .join(" · "),
      });

      setActiveModal(null);
      setConfirmationBanner({
        type: "checkin",
        guest: booking.guest,
        room: nextRoom,
        time: new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        extra: details.earlyCheckIn
          ? `Early check-in recorded (${details.earlyCheckInTime || "approved"}) · Verified by ${staffName}`
          : `Room key issued & guest verified by ${staffName}`,
      });
    } catch (err) {
      setSubmitError(err?.message || "Could not complete check-in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteCheckOut = async (booking, details) => {
    setSubmitting(true);
    setSubmitError("");
    try {
      if (!handleCheckOut) {
        throw new Error("Check-out service is not connected.");
      }
      await handleCheckOut(booking.id, details);
      await onSyncOperations?.({ action: "checkout", bookingId: booking.id, details });

      setOverrides((prev) => ({
        ...prev,
        [booking.id]: {
          ...(prev[booking.id] || {}),
          status: "Completed",
          lateCheckOut: details.lateCheckOut,
          lateCheckOutTime: details.lateCheckOutTime,
          checkOutNotes: details.notes,
          checkedOutBy: staffName,
          checkedOutAt: details.checkedOutAt,
        },
      }));

      appendOperationHistory(booking.id, {
        action: "Checked-Out",
        note: [
          details.keyReturned ? "Key returned" : "Key not returned",
          details.lateCheckOut
            ? `Late check-out ${details.lateCheckOutTime || ""}`
            : null,
          details.notes ? `Note: ${details.notes}` : null,
        ]
          .filter(Boolean)
          .join(" · "),
      });

      setActiveModal(null);
      setConfirmationBanner({
        type: "checkout",
        guest: booking.guest,
        room: booking.room,
        time: new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        extra: details.lateCheckOut
          ? `Late check-out (${details.lateCheckOutTime || "recorded"}) · Housekeeping notified`
          : "Guest checked out · Housekeeping notified",
      });
    } catch (err) {
      setSubmitError(err?.message || "Could not complete check-out. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmNoShow = async (booking, reason) => {
    setSubmitting(true);
    setSubmitError("");
    try {
      if (!onMarkNoShow) {
        throw new Error("No-show service is not connected.");
      }
      await onMarkNoShow(booking.id, reason);
      await onSyncOperations?.({ action: "noshow", bookingId: booking.id, reason });

      setOverrides((prev) => ({
        ...prev,
        [booking.id]: {
          ...(prev[booking.id] || {}),
          status: "No-Show",
          noShowReason: reason,
        },
      }));

      appendOperationHistory(booking.id, {
        action: "Marked No-show",
        note: reason || "Guest did not arrive.",
      });

      setActiveModal(null);
      setConfirmationBanner({
        type: "noshow",
        guest: booking.guest,
        room: booking.room,
        time: new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        extra: reason ? `Reason: ${reason}` : "Recorded per resort policy",
      });
    } catch (err) {
      setSubmitError(err?.message || "Could not record No-show. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const specialFilterLabel =
    activeTab === "Arrivals" ? "Early check-in only" : "Late check-out only";

  return (
    <section className="space-y-4 sm:space-y-5">
      {confirmationBanner && (
        <div
          className={`rounded-2xl border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
            confirmationBanner.type === "noshow"
              ? isDark
                ? "bg-orange-500/10 border-orange-400/30 text-orange-200"
                : "bg-orange-50 border-orange-200 text-orange-900"
              : isDark
              ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-200"
              : "bg-emerald-50 border-emerald-200 text-emerald-900"
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {confirmationBanner.type === "checkin"
                  ? "Check-in confirmed"
                  : confirmationBanner.type === "checkout"
                  ? "Check-out confirmed"
                  : "Marked as No-show"}{" "}
                — {confirmationBanner.guest} ({confirmationBanner.room})
              </p>
              <p className="text-xs opacity-85 mt-0.5">
                {confirmationBanner.extra} · {confirmationBanner.time}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmationBanner(null)}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div
            role="tablist"
            aria-label="Check-in and check-out views"
            className={`inline-flex items-center gap-1 min-w-max min-h-11 p-1 rounded-2xl border ${
              isDark
                ? "bg-[#111c21] border-white/10"
                : "bg-[#EFEBE2] border-[#DFD8C9]"
            }`}
          >
            {DESK_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabSwitch(tab.key)}
                  className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-xl text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-[#1C2C33] text-[#E5C17B] font-semibold shadow-sm ring-1 ring-[#C89B4B]/40"
                        : "bg-white text-[#102A34] font-semibold shadow-sm ring-1 ring-[#DCD5C9]"
                      : isDark
                      ? "text-slate-400 hover:text-slate-100 hover:bg-white/5 font-medium"
                      : "text-slate-600 hover:text-[#102A34] hover:bg-white/50 font-medium"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      active
                        ? isDark
                          ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                          : "bg-[#F3EFE6] text-[#102A34]"
                        : isDark
                        ? "bg-white/5 text-slate-400"
                        : "bg-[#E4DEC9]/70 text-slate-600"
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3">
          {activeTab !== "Staying" && (
            <button
              type="button"
              onClick={() => setOnlySpecialTiming((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                onlySpecialTiming
                  ? isDark
                    ? "bg-[#C89B4B]/20 border-[#C89B4B]/50 text-[#E5C17B]"
                    : "bg-[#FBF5E8] border-[#C89B4B]/60 text-[#8B6520]"
                  : t.outlineBtn
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {specialFilterLabel}
            </button>
          )}

          <p className={`text-xs whitespace-nowrap ${t.muted}`}>
            Showing <strong className={t.heading}>{currentList.length}</strong> guest
            {currentList.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {/* MOBILE & TABLET VIEW (< 1024px) */}
      <div className="lg:hidden">
        {currentList.length === 0 ? (
          <EmptyDeskState activeTab={activeTab} todayISO={todayISO} isDark={isDark} t={t} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {currentList.map((row) => {
              const isArrival = activeTab === "Arrivals";
              const isStaying = activeTab === "Staying";
              const fin = row.financials;
              const isOverdueArrival = isArrival && row.checkIn < todayISO;

              return (
                <article
                  key={`card-${row.id}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => openActionModal(row, isStaying ? "checkout" : undefined)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openActionModal(row, isStaying ? "checkout" : undefined);
                    }
                  }}
                  className={`border rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition-all cursor-pointer ${
                    t.card
                  } ${
                    isDark
                      ? "hover:border-[#C89B4B]/50"
                      : "hover:border-[#C89B4B]/60 hover:shadow-md"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-sm font-semibold ${t.heading}`}>
                            {row.guest}
                          </span>
                          {row.tier?.label === "VIP" && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C89B4B]/20 text-[#9A6D1D] dark:text-[#E5C17B]">
                              VIP
                            </span>
                          )}
                        </div>
                        <p className={`font-mono-code text-[11px] mt-0.5 ${t.muted}`}>
                          {row.id}
                        </p>
                      </div>

                      <span
                        className={`font-mono-code text-xs font-bold px-2.5 py-1 rounded-lg border ${t.cardInset} ${t.heading}`}
                      >
                        {row.room}
                      </span>
                    </div>

                    <div>
                      <p className={`text-sm font-medium ${t.bodyText}`}>{row.roomName}</p>
                      <p className={`font-mono-code text-xs mt-0.5 ${t.muted}`}>
                        {row.checkIn} → {row.checkOut} · {row.nights}n
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {isOverdueArrival && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isDark
                              ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          <AlertTriangle className="w-3 h-3" />
                          Overdue arrival
                        </span>
                      )}
                      {isArrival && row.earlyCheckIn && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isDark
                              ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          Early check-in
                        </span>
                      )}
                      {!isArrival && row.lateCheckOut && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isDark
                              ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          Late check-out
                        </span>
                      )}
                      {!isOverdueArrival && row.alert && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                          <AlertTriangle className="w-3 h-3" />
                          {row.alert.label}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t ${t.border}`}
                  >
                    <div>
                      <p className={`text-[10px] uppercase tracking-wider ${t.muted}`}>
                        Balance
                      </p>
                      <p
                        className={`font-mono-code text-sm font-bold tabular-nums ${
                          fin.balance > 0
                            ? "text-rose-600 dark:text-rose-300"
                            : "text-emerald-700 dark:text-emerald-300"
                        }`}
                      >
                        {fin.balance > 0 ? `$${fin.balance.toLocaleString()} due` : "$0 due"}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isArrival && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openActionModal(row, "noshow");
                          }}
                          className={`h-9 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                            isDark
                              ? "border-orange-400/35 text-orange-300 hover:bg-orange-500/15"
                              : "border-orange-200 text-orange-700 hover:bg-orange-50"
                          }`}
                        >
                          No-show
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openActionModal(row, isArrival ? "checkin" : "checkout");
                        }}
                        className={`h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          isArrival
                            ? t.primaryBtn
                            : isDark
                            ? "bg-white/15 hover:bg-white/25 text-white"
                            : "bg-[#102A34] hover:bg-[#193C49] text-white"
                        }`}
                      >
                        {isArrival ? (
                          <>
                            <LogIn className="w-3.5 h-3.5" />
                            Check in
                          </>
                        ) : (
                          <>
                            <LogOut className="w-3.5 h-3.5" />
                            Check out
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* DESKTOP VIEW (>= 1024px) */}
      <div className={`hidden lg:block border rounded-2xl overflow-hidden ${t.card}`}>
        {currentList.length === 0 ? (
          <EmptyDeskState activeTab={activeTab} todayISO={todayISO} isDark={isDark} t={t} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr
                  className={`border-b text-[11px] font-semibold uppercase tracking-[0.14em] ${t.border} ${t.muted}`}
                >
                  <th className="py-3.5 px-5">Guest &amp; Booking</th>
                  <th className="py-3.5 px-4">Room</th>
                  <th className="py-3.5 px-4">Stay Dates</th>
                  <th className="py-3.5 px-4">Timing / Notes</th>
                  <th className="py-3.5 px-4 text-right">Bill Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${t.divider}`}>
                {currentList.map((row) => {
                  const isArrival = activeTab === "Arrivals";
                  const isStaying = activeTab === "Staying";
                  const fin = row.financials;
                  const isOverdueArrival = isArrival && row.checkIn < todayISO;

                  return (
                    <tr
                      key={row.id}
                      tabIndex={0}
                      onClick={() =>
                        openActionModal(row, isStaying ? "checkout" : undefined)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openActionModal(row, isStaying ? "checkout" : undefined);
                        }
                      }}
                      className={`group transition-colors cursor-pointer ${t.rowHover}`}
                    >
                      <td className="py-4 px-5 align-middle">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-sm font-semibold ${t.heading}`}>
                            {row.guest}
                          </span>
                          {row.tier?.label === "VIP" && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C89B4B]/20 text-[#9A6D1D] dark:text-[#E5C17B]">
                              VIP
                            </span>
                          )}
                        </div>
                        <p className={`font-mono-code text-xs mt-0.5 ${t.muted}`}>{row.id}</p>
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <span className={`font-mono-code text-xs font-bold ${t.heading}`}>
                          {row.room}
                        </span>
                        <p className={`text-xs truncate max-w-[190px] mt-0.5 ${t.muted}`}>
                          {row.roomName}
                        </p>
                      </td>

                      <td className="py-4 px-4 align-middle whitespace-nowrap">
                        <p className={`font-mono-code text-xs font-medium ${t.bodyText}`}>
                          {row.checkIn} → {row.checkOut}
                        </p>
                        <p className={`text-[11px] mt-0.5 ${t.muted}`}>
                          {row.nights} night{row.nights === 1 ? "" : "s"} · {row.guestsCount}{" "}
                          guest{row.guestsCount === 1 ? "" : "s"}
                        </p>
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {isOverdueArrival && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                isDark
                                  ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
                                  : "bg-rose-50 text-rose-700 border-rose-200"
                              }`}
                            >
                              <AlertTriangle className="w-3 h-3" />
                              Overdue arrival
                            </span>
                          )}
                          {isArrival && row.earlyCheckIn && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                isDark
                                  ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}
                            >
                              <Clock className="w-3 h-3" />
                              Early check-in
                            </span>
                          )}
                          {!isArrival && row.lateCheckOut && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                isDark
                                  ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}
                            >
                              <Clock className="w-3 h-3" />
                              Late check-out
                            </span>
                          )}
                          {!isOverdueArrival && row.alert && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                              <AlertTriangle className="w-3 h-3" />
                              {row.alert.label}
                            </span>
                          )}
                          {!isOverdueArrival &&
                            !row.alert &&
                            !(isArrival && row.earlyCheckIn) &&
                            !(!isArrival && row.lateCheckOut) && (
                              <span className={`text-xs ${t.muted}`}>Standard</span>
                            )}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-middle text-right whitespace-nowrap">
                        <p
                          className={`font-mono-code text-sm font-semibold tabular-nums ${
                            fin.balance > 0
                              ? "text-rose-600 dark:text-rose-300"
                              : "text-emerald-700 dark:text-emerald-300"
                          }`}
                        >
                          {fin.balance > 0 ? `$${fin.balance.toLocaleString()} due` : "$0 due"}
                        </p>
                        <p className={`text-[11px] mt-0.5 ${t.muted}`}>
                          Total ${fin.netTotal.toLocaleString()}
                        </p>
                      </td>

                      <td className="py-4 px-5 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {isArrival && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openActionModal(row, "noshow");
                              }}
                              className={`h-8 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                                isDark
                                  ? "border-orange-400/35 text-orange-300 hover:bg-orange-500/15"
                                  : "border-orange-200 text-orange-700 hover:bg-orange-50"
                              }`}
                            >
                              No-show
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openActionModal(row, isArrival ? "checkin" : "checkout");
                            }}
                            className={`h-8 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                              isArrival
                                ? t.primaryBtn
                                : isDark
                                ? "bg-white/15 hover:bg-white/25 text-white"
                                : "bg-[#102A34] hover:bg-[#193C49] text-white"
                            }`}
                          >
                            {isArrival ? (
                              <>
                                <LogIn className="w-3.5 h-3.5" />
                                Check in
                              </>
                            ) : (
                              <>
                                <LogOut className="w-3.5 h-3.5" />
                                Check out
                              </>
                            )}
                          </button>
                          <ChevronRight
                            className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                              t.subtle || t.muted
                            }`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeModal?.type === "checkin" && activeBooking && (
        <CheckInProcessModal
          key={`ci-${activeBooking.id}`}
          booking={activeBooking}
          roomStatusMap={roomStatusMap}
          assignableRooms={getAvailableRoomsForBooking(activeBooking)}
          staffName={staffName}
          submitting={submitting}
          submitError={submitError}
          onClose={() => setActiveModal(null)}
          onGoToBilling={() => {
            const target = activeBooking;
            setActiveModal(null);
            goToBilling?.(target);
          }}
          onConfirm={(details) => handleCompleteCheckIn(activeBooking, details)}
          isDark={isDark}
          t={t}
        />
      )}

      {activeModal?.type === "checkout" && activeBooking && (
        <CheckOutProcessModal
          key={`co-${activeBooking.id}`}
          booking={activeBooking}
          submitting={submitting}
          submitError={submitError}
          onClose={() => setActiveModal(null)}
          onGoToBilling={() => {
            const target = activeBooking;
            setActiveModal(null);
            goToBilling?.(target);
          }}
          onConfirm={(details) => handleCompleteCheckOut(activeBooking, details)}
          isDark={isDark}
          t={t}
        />
      )}

      {activeModal?.type === "noshow" && activeBooking && (
        <NoShowModal
          key={`ns-${activeBooking.id}`}
          booking={activeBooking}
          submitting={submitting}
          submitError={submitError}
          onClose={() => setActiveModal(null)}
          onConfirm={(reason) => handleConfirmNoShow(activeBooking, reason)}
          isDark={isDark}
          t={t}
        />
      )}
    </section>
  );
}

function EmptyDeskState({ activeTab, todayISO, isDark, t }) {
  const title =
    activeTab === "Arrivals"
      ? "No expected arrivals"
      : activeTab === "Staying"
      ? "No guests currently staying"
      : "No expected departures";

  return (
    <div className="py-14 px-6 text-center">
      <div
        className={`w-11 h-11 rounded-full mx-auto mb-3 flex items-center justify-center ${
          isDark ? "bg-white/5 text-slate-400" : "bg-[#F5F1E8] text-[#8B7D65]"
        }`}
      >
        <CheckCircle2 className="w-5 h-5 stroke-[1.7]" />
      </div>
      <p className={`font-luxury font-semibold text-2xl ${t.heading}`}>{title}</p>
      <p className={`text-xs mt-1 ${t.muted}`}>
        Nothing matching your filters for {todayISO}.
      </p>
    </div>
  );
}

function CheckInProcessModal({
  booking,
  roomStatusMap,
  assignableRooms,
  staffName,
  submitting,
  submitError,
  onClose,
  onGoToBilling,
  onConfirm,
  isDark,
  t,
}) {
  const fin = booking.financials;
  const gate = checkInPaymentGate(fin, CHECK_IN_POLICY);

  const currentRoomRecord = booking.room ? roomStatusMap.get(booking.room) : null;
  const isCurrentRoomAssignable =
    Boolean(booking.room) && assignableRooms.some((rm) => rm.room === booking.room);

  const [modalTab, setModalTab] = useState("process");
  const [idType, setIdType] = useState(booking.idType || "Passport");
  const [idNumber, setIdNumber] = useState(booking.idNumber || "");
  const [phone, setPhone] = useState(booking.phone || "");
  const [email, setEmail] = useState(booking.email || "");
  const [assignedRoom, setAssignedRoom] = useState(
    isCurrentRoomAssignable ? booking.room : assignableRooms[0]?.room || ""
  );
  const [earlyCheckIn, setEarlyCheckIn] = useState(Boolean(booking.earlyCheckIn));
  const [earlyCheckInTime, setEarlyCheckInTime] = useState(
    booking.earlyCheckInTime || "11:00"
  );
  const [idVerified, setIdVerified] = useState(false);
  const [keyIssued, setKeyIssued] = useState(false);
  const [notes, setNotes] = useState(booking.checkInNotes || "");
  const [additionalGuests, setAdditionalGuests] = useState(
    booking.additionalGuests || []
  );
  const [extraGuestName, setExtraGuestName] = useState("");
  const [extraGuestId, setExtraGuestId] = useState("");
  const [error, setError] = useState("");

  const addAdditionalGuest = () => {
    if (!extraGuestName.trim()) return;
    setAdditionalGuests((prev) => [
      ...prev,
      { name: extraGuestName.trim(), idNumber: extraGuestId.trim() },
    ]);
    setExtraGuestName("");
    setExtraGuestId("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!gate.allowed) {
      setError(gate.reason);
      return;
    }
    if (!idNumber.trim()) {
      setError("Enter the guest's ID or passport number after checking the document.");
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setError("Confirm at least a phone number or email address for the guest.");
      return;
    }
    if (!idVerified) {
      setError("Manually confirm that you physically checked the guest's ID.");
      return;
    }
    if (!assignedRoom || !assignableRooms.some((rm) => rm.room === assignedRoom)) {
      setError("Select an available, ready room with no overlapping stay dates.");
      return;
    }
    if (!keyIssued) {
      setError("Confirm that the room key was issued before completing check-in.");
      return;
    }

    setError("");
    onConfirm({
      idType,
      idNumber: idNumber.trim(),
      confirmedPhone: phone.trim(),
      confirmedEmail: email.trim(),
      assignedRoom,
      guestsCount: 1 + additionalGuests.length,
      earlyCheckIn,
      earlyCheckInTime: earlyCheckIn ? earlyCheckInTime : "",
      keyIssued,
      additionalGuests,
      notes: notes.trim(),
      checkedInBy: staffName,
      checkedInAt: new Date().toISOString(),
    });
  };

  return (
    <ModalWrapper title={`Check-in · ${booking.guest}`} onClose={onClose} t={t}>
      <div className="space-y-4 text-xs max-h-[76vh] overflow-y-auto pr-0.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`font-mono-code font-semibold ${t.heading}`}>{booking.id}</span>
            <PortalBadge status={fin.status} isDark={isDark} />
          </div>
          <div
            className={`inline-flex p-0.5 rounded-xl border ${
              isDark ? "bg-white/5 border-white/10" : "bg-[#F5F2EB] border-[#E6DFD1]"
            }`}
          >
            <button
              type="button"
              onClick={() => setModalTab("process")}
              className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                modalTab === "process"
                  ? isDark
                    ? "bg-[#1C2C33] text-[#E5C17B]"
                    : "bg-white text-[#102A34] shadow-xs"
                  : t.muted
              }`}
            >
              Check-in
            </button>
            <button
              type="button"
              onClick={() => setModalTab("history")}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                modalTab === "history"
                  ? isDark
                    ? "bg-[#1C2C33] text-[#E5C17B]"
                    : "bg-white text-[#102A34] shadow-xs"
                  : t.muted
              }`}
            >
              <History className="w-3.5 h-3.5" />
              History ({booking.stayHistory.length})
            </button>
          </div>
        </div>

        {modalTab === "history" ? (
          <div className="space-y-2">
            {booking.stayHistory.map((entry) => (
              <div key={entry.id} className={`rounded-xl border p-3 ${t.cardInset}`}>
                <p className={`font-semibold ${t.heading}`}>{entry.action}</p>
                {entry.note && <p className={`mt-0.5 ${t.subText}`}>{entry.note}</p>}
                <p className={`text-[11px] mt-1 ${t.muted}`}>
                  {entry.by} · {entry.time}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5">
                <UserCheck className={`w-3.5 h-3.5 ${t.accentText}`} />
                <p className={`font-semibold text-sm ${t.heading}`}>
                  1. Verify Guest Information
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={`block font-medium mb-1 ${t.muted}`}>ID Type</label>
                  <div className="relative">
                    <select
                      value={idType}
                      onChange={(e) => setIdType(e.target.value)}
                      className={`w-full h-9 pl-3 pr-9 rounded-xl border outline-none appearance-none cursor-pointer ${t.input}`}
                    >
                      {ID_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 ${t.muted}`}
                    />
                  </div>
                </div>
                <div>
                  <label className={`block font-medium mb-1 ${t.muted}`}>
                    ID / Passport Number
                  </label>
                  <input
                    type="text"
                    value={idNumber}
                    onChange={(e) => {
                      setIdNumber(e.target.value);
                      setIdVerified(false);
                      setError("");
                    }}
                    placeholder="e.g., N01928374"
                    className={`w-full h-9 px-3 rounded-xl border outline-none ${t.input}`}
                  />
                </div>
                <div>
                  <label className={`block font-medium mb-1 ${t.muted}`}>Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full h-9 px-3 rounded-xl border outline-none ${t.input}`}
                  />
                </div>
                <div>
                  <label className={`block font-medium mb-1 ${t.muted}`}>Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full h-9 px-3 rounded-xl border outline-none ${t.input}`}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={idVerified}
                  onChange={(e) => {
                    setIdVerified(e.target.checked);
                    setError("");
                  }}
                  className="rounded accent-[#C89B4B]"
                />
                <span className={t.bodyText}>
                  I physically checked the guest&apos;s ID / passport document
                </span>
              </label>
            </div>

            <div className={`space-y-2 pt-3 border-t ${t.border}`}>
              <div className="flex items-center gap-1.5">
                <Users className={`w-3.5 h-3.5 ${t.accentText}`} />
                <p className={`font-semibold text-sm ${t.heading}`}>
                  Additional Guests in Room
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={extraGuestName}
                  onChange={(e) => setExtraGuestName(e.target.value)}
                  placeholder="Companion full name"
                  className={`flex-1 h-9 px-3 rounded-xl border outline-none ${t.input}`}
                />
                <input
                  type="text"
                  value={extraGuestId}
                  onChange={(e) => setExtraGuestId(e.target.value)}
                  placeholder="ID / Passport (optional)"
                  className={`sm:w-40 h-9 px-3 rounded-xl border outline-none ${t.input}`}
                />
                <button
                  type="button"
                  onClick={addAdditionalGuest}
                  className={`h-9 px-3 rounded-xl border font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${t.outlineBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              {additionalGuests.length > 0 && (
                <div className="space-y-1.5">
                  {additionalGuests.map((g, idx) => (
                    <div
                      key={`${g.name}-${idx}`}
                      className={`flex items-center justify-between rounded-lg border px-3 py-1.5 ${t.cardInset}`}
                    >
                      <span className={t.bodyText}>
                        {g.name}
                        {g.idNumber ? ` · ${g.idNumber}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAdditionalGuests((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`space-y-2.5 pt-3 border-t ${t.border}`}>
              <div className="flex items-center gap-1.5">
                <BedDouble className={`w-3.5 h-3.5 ${t.accentText}`} />
                <p className={`font-semibold text-sm ${t.heading}`}>
                  2. Assign Ready Room &amp; Timing
                </p>
              </div>

              {booking.room && !isCurrentRoomAssignable && (
                <div
                  className={`rounded-xl border px-3 py-2 flex items-start gap-2 ${
                    isDark
                      ? "bg-amber-500/10 border-amber-400/30 text-amber-200"
                      : "bg-amber-50 border-amber-200 text-amber-900"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Booked room <strong>{booking.room}</strong> is currently{" "}
                    <strong>{currentRoomRecord?.status || "Unknown"}</strong> / Housekeeping{" "}
                    <strong>{currentRoomRecord?.hkStatus || "Unknown"}</strong> or has a
                    date conflict. Select an eligible room below to continue.
                  </span>
                </div>
              )}

              <div>
                <label className={`block font-medium mb-1 ${t.muted}`}>
                  Assign Room (Available, Ready &amp; non-conflicting only)
                </label>
                <div className="relative">
                  <select
                    value={assignedRoom}
                    onChange={(e) => {
                      setAssignedRoom(e.target.value);
                      setError("");
                    }}
                    className={`w-full h-9 pl-3 pr-9 rounded-xl border outline-none appearance-none cursor-pointer ${t.input}`}
                  >
                    {assignableRooms.length === 0 ? (
                      <option value="">No eligible rooms currently Ready</option>
                    ) : (
                      assignableRooms.map((rm) => (
                        <option key={rm.room} value={rm.room}>
                          {rm.room} — {rm.name} ({rm.hkStatus})
                        </option>
                      ))
                    )}
                  </select>
                  <ChevronDown
                    className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 ${t.muted}`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={earlyCheckIn}
                    onChange={(e) => setEarlyCheckIn(e.target.checked)}
                    className="rounded accent-[#C89B4B]"
                  />
                  <span className={t.bodyText}>Early check-in request</span>
                </label>

                {earlyCheckIn && (
                  <div className="flex items-center gap-1.5">
                    <span className={t.muted}>Arrival time:</span>
                    <input
                      type="time"
                      value={earlyCheckInTime}
                      onChange={(e) => setEarlyCheckInTime(e.target.value)}
                      className={`h-8 px-2 rounded-lg border outline-none ${t.input}`}
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={keyIssued}
                  onChange={(e) => {
                    setKeyIssued(e.target.checked);
                    setError("");
                  }}
                  className="rounded accent-[#C89B4B]"
                />
                <span className={`inline-flex items-center gap-1 ${t.bodyText}`}>
                  <KeyRound className="w-3 h-3 opacity-70" />
                  Room key card issued to guest
                </span>
              </label>
            </div>

            <div className={`space-y-1.5 pt-3 border-t ${t.border}`}>
              <label className={`flex items-center gap-1.5 font-medium ${t.muted}`}>
                <FileText className="w-3.5 h-3.5" />
                Check-in notes (incidents, requests, room condition)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional arrival notes for shift handover..."
                className={`w-full p-2.5 rounded-xl border outline-none resize-none ${t.input}`}
              />
            </div>

            <div
              className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-2 ${
                gate.allowed
                  ? isDark
                    ? "bg-emerald-500/10 border-emerald-400/25 text-emerald-200"
                    : "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : isDark
                  ? "bg-rose-500/10 border-rose-400/30 text-rose-200"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              <div className="flex items-start gap-2 min-w-0">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    {gate.allowed
                      ? "Payment policy satisfied"
                      : "Payment required before check-in"}
                  </p>
                  <p className="opacity-85 mt-0.5">
                    {gate.allowed ? gate.message : gate.reason}
                  </p>
                </div>
              </div>

              {!gate.allowed && onGoToBilling && (
                <button
                  type="button"
                  onClick={onGoToBilling}
                  className="h-8 px-3 rounded-lg bg-[#C89B4B] text-[#091217] font-semibold cursor-pointer shrink-0"
                >
                  Collect in Billing
                </button>
              )}
            </div>

            {(error || submitError) && (
              <p className="text-rose-500 font-medium">{error || submitError}</p>
            )}

            <div
              className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t ${t.border}`}
            >
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!gate.allowed || !assignedRoom || submitting}
                className={`h-9 px-5 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${t.primaryBtn}`}
              >
                <Check className="w-3.5 h-3.5" />
                {submitting ? "Saving..." : "Confirm Check-in"}
              </button>
            </div>
          </form>
        )}
      </div>
    </ModalWrapper>
  );
}

function CheckOutProcessModal({
  booking,
  submitting,
  submitError,
  onClose,
  onGoToBilling,
  onConfirm,
  isDark,
  t,
}) {
  const fin = booking.financials;
  const gate = checkOutPaymentGate(fin);
  const [modalTab, setModalTab] = useState("process");
  const [lateCheckOut, setLateCheckOut] = useState(Boolean(booking.lateCheckOut));
  const [lateCheckOutTime, setLateCheckOutTime] = useState(
    booking.lateCheckOutTime || "15:00"
  );
  const [keyReturned, setKeyReturned] = useState(false);
  const [notes, setNotes] = useState(booking.checkOutNotes || "");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!gate.allowed) {
      setError(gate.reason);
      return;
    }
    if (!keyReturned) {
      setError("Confirm that the room key was returned before completing check-out.");
      return;
    }
    setError("");
    onConfirm({
      lateCheckOut,
      lateCheckOutTime: lateCheckOut ? lateCheckOutTime : "",
      keyReturned,
      notes: notes.trim(),
      checkedOutAt: new Date().toISOString(),
    });
  };

  return (
    <ModalWrapper title={`Check-out · ${booking.guest}`} onClose={onClose} t={t}>
      <div className="space-y-4 text-xs max-h-[76vh] overflow-y-auto pr-0.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`font-mono-code font-semibold ${t.heading}`}>{booking.id}</span>
            <PortalBadge status="Checked-In" isDark={isDark} />
          </div>
          <div
            className={`inline-flex p-0.5 rounded-xl border ${
              isDark ? "bg-white/5 border-white/10" : "bg-[#F5F2EB] border-[#E6DFD1]"
            }`}
          >
            <button
              type="button"
              onClick={() => setModalTab("process")}
              className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                modalTab === "process"
                  ? isDark
                    ? "bg-[#1C2C33] text-[#E5C17B]"
                    : "bg-white text-[#102A34] shadow-xs"
                  : t.muted
              }`}
            >
              Check-out
            </button>
            <button
              type="button"
              onClick={() => setModalTab("history")}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                modalTab === "history"
                  ? isDark
                    ? "bg-[#1C2C33] text-[#E5C17B]"
                    : "bg-white text-[#102A34] shadow-xs"
                  : t.muted
              }`}
            >
              <History className="w-3.5 h-3.5" />
              History ({booking.stayHistory.length})
            </button>
          </div>
        </div>

        {modalTab === "history" ? (
          <div className="space-y-2">
            {booking.stayHistory.map((entry) => (
              <div key={entry.id} className={`rounded-xl border p-3 ${t.cardInset}`}>
                <p className={`font-semibold ${t.heading}`}>{entry.action}</p>
                {entry.note && <p className={`mt-0.5 ${t.subText}`}>{entry.note}</p>}
                <p className={`text-[11px] mt-1 ${t.muted}`}>
                  {entry.by} · {entry.time}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5">
                <Receipt className={`w-3.5 h-3.5 ${t.accentText}`} />
                <p className={`font-semibold text-sm ${t.heading}`}>
                  1. Final Bill Verification
                </p>
              </div>

              <div className={`rounded-xl border p-4 space-y-2 ${t.cardInset}`}>
                <div className="flex justify-between">
                  <span className={t.muted}>Room &amp; Folio Subtotal</span>
                  <span className={`font-mono-code ${t.bodyText}`}>
                    ${fin.subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={t.muted}>Tax (10%)</span>
                  <span className={`font-mono-code ${t.bodyText}`}>
                    ${fin.tax.toLocaleString()}
                  </span>
                </div>
                {fin.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      VIP Discount (5%)
                    </span>
                    <span className="font-mono-code">-${fin.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className={`flex justify-between pt-2 border-t font-semibold ${t.border}`}>
                  <span className={t.heading}>Net Total</span>
                  <span className={`font-mono-code ${t.heading}`}>
                    ${fin.netTotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={t.muted}>Paid So Far</span>
                  <span className="font-mono-code text-emerald-700 dark:text-emerald-300">
                    ${fin.paid.toLocaleString()}
                  </span>
                </div>
                <div
                  className={`flex justify-between pt-2 border-t text-sm font-bold ${t.border}`}
                >
                  <span className={t.heading}>Outstanding Balance</span>
                  <span
                    className={`font-mono-code ${
                      fin.balance > 0
                        ? "text-rose-600 dark:text-rose-300"
                        : "text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    ${fin.balance.toLocaleString()}
                  </span>
                </div>
              </div>

              {!gate.allowed && (
                <div
                  className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-2 ${
                    isDark
                      ? "bg-rose-500/10 border-rose-400/30 text-rose-200"
                      : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <CreditCard className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>{gate.reason}</p>
                  </div>
                  {onGoToBilling && (
                    <button
                      type="button"
                      onClick={onGoToBilling}
                      className="h-8 px-3 rounded-lg bg-[#C89B4B] text-[#091217] font-semibold cursor-pointer shrink-0"
                    >
                      Settle in Billing
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className={`space-y-2.5 pt-3 border-t ${t.border}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lateCheckOut}
                    onChange={(e) => setLateCheckOut(e.target.checked)}
                    className="rounded accent-[#C89B4B]"
                  />
                  <span className={t.bodyText}>Late check-out request</span>
                </label>

                {lateCheckOut && (
                  <div className="flex items-center gap-1.5">
                    <span className={t.muted}>Departure time:</span>
                    <input
                      type="time"
                      value={lateCheckOutTime}
                      onChange={(e) => setLateCheckOutTime(e.target.value)}
                      className={`h-8 px-2 rounded-lg border outline-none ${t.input}`}
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={keyReturned}
                  onChange={(e) => {
                    setKeyReturned(e.target.checked);
                    setError("");
                  }}
                  className="rounded accent-[#C89B4B]"
                />
                <span className={t.bodyText}>
                  Room key returned &amp; ready to notify Housekeeping
                </span>
              </label>

              <div>
                <label className={`flex items-center gap-1.5 font-medium mb-1 ${t.muted}`}>
                  <FileText className="w-3.5 h-3.5" />
                  Check-out notes (room condition, damages, missing items)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional departure notes for Housekeeping..."
                  className={`w-full p-2.5 rounded-xl border outline-none resize-none ${t.input}`}
                />
              </div>
            </div>

            {(error || submitError) && (
              <p className="text-rose-500 font-medium">{error || submitError}</p>
            )}

            <div
              className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t ${t.border}`}
            >
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!gate.allowed || submitting}
                className={`h-9 px-5 rounded-xl font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  isDark
                    ? "bg-white/15 hover:bg-white/25 text-white"
                    : "bg-[#102A34] hover:bg-[#193C49] text-white"
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                {submitting ? "Saving..." : "Confirm Check-out"}
              </button>
            </div>
          </form>
        )}
      </div>
    </ModalWrapper>
  );
}

function NoShowModal({ booking, submitting, submitError, onClose, onConfirm, t }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Please record a No-show reason per resort policy.");
      return;
    }
    setError("");
    onConfirm(reason.trim());
  };

  return (
    <ModalWrapper title={`Mark No-show · ${booking.guest}`} onClose={onClose} t={t}>
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className={`rounded-xl border p-3.5 ${t.cardInset}`}>
          <div className="flex items-center gap-2">
            <UserX className="w-4 h-4 text-orange-500" />
            <p className={`font-semibold text-sm ${t.heading}`}>
              {booking.id} · Room {booking.room}
            </p>
          </div>
          <p className={`mt-1 ${t.muted}`}>
            Expected check-in: {booking.checkIn} · {booking.roomName}
          </p>
        </div>

        <div>
          <label className={`block font-medium mb-1 ${t.muted}`}>No-show reason</label>
          <textarea
            rows={3}
            required
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            placeholder="e.g., Guest did not arrive by cutoff time; phone unreachable."
            className={`w-full p-3 rounded-xl border outline-none resize-none ${t.input}`}
          />
        </div>

        {(error || submitError) && (
          <p className="text-rose-500 font-medium">{error || submitError}</p>
        )}

        <div
          className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t ${t.border}`}
        >
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-9 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Confirm No-show"}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}