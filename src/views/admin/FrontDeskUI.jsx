"use client";

/**
 * @file FrontDeskUI.jsx
 * @description Shared UI primitives for the Front Desk Portal:
 * PortalBadge, PaymentProgressCard, KpiCard, StatusPill, FilterBar, ModalWrapper, and InputField.
 */


import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Clock, X } from "lucide-react";
import { StatusBadge as SharedStatusBadge } from "../../components/common/UIPrimitives";
import { BADGE_MAP } from "./frontDeskData";

export function PortalBadge({ status, label, isDark }) {
  const mapped = BADGE_MAP[status];
  const displayLabel = label ?? (mapped ? mapped.label : status);

  if (status === "Partial" && !mapped) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border ${
          isDark
            ? "bg-[#C89B4B]/20 text-[#F3DFB4] border-[#C89B4B]/40"
            : "bg-[#C89B4B]/15 text-[#8A6116] border-[#C89B4B]/40"
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#C89B4B] shrink-0" />
        {displayLabel}
      </span>
    );
  }

  return (
    <SharedStatusBadge
      status={mapped ? mapped.status : status}
      label={displayLabel}
      isDark={isDark}
    />
  );
}

export function PaymentProgressCard({
  financials,
  policyGate = null,
  onCollectPayment = null,
  isDark,
  t,
}) {
  if (!financials) return null;

  const {
    netTotal = 0,
    paid = 0,
    discount = 0,
    tierLabel = null,
    balance = 0,
    paidPercent = 0,
    status = "Pending",
    isVoid = false,
  } = financials;

  const clampedPercent = Math.min(100, Math.max(0, Number(paidPercent) || 0));

  const barColor =
    status === "Paid"
      ? "bg-emerald-500"
      : status === "Partial"
      ? "bg-[#C89B4B]"
      : "bg-rose-400";

  const badgeTone =
    status === "Paid"
      ? isDark
        ? "bg-emerald-500/20 text-emerald-300"
        : "bg-emerald-50 text-emerald-700"
      : status === "Partial"
      ? isDark
        ? "bg-[#C89B4B]/20 text-[#F3DFB4]"
        : "bg-[#C89B4B]/15 text-[#8A6116]"
      : isDark
      ? "bg-rose-500/20 text-rose-300"
      : "bg-rose-50 text-rose-700";

  const surface = isDark
    ? "bg-white/5 border-white/10"
    : "bg-[#FAF8F4] border-[#DCD5C9]";

  return (
    <div className={`rounded-2xl border p-4 space-y-3 ${surface}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[11px] font-bold uppercase tracking-[0.16em] ${t.muted}`}>
          Payment progress
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${badgeTone}`}
        >
          {status} · {clampedPercent}%
        </span>
      </div>

      {/* Progress Bar */}
      <div
        className={`h-2 w-full rounded-full overflow-hidden ${
          isDark ? "bg-white/10" : "bg-[#E9E3D7]"
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>

      {/* Totals Trio */}
      <div className="grid grid-cols-3 gap-2 text-xs pt-0.5">
        <div>
          <p className={t.muted}>Paid</p>
          <p className={`font-mono-code font-semibold text-sm tabular-nums ${t.heading}`}>
            ${Number(paid).toLocaleString()}
          </p>
        </div>

        <div>
          <p className={t.muted}>Net total</p>
          <p className={`font-mono-code font-semibold text-sm tabular-nums ${t.heading}`}>
            ${Number(netTotal).toLocaleString()}
          </p>
          {discount > 0 && (
            <p
              className={`text-[10px] font-medium mt-0.5 ${
                isDark ? "text-emerald-300" : "text-emerald-700"
              }`}
            >
              -${Number(discount).toLocaleString()} {tierLabel ? `${tierLabel} ` : ""}discount
            </p>
          )}
        </div>

        <div className="text-right">
          <p className={t.muted}>Balance due</p>
          <p
            className={`font-mono-code font-semibold text-sm tabular-nums ${
              balance > 0
                ? t.accentText
                : isDark
                ? "text-emerald-300"
                : "text-emerald-700"
            }`}
          >
            ${Number(balance).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Policy Hint + Direct Billing Button */}
      {!isVoid && policyGate && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11px] ${t.border}`}
        >
          <span
            className={`inline-flex items-start gap-1.5 min-w-0 ${
              policyGate.allowed
                ? balance > 0
                  ? isDark
                    ? "text-[#F3DFB4]"
                    : "text-[#8A6116]"
                  : isDark
                  ? "text-emerald-300"
                  : "text-emerald-700"
                : isDark
                ? "text-amber-200"
                : "text-amber-800"
            }`}
          >
            {policyGate.allowed ? (
              balance > 0 ? (
                <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              )
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            )}
            <span>{policyGate.message || policyGate.reason}</span>
          </span>

          {balance > 0 && onCollectPayment && (
            <button
              type="button"
              onClick={onCollectPayment}
              className="underline font-semibold cursor-pointer shrink-0"
            >
              Collect ${Number(balance).toLocaleString()}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function KpiCard({ label, value, t }) {
  return (
    <div className={`border rounded-2xl p-5 transition-colors ${t.card}`}>
      <p className={`text-sm font-medium mb-3 ${t.muted}`}>{label}</p>
      <p
        className={`font-luxury font-semibold text-4xl sm:text-5xl leading-none tracking-tight tabular-nums ${t.accentText}`}
      >
        {value}
      </p>
    </div>
  );
}

export function StatusPill({ label, value, t }) {
  return (
    <div
      className={`border rounded-xl px-5 py-3.5 flex items-center justify-between transition-colors ${t.card}`}
    >
      <span className={`text-sm ${t.muted}`}>{label}</span>
      <span className={`font-mono-code text-sm font-semibold ${t.heading}`}>{value}</span>
    </div>
  );
}

export function FilterBar({ options, active, onChange, isDark }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {options.map((opt) => (
        <button
          type="button"
          key={opt}
          onClick={() => onChange(opt)}
          className={`px-5 py-2 rounded-full text-sm font-semibold border transition-colors ${
            active === opt
              ? isDark
                ? "bg-[#C89B4B]/15 border-[#C89B4B] text-[#E5C17B]"
                : "bg-[#C89B4B]/15 border-[#C89B4B] text-[#102A34]"
              : isDark
              ? "bg-transparent border-white/15 text-slate-300 hover:bg-white/5"
              : "bg-white border-[#DCD5C9] text-slate-600 hover:bg-[#F3EFE6]"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export function ModalWrapper({ title, onClose, t = {}, children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-xl my-auto max-h-[90vh] flex flex-col border rounded-2xl shadow-2xl overflow-hidden ${
          t.modalCard || "bg-white border-[#DCD5C9]"
        }`}
      >
        <div
          className={`flex items-center justify-between gap-3 px-6 py-4 border-b shrink-0 ${
            t.border || "border-[#EAE4D9]"
          }`}
        >
          <h3
            className={`font-luxury font-semibold text-2xl truncate ${
              t.heading || "text-[#102A34]"
            }`}
          >
            {title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              t.outlineBtn || "hover:bg-black/5 text-slate-600"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  t,
}) {
  return (
    <div>
      <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full h-11 border rounded-xl px-3.5 text-sm outline-none ${t.input}`}
      />
    </div>
  );
}