"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, X } from "lucide-react";
import {
  CHECK_IN_POLICY,
  checkInPaymentGate,
} from "./frontDeskData";

const ID_TYPES = [
  { value: "national_id", label: "National ID", hint: "9–12 digits" },
  { value: "passport", label: "Passport", hint: "6–12 letters/numbers" },
  { value: "driver_license", label: "Driver's License", hint: "6–15 letters/numbers" },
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

export default function CheckInModal({
  booking,
  financials = null,
  policy = CHECK_IN_POLICY,
  staffName = "Rathana Keo",
  onClose,
  onConfirmCheckIn,
  onGoToBilling,
  isDark,
  t,
}) {
  const [idType, setIdType] = useState("national_id");
  const [idNumber, setIdNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [keysIssuedCount, setKeysIssuedCount] = useState(1);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState("");

  useEffect(() => {
    if (!booking) return;
    const saved = booking.checkInDetails || {};
    setIdType(saved.idType || booking.idType || "national_id");
    setIdNumber(saved.idNumber || booking.idNumber || "");
    setPhone(saved.confirmedPhone || booking.phone || "");
    setKeysIssuedCount(
      saved.keysIssuedCount || Math.min(2, Math.max(1, booking.guestsCount || 1))
    );
    setError("");
    setErrorField("");
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [booking, onClose]);

  if (!booking) return null;

  // Fallback if caller hasn't passed computed financials yet
  const fin = financials || (() => {
    const subtotal = Number(booking.total || 0);
    const tax = Math.round(subtotal * 0.1);
    const netTotal = subtotal + tax;
    const paid = Number(booking.paid || 0);
    const balance = Math.max(0, netTotal - paid);
    const paidPercent =
      netTotal > 0 ? Math.min(100, Math.round((paid / netTotal) * 100)) : 100;
    const status = balance <= 0 ? "Paid" : paid > 0 ? "Partial" : "Pending";
    return { subtotal, tax, discount: 0, netTotal, paid, balance, paidPercent, status };
  })();

  const gate = checkInPaymentGate(fin, policy);
  const selectedIdMeta = ID_TYPES.find((opt) => opt.value === idType) || ID_TYPES[0];

  const clearError = (field) => {
    if (!error) return;
    if (!field || errorField === field) {
      setError("");
      setErrorField("");
    }
  };

  const fail = (field, message) => {
    setErrorField(field);
    setError(message);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!gate.allowed) {
      return fail("payment", gate.reason);
    }

    const trimmedId = idNumber.trim();
    if (!trimmedId) {
      return fail("idNumber", "Enter the guest's ID or passport number.");
    }
    if (!isValidIdFormat(idType, trimmedId)) {
      return fail(
        "idNumber",
        `Invalid ${selectedIdMeta.label} format — enter ${selectedIdMeta.hint}.`
      );
    }

    const expectedId = String(booking.idNumber || "").trim();
    if (expectedId) {
      if (booking.idType && idType !== booking.idType) {
        return fail("idType", "Selected ID type does not match the booking record.");
      }
      if (normalizeId(trimmedId) !== normalizeId(expectedId)) {
        return fail(
          "idNumber",
          "ID / Passport number does not match the booking record."
        );
      }
    }

    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      return fail("phone", "Enter the guest's phone number.");
    }
    if (!isValidPhoneFormat(trimmedPhone)) {
      return fail("phone", "Enter a valid phone number (8–15 digits).");
    }

    const expectedPhone = String(booking.phone || "").trim();
    if (expectedPhone && normalizePhone(trimmedPhone) !== normalizePhone(expectedPhone)) {
      return fail("phone", "Phone number does not match the booking record.");
    }

    const keysNum = Number(keysIssuedCount);
    if (!Number.isInteger(keysNum) || keysNum < 1 || keysNum > 6) {
      return fail("keys", "Keys issued must be a whole number between 1 and 6.");
    }

    setError("");
    setErrorField("");
    onConfirmCheckIn?.(booking.id, {
      idType,
      idNumber: trimmedId,
      confirmedPhone: trimmedPhone,
      keysIssuedCount: keysNum,
      checkedInAt: new Date().toISOString(),
      checkedInBy: staffName,
    });
  };

  const surfaceClass = isDark
    ? "bg-[#111E24] border-white/15 text-slate-100"
    : "bg-white border-[#DCD5C9] text-[#102A34]";

  const invalidStyle = (field) =>
    errorField === field ? { borderColor: "#f43f5e" } : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkin-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-3xl border shadow-2xl overflow-hidden ${surfaceClass}`}
      >
        {/* Header */}
        <div className={`flex items-start justify-between gap-4 border-b px-6 py-5 ${t.border}`}>
          <div>
            <p className={`text-[11px] font-bold uppercase tracking-[0.2em] ${t.eyebrow}`}>
              Guest Check-In
            </p>
            <h2
              id="checkin-modal-title"
              className={`font-luxury font-semibold text-2xl mt-0.5 ${t.heading}`}
            >
              {booking.guest}
            </h2>
            <p className={`text-xs font-mono-code mt-1 ${t.accentText}`}>
              {booking.id} · Room {booking.room}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close check-in modal"
            className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer ${t.outlineBtn}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          {/* 3-State Payment Gate Banner */}
          {gate.tier === "full" && (
            <div
              className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs ${
                isDark
                  ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-200"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Paid in full ($0 due)
              </span>
              <span className="font-mono-code opacity-80">
                {booking.guestsCount || 1} guest(s)
              </span>
            </div>
          )}

          {gate.tier === "partial" && (
            <div
              className={`space-y-1.5 rounded-2xl border px-4 py-3 text-xs ${
                isDark
                  ? "bg-[#C89B4B]/12 border-[#C89B4B]/35 text-[#F3DFB4]"
                  : "bg-[#C89B4B]/10 border-[#C89B4B]/35 text-[#6F4E12]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Clock className="w-4 h-4 shrink-0" />
                  Partial · {fin.paidPercent}% paid (${fin.paid}/${fin.netTotal})
                </span>
                <button
                  type="button"
                  onClick={() => onGoToBilling?.(booking)}
                  className="underline font-semibold cursor-pointer shrink-0"
                >
                  Collect ${fin.balance}
                </button>
              </div>
              <p className="text-[11px] opacity-90">
                Deposit meets check-in policy. Remaining ${fin.balance} must be paid before check-out.
              </p>
            </div>
          )}

          {gate.tier === "blocked" && (
            <div
              className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs ${
                isDark
                  ? "bg-rose-500/10 border-rose-400/35 text-rose-200"
                  : "bg-rose-50 border-rose-200 text-rose-900"
              }`}
            >
              <span className="inline-flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>{fin.status}</strong> — {gate.reason}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onGoToBilling?.(booking)}
                className="shrink-0 underline font-semibold cursor-pointer"
              >
                Billing
              </button>
            </div>
          )}

          {/* ID Type + Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className={`text-xs font-medium ${t.muted}`}>ID type</span>
              <select
                value={idType}
                onChange={(e) => {
                  setIdType(e.target.value);
                  clearError("idType");
                  clearError("idNumber");
                }}
                style={invalidStyle("idType")}
                className={`w-full h-10 rounded-xl border px-3 text-sm outline-none ${t.input}`}
              >
                {ID_TYPES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className={`text-xs font-medium ${t.muted}`}>
                ID / Passport # <span className="text-rose-500">*</span>
              </span>
              <input
                type="text"
                value={idNumber}
                onChange={(e) => {
                  setIdNumber(e.target.value);
                  clearError("idNumber");
                }}
                placeholder={
                  idType === "national_id" ? "e.g. 010234567" : "e.g. N01234567"
                }
                style={invalidStyle("idNumber")}
                aria-invalid={errorField === "idNumber"}
                className={`w-full h-10 rounded-xl border px-3 text-sm font-mono-code outline-none ${t.input}`}
              />
            </label>
          </div>

          {/* Phone + Keys Issued */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="sm:col-span-2 space-y-1">
              <span className={`text-xs font-medium ${t.muted}`}>
                Phone number <span className="text-rose-500">*</span>
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearError("phone");
                }}
                placeholder="+855 12 345 678"
                style={invalidStyle("phone")}
                aria-invalid={errorField === "phone"}
                className={`w-full h-10 rounded-xl border px-3 text-sm outline-none ${t.input}`}
              />
            </label>

            <label className="space-y-1">
              <span className={`text-xs font-medium ${t.muted}`}>Keys issued</span>
              <input
                type="number"
                min={1}
                max={6}
                value={keysIssuedCount}
                onChange={(e) => {
                  setKeysIssuedCount(e.target.value);
                  clearError("keys");
                }}
                style={invalidStyle("keys")}
                aria-invalid={errorField === "keys"}
                className={`w-full h-10 rounded-xl border px-3 text-sm font-mono-code outline-none ${t.input}`}
              />
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-500 flex items-center gap-1.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </p>
          )}

          {/* Actions — Complete Check-In always visible, blocked on submit if rules fail */}
          <div className={`flex items-center justify-between gap-3 pt-3 border-t ${t.border}`}>
            <span className={`text-[11px] ${t.muted}`}>
              By <strong>{staffName}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className={`h-10 px-4 rounded-xl border text-sm font-medium cursor-pointer ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`h-10 px-5 rounded-xl text-sm font-semibold cursor-pointer ${t.primaryBtn}`}
              >
                Complete Check-In
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}