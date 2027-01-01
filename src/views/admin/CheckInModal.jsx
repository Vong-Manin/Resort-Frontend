"use client";

/**
 * @file CheckInModal.jsx
 * @description Guest identity verification and key-handover modal for Check-In.
 * Validates National ID / Passport / Driver's License, expiry, phone match, and companion guests.
 */


import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  KeyRound,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

const ID_TYPE_OPTIONS = ["National ID", "Passport", "Driver's License"];

import { getTodayISO, openDatePicker } from "./utils/dateUtils";

function normalizeIdType(raw) {
  const v = String(raw || "").toLowerCase();
  if (v.includes("passport")) return "Passport";
  if (v.includes("driver") || v.includes("license")) return "Driver's License";
  return "National ID";
}

function normalizeIdNumber(val) {
  return String(val || "").replace(/[\s-]/g, "").toUpperCase();
}

function isSequential(str) {
  const s = String(str).toUpperCase();
  if (s.length < 6) return false;
  let asc = true;
  let desc = true;
  for (let i = 1; i < s.length; i++) {
    const diff = s.charCodeAt(i) - s.charCodeAt(i - 1);
    if (diff !== 1) asc = false;
    if (diff !== -1) desc = false;
  }
  return asc || desc;
}

const ID_RULES = {
  "National ID": {
    placeholder: "e.g. 010234567",
    hint: "9–12 digits",
    validate(raw) {
      const clean = normalizeIdNumber(raw);
      if (!clean) return "ID required.";
      if (!/^\d{9,12}$/.test(clean)) return "Enter 9–12 digits.";
      if (/^(\d)\1+$/.test(clean)) return "Invalid repeated digits.";
      if (isSequential(clean)) return "Invalid sequential number.";
      return "";
    },
  },
  Passport: {
    placeholder: "e.g. N1234567",
    hint: "6–9 letters/numbers",
    validate(raw) {
      const clean = normalizeIdNumber(raw);
      if (!clean) return "Passport required.";
      if (!/^[A-Z0-9]{6,9}$/.test(clean)) return "Enter 6–9 letters/numbers.";
      if (/^(.)\1+$/.test(clean)) return "Invalid repeated characters.";
      if (isSequential(clean)) return "Invalid passport number.";
      return "";
    },
  },
  "Driver's License": {
    placeholder: "e.g. DL-0192837",
    hint: "6–15 letters/numbers",
    validate(raw) {
      const clean = normalizeIdNumber(raw);
      if (!clean) return "License required.";
      if (!/^[A-Z0-9]{6,15}$/.test(clean)) return "Enter 6–15 letters/numbers.";
      if (/^(.)\1+$/.test(clean)) return "Invalid repeated characters.";
      if (isSequential(clean)) return "Invalid license number.";
      return "";
    },
  },
};

function maskPhone(phone) {
  const raw = String(phone || "").trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 4) return raw || "";
  return `•••••${digits.slice(-4)}`;
}

function phoneMatchesBooking(input, onFile) {
  const inputDigits = String(input || "").replace(/\D/g, "");
  const fileDigits = String(onFile || "").replace(/\D/g, "");
  if (!fileDigits) return inputDigits.length >= 7;
  if (!inputDigits) return false;
  if (inputDigits === fileDigits) return true;
  if (inputDigits.length === 4 && fileDigits.endsWith(inputDigits)) return true;
  const normInput = inputDigits.startsWith("0") ? `855${inputDigits.slice(1)}` : inputDigits;
  const normFile = fileDigits.startsWith("0") ? `855${fileDigits.slice(1)}` : fileDigits;
  return normInput === normFile;
}


