"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { FilterBar, PaymentProgressCard, PortalBadge } from "../FrontDeskUI";
import {
  CHECK_IN_POLICY,
  addDaysISO,
  checkInPaymentGate,
  checkOutPaymentGate,
  getBookingFinancials,
  getTodayISO,
  pad2,
} from "../frontDeskData";

const ID_TYPES = [
  { value: "national_id", label: "National ID", hint: "9–12 digits", placeholder: "e.g. 010234567" },
  { value: "passport", label: "Passport", hint: "6–12 letters/numbers", placeholder: "e.g. N01234567" },
  { value: "driver_license", label: "Driver's License", hint: "6–15 letters/numbers", placeholder: "e.g. DL123456" },
];

const normalizeId = (value) =>
  String(value || "").replace(/[\s-]/g, "").toUpperCase();

const normalizePhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("855")) return `0${digits.slice(3)}`;
  return digits;
};

const isValidIdFormat = (idType, value) => {
  const clean = normalizeId(value);
  if (idType === "national_id") return /^\d{9,12}$/.test(clean);
  if (idType === "passport") return /^[A-Z0-9]{6,12}$/.test(clean);
  if (idType === "driver_license") return /^[A-Z0-9]{6,15}$/.test(clean);
  return clean.length >= 6;
};

