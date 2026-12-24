"use client";

import React from "react";
import { X } from "lucide-react";
import {
  StatusBadge as SharedStatusBadge,
  Tooltip,
} from "../../components/common/UIPrimitives";
import { BADGE_MAP } from "./frontDeskData";

export function PortalBadge({ status, isDark }) {
  const mapped = BADGE_MAP[status];
  return (
    <SharedStatusBadge
      status={mapped ? mapped.status : status}
      label={mapped ? mapped.label : status}
      isDark={isDark}
    />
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
      className={`border rounded-xl px-5 py-3.5 flex items-center justify-between transition-colors ${t.card}`} > <span className={`text-sm ${t.muted}`}>{label}</span>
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

export function ModalWrapper({ title, onClose, t, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`border rounded-2xl w-full max-w-md p-6 ${t.modalCard}`}>
        <div className="flex items-center justify-between mb-5">
          <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>{title}</h3>
          <Tooltip label="Close">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${t.muted} hover:opacity-80`}
            >
              <X className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
        {children}
      </div>
    </div>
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