export default function CheckInModal({
  booking,
  financials,
  staffName = "Front Desk",
  reservations = [],
  housekeeping = [],
  isDark = false,
  t = {},
  onClose,
  onGoToBilling,
  onConfirmCheckIn,
}) {
  const [idType, setIdType] = useState("National ID");
  const [idNumber, setIdNumber] = useState("");
  const [idExpiry, setIdExpiry] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [keysIssued, setKeysIssued] = useState(2);
  const [companionGuests, setCompanionGuests] = useState([]);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const todayISO = getTodayISO();

  useEffect(() => {
    if (!booking) return;
    setIdType(normalizeIdType(booking.idType));
    setIdNumber(booking.idNumber || "");
    setIdExpiry(booking.idExpiry || "");
    setPhoneInput("");
    const guestCount = Number(booking.guestsCount || 1);
    setKeysIssued(Math.max(1, Math.min(4, guestCount)));
    setCompanionGuests([]);
    setAttemptedSubmit(false);
  }, [booking?.id]);

  useEffect(() => {
    if (!booking) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [booking, onClose]);

  const paid = Number(financials?.paid ?? booking?.paid ?? 0);
  const netTotal = Number(financials?.netTotal ?? booking?.total ?? 0);
  const balance = Number(financials?.balance ?? booking?.balanceDue ?? Math.max(0, netTotal - paid));
  const paidPct = netTotal > 0 ? Math.min(100, Math.round((paid / netTotal) * 100)) : 0;
  const discount = Number(financials?.discount ?? 0);
  const paymentStatus = financials?.status || (balance <= 0 ? "Paid" : paid > 0 ? "Partial" : "Pending");

  const guestCount = Number(booking?.guestsCount || 1);
  const expectedCompanions = Math.max(0, guestCount - 1);

  // Strip redundant "| Rescheduled to..." text since dates are already in the header
  const cleanBookingNote = useMemo(() => {
    if (!booking?.notes) return "";
    return booking.notes
      .split("|")
      .map((s) => s.trim())
      .filter((s) => s && !/^rescheduled\b/i.test(s))
      .join(" · ");
  }, [booking?.notes]);

  const roomInfo = useMemo(() => {
    if (!booking?.room || !housekeeping.length) return null;
    return housekeeping.find((h) => h.room === booking.room) || null;
  }, [booking?.room, housekeeping]);

  const isRoomBlocked = roomInfo?.status === "Out of order";
  const isRoomNotReady = roomInfo && roomInfo.status !== "Ready";

  const activeRule = ID_RULES[idType] || ID_RULES["National ID"];
  const idError = idNumber ? activeRule.validate(idNumber) : "ID required.";
  const isExpired = Boolean(idExpiry && idExpiry < todayISO);

  const hasPhoneOnFile = Boolean(String(booking?.phone || "").replace(/\D/g, "").length >= 4);
  const phoneValid = phoneMatchesBooking(phoneInput, booking?.phone);
  const phoneError = phoneValid
    ? ""
    : hasPhoneOnFile
    ? "Doesn't match on file."
    : "Enter at least 7 digits.";

  const duplicateActiveStay = useMemo(() => {
    const cleanId = normalizeIdNumber(idNumber);
    if (!cleanId || !reservations.length || !booking) return null;
    return reservations.find((r) => {
      if (r.id === booking.id || r.status !== "Checked-In") return false;
      if (normalizeIdNumber(r.idNumber) === cleanId) return true;
      const otherCompanions = r.checkInDetails?.companionGuests || [];
      return otherCompanions.some((g) => normalizeIdNumber(g.idNumber) === cleanId);
    });
  }, [idNumber, reservations, booking]);

  const companionErrors = useMemo(() => {
    const primaryClean = normalizeIdNumber(idNumber);
    const seen = new Set(primaryClean ? [primaryClean] : []);
    return companionGuests.map((comp) => {
      const nameErr = !comp.fullName.trim() ? "Name required." : "";
      const rule = ID_RULES[comp.idType] || ID_RULES["National ID"];
      let compIdErr = rule.validate(comp.idNumber);
      const clean = normalizeIdNumber(comp.idNumber);
      if (!compIdErr && clean) {
        if (seen.has(clean)) {
          compIdErr = "Duplicate ID.";
        } else {
          seen.add(clean);
        }
      }
      return { nameErr, idErr: compIdErr };
    });
  }, [companionGuests, idNumber]);

  const hasCompanionErrors = companionErrors.some((e) => e.nameErr || e.idErr);

  const canSubmit =
    Boolean(booking) &&
    !idError &&
    !isExpired &&
    !duplicateActiveStay &&
    !isRoomBlocked &&
    phoneValid &&
    !hasCompanionErrors;

  if (!booking) return null;

  const handleAddCompanion = () => {
    setCompanionGuests((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), fullName: "", idType: "National ID", idNumber: "" },
    ]);
  };

  const handleUpdateCompanion = (rowId, field, value) => {
    setCompanionGuests((prev) =>
      prev.map((g) => (g.id === rowId ? { ...g, [field]: value } : g))
    );
  };

  const handleRemoveCompanion = (rowId) => {
    setCompanionGuests((prev) => prev.filter((g) => g.id !== rowId));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAttemptedSubmit(true);
    if (!canSubmit) return;

    const cleanCompanions = companionGuests.map((g) => ({
      fullName: g.fullName.trim(),
      idType: g.idType,
      idNumber: normalizeIdNumber(g.idNumber),
      isPrimary: false,
    }));

    const confirmedPhone = hasPhoneOnFile ? booking.phone : phoneInput.trim();

    onConfirmCheckIn?.(booking.id, {
      idType,
      idNumber: normalizeIdNumber(idNumber),
      idExpiry: idExpiry || null,
      confirmedPhone,
      confirmedEmail: booking.email || "",
      keysIssued,
      companionGuests: cleanCompanions,
      checkedInBy: staffName,
      checkedInAt: new Date().toISOString(),
    });
  };

  const labelClass = `block text-xs font-medium mb-1.5 ${
    t.muted || (isDark ? "text-slate-300" : "text-slate-600")
  }`;

  const inputBase = `w-full h-11 rounded-xl border px-3.5 text-sm outline-none transition-colors ${
    t.input ||
    (isDark
      ? "bg-slate-800 border-slate-700 text-white placeholder-slate-400"
      : "bg-white border-[#D6CFC2] text-[#102A34] placeholder-slate-400")
  } focus:border-[#C89B4B] focus:ring-0`;

  const roomBadgeStyle = !roomInfo
    ? ""
    : roomInfo.status === "Ready"
    ? isDark
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
      : "bg-emerald-50 text-emerald-700 border-emerald-200"
    : roomInfo.status === "Out of order"
    ? isDark
      ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
      : "bg-rose-50 text-rose-700 border-rose-200"
    : isDark
    ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
    : "bg-amber-50 text-amber-800 border-amber-200";

  const borderClass = t.border || (isDark ? "border-white/10" : "border-[#ECE7DE]");
  const headingClass = t.heading || (isDark ? "text-white" : "text-[#102A34]");
  const mutedClass = t.muted || (isDark ? "text-slate-400" : "text-slate-500");

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkin-modal-title"
        className={`w-full max-w-2xl max-h-[92vh] overflow-y-auto border rounded-3xl shadow-2xl ${
          t.modalCard || t.card || (isDark ? "bg-[#0E1E25] border-white/10" : "bg-white border-[#E3DDD2]")
        }`}
      >
        {/* HEADER */}
        <div className={`px-6 pt-6 pb-4 border-b flex items-start justify-between gap-4 ${borderClass}`}>
          <div className="min-w-0">
            <p className={`text-[11px] font-bold tracking-[0.2em] uppercase ${t.eyebrow || "text-[#C89B4B]"}`}>
              Guest Check-In
            </p>
            <h3
              id="checkin-modal-title"
              className={`font-luxury font-semibold text-3xl leading-tight mt-0.5 truncate ${headingClass}`}
            >
              {booking.guest}
            </h3>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 mt-2 text-xs">
              <span className={`font-mono-code font-semibold ${t.accentText || "text-[#C89B4B]"}`}>
                {booking.id}
              </span>
              <span className={mutedClass}>·</span>
              <span className={`font-mono-code font-semibold ${headingClass}`}>
                Room {booking.room}
              </span>
              {roomInfo && (
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${roomBadgeStyle}`}>
                  {roomInfo.status}
                </span>
              )}
              {(booking.checkIn || booking.checkOut) && (
                <>
                  <span className={mutedClass}>·</span>
                  <span className={`inline-flex items-center gap-1 ${mutedClass}`}>
                    <Calendar className="w-3.5 h-3.5" />
                    {booking.checkIn} → {booking.checkOut}
                  </span>
                </>
              )}
              <span className={mutedClass}>·</span>
              <span className={`inline-flex items-center gap-1 ${mutedClass}`}>
                <Users className="w-3.5 h-3.5" />
                {String(guestCount).padStart(2, "0")} {guestCount === 1 ? "guest" : "guests"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close check-in modal"
            className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              t.outlineBtn || (isDark ? "border-white/15 hover:bg-white/10" : "border-[#DCD5C9] hover:bg-[#F3EFE6]")
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* FORM BODY */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Room Readiness Warning */}
          {isRoomNotReady && (
            <div
              className={`rounded-2xl border px-4 py-3 flex items-start gap-2.5 text-xs ${
                isRoomBlocked
                  ? isDark
                    ? "bg-rose-500/15 border-rose-400/35 text-rose-200"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                  : isDark
                  ? "bg-amber-500/15 border-amber-400/35 text-amber-200"
                  : "bg-amber-50 border-amber-200 text-amber-800"
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {isRoomBlocked
                    ? `Room ${booking.room} is Out of order.`
                    : `Room ${booking.room} is "${roomInfo.status}".`}
                </p>
                <p className="mt-0.5 opacity-90">
                  {isRoomBlocked
                    ? "Reassign room or update Housekeeping first."
                    : "Confirm with Housekeeping before handover."}
                </p>
              </div>
            </div>
          )}

          {/* Clean Booking Note */}
          {cleanBookingNote && (
            <div
              className={`rounded-xl border px-4 py-2.5 text-xs ${
                t.cardInset || (isDark ? "bg-white/[0.03] border-white/10" : "bg-[#FAF8F4] border-[#ECE7DE]")
              }`}
            >
              <span className={`font-semibold ${headingClass}`}>Note: </span>
              <span className={t.subText || mutedClass}>{cleanBookingNote}</span>
            </div>
          )}

          {/* Payment Summary Banner */}
          <div
            className={`rounded-2xl border px-4 py-3 ${
              balance <= 0
                ? isDark
                  ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-200"
                  : "bg-emerald-50 border-emerald-200 text-emerald-900"
                : isDark
                ? "bg-amber-500/10 border-amber-400/30 text-amber-200"
                : "bg-[#FBF5E8] border-[#E7D3A5] text-[#6B4A10]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
              <span className="inline-flex items-center gap-2">
                {balance <= 0 ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {paymentStatus} · {paidPct}% paid (
                  <span className="font-mono-code">
                    ${paid.toLocaleString()}/${netTotal.toLocaleString()}
                  </span>
                  )
                  {discount > 0 && (
                    <span className="ml-1.5 text-xs font-normal opacity-80">
                      · -${discount.toLocaleString()} off
                    </span>
                  )}
                </span>
              </span>

              {balance > 0 && onGoToBilling && (
                <button
                  type="button"
                  onClick={() => onGoToBilling(booking)}
                  className="underline underline-offset-2 font-semibold text-sm hover:opacity-80 cursor-pointer whitespace-nowrap"
                >
                  Collect ${balance.toLocaleString()}
                </button>
              )}
            </div>
            <p className="text-xs mt-1 opacity-85">
              {balance <= 0
                ? "Full balance settled."
                : `Verify in bank/POS · $${balance.toLocaleString()} due at check-out.`}
            </p>
          </div>

          {/* Primary Guest ID Verification */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-5">
              <label htmlFor="checkin-id-type" className={labelClass}>
                ID type
              </label>
              <div className="relative">
                <select
                  id="checkin-id-type"
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className={`${inputBase} appearance-none pr-10 cursor-pointer`}
                >
                  {ID_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${mutedClass}`}
                />
              </div>
            </div>

            <div className="sm:col-span-7">
              <label htmlFor="checkin-id-number" className={labelClass}>
                ID / Passport # <span className="text-rose-500">*</span>
              </label>
              <input
                id="checkin-id-number"
                type="text"
                autoFocus
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder={activeRule.placeholder}
                className={`${inputBase} font-mono-code ${
                  (attemptedSubmit || idNumber) && (idError || duplicateActiveStay)
                    ? "border-rose-400 focus:border-rose-500"
                    : ""
                }`}
              />
              {duplicateActiveStay ? (
                <p className="text-[11px] text-rose-500 font-medium mt-1">
                  In use by {duplicateActiveStay.guest} (Room {duplicateActiveStay.room}).
                </p>
              ) : (attemptedSubmit || idNumber) && idError ? (
                <p className="text-[11px] text-rose-500 mt-1">{idError}</p>
              ) : (
                <p className={`text-[11px] mt-1 ${mutedClass}`}>{activeRule.hint}</p>
              )}
            </div>
          </div>

          {/* Expiry Date + Phone Confirmation + Keys Stepper */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-4">
              <label htmlFor="checkin-id-expiry" className={labelClass}>
                ID expiry <span className={`font-normal ${mutedClass}`}>(optional)</span>
              </label>
              <input
                id="checkin-id-expiry"
                type="date"
                value={idExpiry}
                onClick={(e) => openDatePicker(e.currentTarget)}
                onChange={(e) => setIdExpiry(e.target.value)}
                className={`${inputBase} cursor-pointer [&::-webkit-calendar-picker-indicator]:cursor-pointer ${
                  isExpired ? "border-rose-400 focus:border-rose-500" : ""
                }`}
              />
              {isExpired && (
                <p className="text-[11px] text-rose-500 font-medium mt-1">
                  Expired ID — ask for valid ID.
                </p>
              )}
            </div>

            <div className="sm:col-span-5">
              <label htmlFor="checkin-phone" className={labelClass}>
                Phone verification <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone
                  className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${mutedClass}`}
                />
                <input
                  id="checkin-phone"
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder={hasPhoneOnFile ? "Enter phone or last 4" : "+855 12 345 678"}
                  className={`${inputBase} pl-10 ${
                    (attemptedSubmit || phoneInput) && phoneError
                      ? "border-rose-400 focus:border-rose-500"
                      : ""
                  }`}
                />
              </div>
              {hasPhoneOnFile && (
                <p className={`text-[11px] mt-1 ${mutedClass}`}>
                  On file: <span className="font-mono-code">{maskPhone(booking.phone)}</span>
                </p>
              )}
              {(attemptedSubmit || phoneInput) && phoneError ? (
                <p className="text-[11px] text-rose-500 mt-0.5">{phoneError}</p>
              ) : (
                !hasPhoneOnFile && (
                  <p className={`text-[11px] mt-1 ${mutedClass}`}>No phone on file.</p>
                )
              )}
            </div>

            <div className="sm:col-span-3">
              <label className={labelClass}>Keys issued</label>
              <div
                className={`h-11 rounded-xl border flex items-center justify-between px-1.5 ${
                  t.input || (isDark ? "bg-slate-800 border-slate-700" : "bg-white border-[#D6CFC2]")
                }`}
              >
                <button
                  type="button"
                  aria-label="Decrease keys"
                  disabled={keysIssued <= 1}
                  onClick={() => setKeysIssued((k) => Math.max(1, k - 1))}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-35 cursor-pointer ${
                    isDark ? "hover:bg-white/10" : "hover:bg-[#F3EFE6]"
                  }`}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className={`inline-flex items-center gap-1.5 font-mono-code text-sm font-semibold ${headingClass}`}>
                  <KeyRound className={`w-3.5 h-3.5 ${t.accentText || "text-[#C89B4B]"}`} />
                  {keysIssued}
                </span>
                <button
                  type="button"
                  aria-label="Increase keys"
                  disabled={keysIssued >= 6}
                  onClick={() => setKeysIssued((k) => Math.min(6, k + 1))}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-35 cursor-pointer ${
                    isDark ? "hover:bg-white/10" : "hover:bg-[#F3EFE6]"
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Companion Guests */}
          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              t.cardInset || (isDark ? "bg-white/[0.03] border-white/10" : "bg-[#FAF8F4] border-[#ECE7DE]")
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className={`text-xs font-semibold flex items-center gap-1.5 ${headingClass}`}>
                <Users className={`w-3.5 h-3.5 ${t.accentText || "text-[#C89B4B]"}`} />
                Additional guests
                {expectedCompanions > 0 && (
                  <span className={`font-normal ${mutedClass}`}>
                    ({companionGuests.length}/{expectedCompanions})
                  </span>
                )}
              </p>

              <button
                type="button"
                onClick={handleAddCompanion}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  t.outlineBtn || (isDark ? "border-white/15 hover:bg-white/10" : "border-[#DCD5C9] bg-white hover:bg-[#F3EFE6]")
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Add guest
              </button>
            </div>

            {companionGuests.length > 0 && (
              <div className="space-y-2.5">
                {companionGuests.map((comp, idx) => {
                  const err = companionErrors[idx] || {};
                  const compRule = ID_RULES[comp.idType] || ID_RULES["National ID"];
                  return (
                    <div
                      key={comp.id}
                      className={`grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start p-3 rounded-xl border ${
                        isDark ? "bg-black/20 border-white/10" : "bg-white border-[#E7E1D6]"
                      }`}
                    >
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={comp.fullName}
                          onChange={(e) => handleUpdateCompanion(comp.id, "fullName", e.target.value)}
                          placeholder={`Guest ${idx + 2} name *`}
                          className={`${inputBase} h-10 text-xs ${
                            attemptedSubmit && err.nameErr ? "border-rose-400" : ""
                          }`}
                        />
                        {attemptedSubmit && err.nameErr && (
                          <p className="text-[11px] text-rose-500 mt-1">{err.nameErr}</p>
                        )}
                      </div>

                      <div className="sm:col-span-3 relative">
                        <select
                          value={comp.idType}
                          onChange={(e) => handleUpdateCompanion(comp.id, "idType", e.target.value)}
                          className={`${inputBase} h-10 text-xs appearance-none pr-9 cursor-pointer`}
                        >
                          {ID_TYPE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedClass}`}
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={comp.idNumber}
                          onChange={(e) => handleUpdateCompanion(comp.id, "idNumber", e.target.value)}
                          placeholder={compRule.placeholder}
                          className={`${inputBase} h-10 text-xs font-mono-code ${
                            (attemptedSubmit || comp.idNumber) && err.idErr ? "border-rose-400" : ""
                          }`}
                        />
                        {(attemptedSubmit || comp.idNumber) && err.idErr && (
                          <p className="text-[11px] text-rose-500 mt-1">{err.idErr}</p>
                        )}
                      </div>

                      <div className="sm:col-span-1 flex sm:justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveCompanion(comp.id)}
                          aria-label={`Remove guest ${idx + 2}`}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${mutedClass} hover:text-rose-500 hover:bg-rose-500/10`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className={`flex flex-wrap items-center justify-between gap-3 pt-4 border-t ${borderClass}`}>
            <span className={`inline-flex items-center gap-1.5 text-xs ${mutedClass}`}>
              <ShieldCheck className={`w-4 h-4 ${t.accentText || "text-[#C89B4B]"}`} />
              Logged by <strong className={headingClass}>{staffName}</strong>
            </span>

            <button
              type="submit"
              disabled={!canSubmit}
              className={`h-11 px-6 rounded-xl text-sm font-semibold transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
                t.primaryBtn || "bg-[#C89B4B] hover:bg-[#B5893E] text-[#091217]"
              }`}
            >
              Complete Check-In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}