const isValidPhoneFormat = (value) => {
  const trimmed = String(value || "").trim();
  if (!/^[+\d\s\-()]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
};

const maskLast4 = (value) => {
  const clean = String(value || "").replace(/\s+/g, "");
  if (clean.length <= 4) return clean;
  return `${"•".repeat(Math.min(5, clean.length - 4))}${clean.slice(-4)}`;
};

function evaluateId(row, draft) {
  const idType = draft.idType || "national_id";
  const raw = String(draft.idNumber || "").trim();
  const expected = String(row?.idNumber || "").trim();
  const meta = ID_TYPES.find((m) => m.value === idType) || ID_TYPES[0];

  if (!raw) {
    return {
      ok: false,
      state: "idle",
      hint: expected
        ? `On file: ${maskLast4(expected)} · enter to verify`
        : `Enter ${meta.label} (${meta.hint})`,
    };
  }
  if (!isValidIdFormat(idType, raw)) {
    return {
      ok: false,
      state: "error",
      hint: `Invalid format — need ${meta.hint}.`,
    };
  }
  if (expected) {
    if (row?.idType && idType !== row.idType) {
      return {
        ok: false,
        state: "error",
        hint: "ID type doesn't match booking record.",
      };
    }
    if (normalizeId(raw) !== normalizeId(expected)) {
      return {
        ok: false,
        state: "error",
        hint: "Doesn't match booking record.",
      };
    }
    return { ok: true, state: "ok", hint: "Matched booking record" };
  }
  return { ok: true, state: "ok", hint: "Valid format · will save at check-in" };
}

function evaluatePhone(row, draft) {
  const raw = String(draft.phone || "").trim();
  const expected = String(row?.phone || "").trim();

  if (!raw) {
    return {
      ok: false,
      state: "idle",
      hint: expected
        ? `On file: ${maskLast4(expected)} · enter to confirm`
        : "Enter guest phone number (8–15 digits)",
    };
  }
  if (!isValidPhoneFormat(raw)) {
    return {
      ok: false,
      state: "error",
      hint: "Enter a valid phone number (8–15 digits).",
    };
  }
  if (expected && normalizePhone(raw) !== normalizePhone(expected)) {
    return {
      ok: false,
      state: "error",
      hint: "Doesn't match booking record.",
    };
  }
  return {
    ok: true,
    state: "ok",
    hint: expected ? "Matched booking record" : "Valid number · will save at check-in",
  };
}

function AutoCheckBox({ checked, isDark }) {
  return (
    <span
      aria-hidden="true"
      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors border ${
        checked
          ? "bg-[#C89B4B] border-[#C89B4B] text-white"
          : isDark
          ? "border-white/25 bg-white/5"
          : "border-[#C9C1B3] bg-white"
      }`}
    >
      {checked && <Check className="w-3 h-3 stroke-[3]" />}
    </span>
  );
}

export default function ArrivalsView({
  reservations,
  adFilter,
  setAdFilter,
  selectedAdGuest,
  setSelectedAdId,
  autoOpenAdId = null,
  onAutoOpenHandled,
  selectedAdBalance,
  folios,
  staffName = "Rathana Keo",
  requestCheckIn,
  onDirectCheckIn,
  handleCheckOut,
  goToBilling,
  matchesSearch,
  isDark,
  t,
}) {
  const todayISO = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [showGuestPanel, setShowGuestPanel] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [draftsById, setDraftsById] = useState({});

  const isToday = selectedDate === todayISO;
  const isPastDate = selectedDate < todayISO;
  const isFutureDate = selectedDate > todayISO;
  const isInHouse = adFilter === "In-house";

  // Auto-open guest panel when jumping back from Billing
  useEffect(() => {
    if (!autoOpenAdId) return;
    const target = reservations.find((r) => r.id === autoOpenAdId);
    if (target) {
      setSelectedAdId(target.id);
      if (target.status === "Confirmed" && target.checkIn) {
        setSelectedDate(target.checkIn);
      }
      setShowGuestPanel(true);
      setActionError(null);
    }
    onAutoOpenHandled?.();
  }, [autoOpenAdId, reservations, setSelectedAdId, onAutoOpenHandled]);

  // Clear banner when switching tabs/dates (keep panel open if just auto-opened)
  const handleFilterChange = (nextTab) => {
    setActionError(null);
    setShowGuestPanel(false);
    setAdFilter(nextTab);
  };

  const handleDateChange = (nextDate) => {
    setActionError(null);
    setShowGuestPanel(false);
    setSelectedDate(nextDate);
  };

  const getDraft = (row) => {
    if (!row) return { idType: "national_id", idNumber: "", phone: "", keysIssuedCount: 1, keyConfirmed: false };
    const existing = draftsById[row.id];
    if (existing) return existing;
    const saved = row.checkInDetails || {};
    return {
      idType: saved.idType || row.idType || "national_id",
      idNumber: saved.idNumber || "",
      phone: saved.confirmedPhone || "",
      keysIssuedCount: saved.keysIssuedCount || Math.min(2, Math.max(1, row.guestsCount || 1)),
      keyConfirmed: Boolean(saved.keysIssuedCount || row.status === "Checked-In"),
    };
  };

  const updateDraft = (row, patch) => {
    setDraftsById((prev) => ({
      ...prev,
      [row.id]: { ...getDraft(row), ...patch },
    }));
    if (actionError?.row?.id === row.id) setActionError(null);
  };

  const dateArrivals = reservations.filter((r) => {
    if (r.checkIn !== selectedDate) return false;
    if (isPastDate) return r.status !== "Cancelled";
    return r.status === "Confirmed";
  });

  const inHouseGuests = reservations.filter((r) => r.status === "Checked-In");

  const dateDepartures = reservations.filter((r) => {
    if (r.checkOut !== selectedDate) return false;
    if (isFutureDate) {
      return (
        r.status === "Checked-In" ||
        r.status === "Checked-Out" ||
        r.status === "Confirmed"
      );
    }
    return r.status === "Checked-In" || r.status === "Checked-Out";
  });

  const tabRows =
    adFilter === "Arrivals"
      ? dateArrivals
      : isInHouse
      ? inHouseGuests
      : dateDepartures;

  const visibleRows = tabRows.filter((r) =>
    matchesSearch(r.id + r.guest + r.room)
  );

  const activeGuest =
    visibleRows.find((r) => r.id === selectedAdGuest?.id) || null;

  const getRowFinancials = (row) => {
    if (!row) return null;
    if (folios) return getBookingFinancials(row, folios, reservations);
    const subtotal = Number(row.total || 0);
    const tax = Math.round(subtotal * 0.1);
    const netTotal = subtotal + tax;
    const paid = Number(row.paid || 0);
    const isVoid = row.status === "Cancelled" || row.status === "No-Show";
    const balance = isVoid
      ? 0
      : row.id === selectedAdGuest?.id && selectedAdBalance != null
      ? Math.max(0, Number(selectedAdBalance))
      : Math.max(0, netTotal - paid);
    const paidPercent =
      netTotal > 0 ? Math.min(100, Math.round((paid / netTotal) * 100)) : 100;
    const status =
      !isVoid && balance <= 0 && netTotal > 0
        ? "Paid"
        : paid > 0
        ? "Partial"
        : "Pending";
    return {
      subtotal,
      tax,
      discount: 0,
      discountRate: 0,
      tierLabel: null,
      netTotal,
      paid,
      balance,
      paidPercent,
      status,
      isVoid,
    };
  };

  const openPanelForRow = (row) => {
    setSelectedAdId(row.id);
    setShowGuestPanel(true);
  };

  // Row "Check in" button opens quick CheckInModal directly once payment policy allows
  const onRowCheckInClick = (row) => {
    if (!row) return;
    setSelectedAdId(row.id);
    const fin = getRowFinancials(row);
    const payGate = checkInPaymentGate(fin, CHECK_IN_POLICY);
    if (!payGate.allowed) {
      setActionError({
        type: "payment",
        action: "check-in",
        row,
        amount: payGate.shortfall || fin.balance,
        message: `Cannot check in ${row.guest} (${row.room}) — ${payGate.reason}`,
      });
      return;
    }
    setActionError(null);
    requestCheckIn(row);
  };

  // Panel "Complete Check-In" verifies inline fields and checks in directly (no duplicate modal)
  const onPanelCheckInClick = (row) => {
    if (!row) return;
    const fin = getRowFinancials(row);
    const payGate = checkInPaymentGate(fin, CHECK_IN_POLICY);
    if (!payGate.allowed) {
      setActionError({
        type: "payment",
        action: "check-in",
        row,
        amount: payGate.shortfall || fin.balance,
        message: `Cannot check in ${row.guest} (${row.room}) — ${payGate.reason}`,
      });
      return;
    }

    const draft = getDraft(row);
    const idCheck = evaluateId(row, draft);
    const phoneCheck = evaluatePhone(row, draft);
    const missing = [];
    if (!idCheck.ok) missing.push("ID/passport");
    if (!phoneCheck.ok) missing.push("phone number");
    if (!draft.keyConfirmed) missing.push("room key");

    if (missing.length > 0) {
      setActionError({
        type: "verify",
        action: "check-in",
        row,
        message: `Complete verification first for ${row.guest}: ${missing.join(", ")}.`,
      });
      return;
    }

    setActionError(null);
    const details = {
      idType: draft.idType,
      idNumber: draft.idNumber.trim(),
      confirmedPhone: draft.phone.trim(),
      keysIssuedCount: draft.keysIssuedCount,
      checkedInAt: new Date().toISOString(),
      checkedInBy: staffName,
    };
    if (onDirectCheckIn) onDirectCheckIn(row.id, details);
    else requestCheckIn(row);
  };

  const onAttemptCheckOut = (row) => {
    if (!row) return;
    setSelectedAdId(row.id);

    const fin = getRowFinancials(row);
    const outGate = checkOutPaymentGate(fin);
    if (!outGate.allowed) {
      setActionError({
        type: "payment",
        action: "check-out",
        row,
        amount: fin.balance,
        message: `Cannot check out ${row.guest} (${row.room}) — $${fin.balance.toLocaleString()} balance must be settled in Billing first.`,
      });
      return;
    }

    setActionError(null);
    handleCheckOut(row.id);
  };

  const activeFin = activeGuest ? getRowFinancials(activeGuest) : null;
  const activeDraft = activeGuest ? getDraft(activeGuest) : null;
  const activeCheckInGate = activeFin
    ? checkInPaymentGate(activeFin, CHECK_IN_POLICY)
    : null;
  const activeCheckOutGate = activeFin ? checkOutPaymentGate(activeFin) : null;

  const isAlreadyCheckedIn = activeGuest?.status === "Checked-In";
  const idCheck =
    activeGuest && activeDraft
      ? isAlreadyCheckedIn
        ? { ok: true, state: "ok", hint: activeGuest.checkInDetails?.idNumber ? `Verified · ${maskLast4(activeGuest.checkInDetails.idNumber)}` : "Verified at check-in" }
        : evaluateId(activeGuest, activeDraft)
      : { ok: false, state: "idle", hint: "" };

  const phoneCheck =
    activeGuest && activeDraft
      ? isAlreadyCheckedIn
        ? { ok: true, state: "ok", hint: activeGuest.phone || "Confirmed at check-in" }
        : evaluatePhone(activeGuest, activeDraft)
      : { ok: false, state: "idle", hint: "" };

  const keyOk = Boolean(isAlreadyCheckedIn || activeDraft?.keyConfirmed);
  const payOk = Boolean(activeCheckInGate?.allowed);
  const isPaidInFull = Boolean(activeFin && activeFin.balance <= 0);
  const isPartialAllowed = Boolean(activeCheckInGate?.tier === "partial");

  const completedCount = [idCheck.ok, phoneCheck.ok, payOk, keyOk].filter(Boolean).length;
  const isCheckInReady = completedCount === 4;

  const missingSteps = [];
  if (!idCheck.ok) missingSteps.push("ID/passport");
  if (!phoneCheck.ok) missingSteps.push("phone");
  if (!payOk) missingSteps.push("payment/deposit");
  if (!keyOk) missingSteps.push("room key");

  const canAttemptCheckIn = Boolean(
    activeGuest &&
      activeGuest.status === "Confirmed" &&
      (adFilter !== "Departures" || !isFutureDate)
  );

  const activePolicyGate = activeGuest
    ? activeGuest.status === "Confirmed"
      ? activeCheckInGate
      : activeGuest.status === "Checked-In"
      ? activeCheckOutGate?.allowed
        ? { allowed: true, message: activeCheckOutGate.message }
        : { allowed: false, reason: activeCheckOutGate?.reason }
      : null
    : null;

  const isPanelVisible = showGuestPanel && Boolean(activeGuest);

  const emptyMessage =
    adFilter === "Arrivals"
      ? `No arrivals scheduled for ${selectedDate}.`
      : adFilter === "Departures"
      ? `No departures scheduled for ${selectedDate}.`
      : "No guests are currently checked in.";

  const dateBannerClass = isPastDate
    ? isDark
      ? "bg-amber-500/10 border-amber-400/30 text-amber-100"
      : "bg-amber-50 border-amber-200 text-amber-900"
    : isFutureDate
    ? isDark
      ? "bg-[#C89B4B]/10 border-[#C89B4B]/30 text-[#F3DFB4]"
      : "bg-[#C89B4B]/10 border-[#C89B4B]/40 text-[#6F4E12]"
    : isDark
    ? "bg-sky-500/10 border-sky-400/25 text-sky-100"
    : "bg-sky-50 border-sky-200 text-sky-900";

  const datePrefix = isToday ? "Today" : isPastDate ? "Past date" : "Upcoming";

  const boxClass = (ok, isErr = false) =>
    `rounded-xl border p-3 space-y-2 transition-colors ${
      ok
        ? isDark
          ? "bg-emerald-500/8 border-emerald-400/30"
          : "bg-emerald-50/60 border-emerald-200"
        : isErr
        ? isDark
          ? "bg-rose-500/8 border-rose-400/35"
          : "bg-rose-50/60 border-rose-200"
        : isDark
        ? "bg-white/[0.02] border-white/10"
        : "bg-[#FAF8F4] border-[#E4DDD0]"
    }`;

  const hintTone = (state) =>
    state === "ok"
      ? isDark
        ? "text-emerald-300"
        : "text-emerald-700"
      : state === "error"
      ? isDark
        ? "text-rose-300"
        : "text-rose-600"
      : t.muted;

  const selectedIdMeta =
    ID_TYPES.find((m) => m.value === (activeDraft?.idType || "national_id")) || ID_TYPES[0];

  return (
    <section className="space-y-5">
      <FilterBar
        options={["Arrivals", "In-house", "Departures"]}
        active={adFilter}
        onChange={handleFilterChange}
        isDark={isDark}
      />

      {/* Date Picker & Schedule Summary Bar */}
      {!isInHouse && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3 text-xs sm:text-sm ${dateBannerClass}`}
        >
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>
              {datePrefix} (<strong className="font-mono-code">{selectedDate}</strong>):{" "}
              <strong>{dateArrivals.length}</strong> arrival
              {dateArrivals.length === 1 ? "" : "s"} ·{" "}
              <strong>{dateDepartures.length}</strong> departure
              {dateDepartures.length === 1 ? "" : "s"} ·{" "}
              <strong>{inHouseGuests.length}</strong> in-house now
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous day"
              onClick={() => handleDateChange(addDaysISO(selectedDate, -1))}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${t.outlineBtn}`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <input
              type="date"
              aria-label="Select date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) handleDateChange(e.target.value);
              }}
              className={`h-8 border rounded-lg px-2.5 text-xs font-mono-code outline-none ${t.input}`}
            />

            <button
              type="button"
              aria-label="Next day"
              onClick={() => handleDateChange(addDaysISO(selectedDate, 1))}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${t.outlineBtn}`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isToday && (
              <button
                type="button"
                onClick={() => handleDateChange(todayISO)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${t.primaryBtn}`}
              >
                Today
              </button>
            )}
          </div>
        </div>
      )}

      {/* Blocked Action Alert Banner */}
      {actionError && (
        <div
          role="alert"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
            isDark
              ? "bg-amber-500/10 border-amber-400/35 text-amber-100"
              : "bg-amber-50 border-amber-300 text-amber-900"
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{actionError.message}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {actionError.type === "payment" && (
              <button
                type="button"
                onClick={() => {
                  const target = actionError.row;
                  setActionError(null);
                  goToBilling(target);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${t.primaryBtn}`}
              >
                {actionError.action === "check-out" && actionError.amount > 0
                  ? `Collect $${Number(actionError.amount).toLocaleString()} in Billing`
                  : "Go to Billing"}
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setActionError(null)}
              className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${t.outlineBtn}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          isPanelVisible ? "lg:grid-cols-3" : ""
        }`}
      >
        <div
          className={`${
            isPanelVisible ? "lg:col-span-2" : ""
          } border rounded-2xl p-6 overflow-x-auto transition-colors ${t.card}`}
        >
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className={`border-b text-xs ${t.border} ${t.muted}`}>
                <th className="pb-3 font-medium">Booking</th>
                <th className="pb-3 font-medium">Guest</th>
                <th className="pb-3 font-medium">Room</th>
                <th className="pb-3 font-medium">Payment</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right" />
              </tr>
            </thead>
            <tbody className={`divide-y ${t.divider}`}>
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`py-10 text-center text-sm ${t.muted}`}>
                    {tabRows.length > 0
                      ? "No guests match your search."
                      : emptyMessage}
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const rowFin = getRowFinancials(row);
                  const isRowSelected = isPanelVisible && activeGuest?.id === row.id;

                  return (
                    <tr
                      key={row.id}
                      onClick={() => openPanelForRow(row)}
                      className={`cursor-pointer transition-colors ${
                        isRowSelected ? t.rowSelected : t.rowHover
                      }`}
                    >
                      <td className={`py-4 font-mono-code text-xs ${t.accentText}`}>
                        {row.id}
                      </td>
                      <td className="py-4">
                        <p className={`font-semibold ${t.heading}`}>{row.guest}</p>
                        {!isInHouse && (
                          <p className={`text-[11px] font-mono-code mt-0.5 ${t.muted}`}>
                            {row.checkIn} → {row.checkOut}
                          </p>
                        )}
                      </td>
                      <td className={`py-4 font-mono-code text-xs ${t.subText}`}>
                        {row.room}
                      </td>
                      <td className="py-4">
                        <PortalBadge
                          status={rowFin.status}
                          label={
                            rowFin.status === "Partial"
                              ? `Partial · ${rowFin.paidPercent}%`
                              : undefined
                          }
                          isDark={isDark}
                        />
                      </td>
                      <td className="py-4">
                        <PortalBadge status={row.status} isDark={isDark} />
                      </td>
                      <td className="py-4 text-right whitespace-nowrap">
                        {adFilter === "Departures" && row.status === "Confirmed" ? (
                          <span className={`text-xs ${t.muted}`}>Scheduled</span>
                        ) : row.status === "Confirmed" ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRowCheckInClick(row);
                            }}
                            className={`text-xs px-4 py-1.5 rounded-full cursor-pointer ${t.primaryBtn}`}
                          >
                            Check in
                          </button>
                        ) : row.status === "Checked-In" ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAttemptCheckOut(row);
                            }}
                            className={`border text-xs font-medium px-4 py-1.5 rounded-full cursor-pointer ${t.outlineBtn}`}
                          >
                            Check out
                          </button>
                        ) : (
                          <span className={`text-xs ${t.muted}`}>View</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Inline Verification Side Panel */}
        {isPanelVisible && activeFin && activeDraft && (
          <div className={`border rounded-2xl p-6 space-y-4 transition-colors ${t.card}`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <p
                  className={`text-[11px] font-bold uppercase tracking-[0.2em] whitespace-nowrap ${t.eyebrow}`}
                >
                  Selected guest
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono-code text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                      completedCount === 4
                        ? isPartialAllowed
                          ? isDark
                            ? "bg-[#C89B4B]/20 text-[#F3DFB4]"
                            : "bg-[#C89B4B]/15 text-[#8A6116]"
                          : isDark
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-emerald-50 text-emerald-700"
                        : isDark
                        ? "bg-white/10 text-slate-300"
                        : "bg-[#EFEBE2] text-slate-600"
                    }`}
                  >
                    {completedCount}/4 ready
                  </span>
                  <button
                    type="button"
                    aria-label="Close guest panel"
                    onClick={() => setShowGuestPanel(false)}
                    className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${t.outlineBtn}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                {activeGuest.guest}
              </h3>
              <p className={`text-xs font-mono-code mt-1 ${t.accentText}`}>
                {activeGuest.id} · {activeGuest.room}
              </p>
              <p className={`text-xs mt-1 ${t.muted}`}>
                {!isInHouse &&
                  `${activeGuest.checkIn} → ${activeGuest.checkOut} · `}
                {pad2(activeGuest.guestsCount || 1)} guests
              </p>
            </div>

            {/* 4 Auto-Checking Verification Cards */}
            <div className={`space-y-2.5 pt-3 border-t text-xs ${t.border}`}>
              {/* 1. ID / Passport */}
              <div className={boxClass(idCheck.ok, idCheck.state === "error")}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-2 font-semibold ${t.heading}`}>
                    <AutoCheckBox checked={idCheck.ok} isDark={isDark} />
                    ID or passport verified
                  </span>
                  {idCheck.ok && (
                    <span className={`text-[10px] font-semibold ${hintTone("ok")}`}>
                      Auto-checked
                    </span>
                  )}
                </div>

                {!isAlreadyCheckedIn && (
                  <div className="grid grid-cols-5 gap-2">
                    <select
                      aria-label="ID type"
                      value={activeDraft.idType}
                      onChange={(e) =>
                        updateDraft(activeGuest, { idType: e.target.value })
                      }
                      className={`col-span-2 h-8 rounded-lg border px-2 text-xs outline-none ${t.input}`}
                    >
                      {ID_TYPES.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      aria-label="ID or passport number"
                      value={activeDraft.idNumber}
                      onChange={(e) =>
                        updateDraft(activeGuest, { idNumber: e.target.value })
                      }
                      placeholder={selectedIdMeta.placeholder}
                      className={`col-span-3 h-8 rounded-lg border px-2.5 text-xs font-mono-code outline-none ${t.input}`}
                    />
                  </div>
                )}

                <p className={`text-[11px] ${hintTone(idCheck.state)}`}>
                  {idCheck.hint}
                </p>
              </div>

              {/* 2. Contact Details */}
              <div className={boxClass(phoneCheck.ok, phoneCheck.state === "error")}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-2 font-semibold ${t.heading}`}>
                    <AutoCheckBox checked={phoneCheck.ok} isDark={isDark} />
                    Contact details confirmed
                  </span>
                  {phoneCheck.ok && (
                    <span className={`text-[10px] font-semibold ${hintTone("ok")}`}>
                      Auto-checked
                    </span>
                  )}
                </div>

                {!isAlreadyCheckedIn && (
                  <input
                    type="tel"
                    aria-label="Confirm phone number"
                    value={activeDraft.phone}
                    onChange={(e) =>
                      updateDraft(activeGuest, { phone: e.target.value })
                    }
                    placeholder="+855 12 345 678"
                    className={`w-full h-8 rounded-lg border px-2.5 text-xs outline-none ${t.input}`}
                  />
                )}

                <p className={`text-[11px] ${hintTone(phoneCheck.state)}`}>
                  {phoneCheck.hint}
                </p>
              </div>

              {/* 3. Payment / Deposit (Synced) */}
              <div className={boxClass(payOk, !payOk)}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-2 font-semibold ${t.heading}`}>
                    <AutoCheckBox checked={payOk} isDark={isDark} />
                    {isPartialAllowed
                      ? "Deposit policy verified"
                      : "Payment / deposit verified"}
                  </span>
                  <span className={`text-[10px] font-semibold ${hintTone(payOk ? "ok" : "error")}`}>
                    Synced
                  </span>
                </div>
                <p className={`text-[11px] ${hintTone(payOk ? "ok" : "error")}`}>
                  {isPaidInFull
                    ? "Paid in full · Synced with Billing"
                    : isPartialAllowed
                    ? `Deposit ${activeFin.paidPercent}% met · $${activeFin.balance.toLocaleString()} due at check-out`
                    : `${activeFin.status} · Collect $${activeCheckInGate.shortfall.toLocaleString()} more in Billing`}
                </p>
              </div>

              {/* 4. Room Key Issued */}
              <div className={boxClass(keyOk, false)}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-2 font-semibold ${t.heading}`}>
                    <AutoCheckBox checked={keyOk} isDark={isDark} />
                    Room key issued
                  </span>
                  {keyOk && (
                    <span className={`text-[10px] font-semibold ${hintTone("ok")}`}>
                      {activeDraft.keysIssuedCount} key{activeDraft.keysIssuedCount === 1 ? "" : "s"}
                    </span>
                  )}
                </div>

                {!isAlreadyCheckedIn && (
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Decrease keys"
                        onClick={() =>
                          updateDraft(activeGuest, {
                            keysIssuedCount: Math.max(1, activeDraft.keysIssuedCount - 1),
                          })
                        }
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${t.outlineBtn}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className={`font-mono-code font-semibold w-6 text-center ${t.heading}`}>
                        {activeDraft.keysIssuedCount}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase keys"
                        onClick={() =>
                          updateDraft(activeGuest, {
                            keysIssuedCount: Math.min(6, activeDraft.keysIssuedCount + 1),
                          })
                        }
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${t.outlineBtn}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(activeGuest, {
                          keyConfirmed: !activeDraft.keyConfirmed,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                        activeDraft.keyConfirmed
                          ? isDark
                            ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                            : "bg-emerald-50 border-emerald-300 text-emerald-800"
                          : t.outlineBtn
                      }`}
                    >
                      <KeyRound className="w-3 h-3" />
                      {activeDraft.keyConfirmed
                        ? `Issued (${activeDraft.keysIssuedCount})`
                        : `Issue ${activeDraft.keysIssuedCount} key${activeDraft.keysIssuedCount === 1 ? "" : "s"}`}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <PaymentProgressCard
              financials={activeFin}
              policyGate={activePolicyGate}
              onCollectPayment={() => goToBilling(activeGuest)}
              isDark={isDark}
              t={t}
            />

            {canAttemptCheckIn && !isCheckInReady && (
              <div
                className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                  isDark
                    ? "bg-sky-500/10 border-sky-400/30 text-sky-200"
                    : "bg-sky-50 border-sky-200 text-sky-900"
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Still needed: <strong>{missingSteps.join(", ")}</strong>.
                </span>
              </div>
            )}

            {canAttemptCheckIn && isCheckInReady && isPartialAllowed && (
              <div
                className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                  isDark
                    ? "bg-[#C89B4B]/12 border-[#C89B4B]/35 text-[#F3DFB4]"
                    : "bg-[#C89B4B]/10 border-[#C89B4B]/35 text-[#6F4E12]"
                }`}
              >
                <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  All 4 verified — ${activeFin.balance.toLocaleString()} due at check-out.
                </span>
              </div>
            )}

            {canAttemptCheckIn && isCheckInReady && isPaidInFull && (
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                  isDark
                    ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-200"
                    : "bg-emerald-50 border-emerald-200 text-emerald-800"
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>All 4 verified — ready for immediate check-in.</span>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              {canAttemptCheckIn && (
                <button
                  type="button"
                  onClick={() => onPanelCheckInClick(activeGuest)}
                  className={`w-full text-sm py-2.5 rounded-xl cursor-pointer ${t.primaryBtn}`}
                >
                  Complete Check-In
                </button>
              )}

              {activeGuest.status === "Checked-In" && (
                <button
                  type="button"
                  onClick={() => onAttemptCheckOut(activeGuest)}
                  className={`w-full text-sm py-2.5 rounded-xl cursor-pointer ${t.primaryBtn}`}
                >
                  Check out guest
                </button>
              )}

              <button
                type="button"
                onClick={() => goToBilling(activeGuest)}
                className={`w-full border text-sm font-medium py-2.5 rounded-xl transition-colors cursor-pointer ${t.outlineBtn}`}
              >
                {isPaidInFull
                  ? "View folio"
                  : `Collect $${activeFin.balance.toLocaleString()}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}