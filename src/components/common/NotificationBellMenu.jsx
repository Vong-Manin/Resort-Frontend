"use client";

import React, { useMemo, useState } from "react";
import {
  Bell,
  CalendarDays,
  CheckCheck,
  CreditCard,
  MessageSquare,
  XCircle,
} from "lucide-react";

const INITIAL_NOTIFICATIONS = [
  {
    id: "NTF-101",
    category: "New bookings",
    actor: "John",
    actionText: "booked",
    target: "Ocean View Room (2 nights)",
    time: "2m ago",
    actionLabel: "View Booking",
    unread: true,
    done: false,
  },
  {
    id: "NTF-102",
    category: "Cancellations",
    actor: "Sarah",
    actionText: "cancelled",
    target: "Spa Massage",
    time: "15m ago",
    actionLabel: "View Details",
    unread: true,
    done: false,
  },
  {
    id: "NTF-103",
    category: "Requests",
    actor: "David",
    actionText: "requested an extra blanket in Room",
    target: "102",
    time: "30m ago",
    actionLabel: "Mark Done",
    unread: true,
    done: false,
  },
  {
    id: "NTF-104",
    category: "Payments",
    actor: "",
    actionText: "Payment of",
    target: "$120",
    suffix: "received from Anna",
    time: "1h ago",
    actionLabel: "Verify Payment",
    unread: true,
    done: false,
  },
];

function getStyle(category, isDark) {
  switch (category) {
    case "New bookings":
      return {
        Icon: CalendarDays,
        iconBg: isDark
          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
          : "bg-emerald-50 text-emerald-600 border-emerald-200",
        btnCls: isDark
          ? "bg-emerald-500/15 text-emerald-200 border-emerald-500/30 hover:bg-emerald-500/25"
          : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
      };
    case "Cancellations":
      return {
        Icon: XCircle,
        iconBg: isDark
          ? "bg-rose-500/15 text-rose-300 border-rose-500/25"
          : "bg-rose-50 text-rose-600 border-rose-200",
        btnCls: isDark
          ? "bg-rose-500/15 text-rose-200 border-rose-500/30 hover:bg-rose-500/25"
          : "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100",
      };
    case "Requests":
      return {
        Icon: MessageSquare,
        iconBg: isDark
          ? "bg-amber-400/15 text-amber-300 border-amber-400/25"
          : "bg-amber-50 text-amber-600 border-amber-200",
        btnCls: isDark
          ? "bg-amber-400/15 text-amber-200 border-amber-400/30 hover:bg-amber-400/25"
          : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
      };
    case "Payments":
      return {
        Icon: CreditCard,
        iconBg: isDark
          ? "bg-sky-500/15 text-sky-300 border-sky-500/25"
          : "bg-sky-50 text-sky-600 border-sky-200",
        btnCls: isDark
          ? "bg-sky-500/15 text-sky-200 border-sky-500/30 hover:bg-sky-500/25"
          : "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100",
      };
    default:
      return {
        Icon: Bell,
        iconBg: isDark
          ? "bg-white/10 text-slate-300 border-white/15"
          : "bg-slate-100 text-slate-600 border-slate-200",
        btnCls: isDark
          ? "bg-white/10 text-slate-200 border-white/15 hover:bg-white/15"
          : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200",
      };
  }
}

export default function NotificationsView({ matchesSearch = () => true, isDark, t }) {
  const [filter, setFilter] = useState("All");
  const [items, setItems] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = useMemo(() => items.filter((n) => n.unread).length, [items]);

  const visibleItems = useMemo(() => {
    return items.filter((n) => {
      const catOk = filter === "All" || n.category === filter;
      const text = `${n.actor} ${n.actionText} ${n.target} ${n.suffix || ""} ${n.category}`;
      return catOk && matchesSearch(text);
    });
  }, [items, filter, matchesSearch]);

  const handleActionClick = (item) => {
    const isMarkDone = item.category === "Requests";
    setItems((prev) =>
      prev.map((n) =>
        n.id === item.id
          ? { ...n, unread: false, done: isMarkDone ? true : n.done }
          : n
      )
    );
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-5 sm:p-6 ${t.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
              Notifications
            </h3>
            <p className={`text-sm mt-0.5 ${t.muted}`}>
              {unreadCount} unread update{unreadCount === 1 ? "" : "s"} across bookings, cancellations, requests, and payments.
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#C89B4B] border border-[#C89B4B]/40 hover:bg-[#C89B4B]/10 transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </button>
          )}
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap items-center gap-2 pb-4 mb-2 border-b border-[#ECE7DE] dark:border-white/10">
          {["All", "New bookings", "Cancellations", "Requests", "Payments"].map((cat) => {
            const active = filter === cat;
            return (
/**
 * src/components/common/NotificationBellMenu.jsx
 * --------------------------------------------------------------------------
 * Reviewer Note:
 * Luxury coastal Notification Bell & Dropdown Panel (Option 5: Thumbnail Preview).
 * - Solid surface (no backdrop blur) for crisp readability.
 * - Automatically parses booking notifications so the booked suite/item name
 *   is the bold headline, paired with a muted-gold code pill and a clean
 *   status + stay-dates subtitle.
 * - Matches each notification against `rooms` and `services` to render a crisp
 *   rounded-square photo thumbnail, falling back gracefully to a styled type icon.
 * - Formats verbose timestamps ("0 seconds ago" -> "0s ago", "1 hour ago" -> "1h ago").
 * - Supports mark-all-read, click-to-navigate, delete-one, and clear-all actions.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React, { useState, useEffect, useRef } from "react";
import {
  Bell,
  CalendarCheck2,
  MessageSquare,
  Sparkles,
  Trash2,
  UserCheck,
  Utensils,
  X,
} from "lucide-react";
import { Tooltip } from "./UIPrimitives";

// === SECTION 2: FORMATTING & THUMBNAIL HELPERS ===

function renderTypeIcon(type) {
  switch (type) {
    case "booking":
      return <CalendarCheck2 className="w-4 h-4" />;
    case "service":
      return <Utensils className="w-4 h-4" />;
    case "inquiry":
      return <MessageSquare className="w-4 h-4" />;
    case "profile":
      return <UserCheck className="w-4 h-4" />;
    default:
      return <Sparkles className="w-4 h-4" />;
  }
}

function formatCompactTime(raw = "") {
  if (!raw) return "";
  return String(raw)
    .replace(/\b(\d+)\s+seconds?\s+ago\b/i, "$1s ago")
    .replace(/\b(\d+)\s+minutes?\s+ago\b/i, "$1m ago")
    .replace(/\b(\d+)\s+hours?\s+ago\b/i, "$1h ago")
    .replace(/\b(\d+)\s+days?\s+ago\b/i, "$1d ago")
    .replace(/\b(\d+)\s+weeks?\s+ago\b/i, "$1w ago");
}

function formatStayRange(startIso, endIso) {
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${startIso} – ${endIso}`;
  }

  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });
  const nights = Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / 86400000),
  );
  return `${fmt.format(start)} – ${fmt.format(end)} (${nights} night${nights > 1 ? "s" : ""})`;
}

function extractImageUrl(item) {
  if (!item) return null;
  const firstGallery = Array.isArray(item.gallery) ? item.gallery[0] : null;
  const firstImage = Array.isArray(item.images) ? item.images[0] : null;
  return (
    item.image ||
    item.img ||
    item.photo ||
    item.thumbnail ||
    (typeof firstGallery === "string" ? firstGallery : firstGallery?.url) ||
    (typeof firstImage === "string" ? firstImage : firstImage?.url) ||
    null
  );
}

function parseNotificationDisplay(n, rooms = [], services = []) {
  const rawTitle = String(n.title || "");
  const rawBody = String(n.body || "");

  // 1. Extract booking code like #SBR-2026-4896 if present in title or body
  const codeMatch =
    rawTitle.match(/(#SBR-[A-Z0-9-]+)/i) || rawBody.match(/(#SBR-[A-Z0-9-]+)/i);
  const code = codeMatch ? codeMatch[1] : null;
  const cleanStatus = rawTitle.replace(/\s*#SBR-[A-Z0-9-]+/i, "").trim();

  // 2. Parse suite booking body: "Sanctuary Lagoon Villa (2026-12-30 to 2027-01-01) is confirmed."
  const stayMatch = rawBody.match(
    /^(.+?)\s*\((\d{4}-\d{2}-\d{2})\s+to\s+(\d{4}-\d{2}-\d{2})\)/i,
  );

  let headline = cleanStatus || rawTitle;
  let subtitle = rawBody;

  if (stayMatch) {
    const [, suiteName, checkIn, checkOut] = stayMatch;
    headline = suiteName.trim();
    subtitle = `${cleanStatus || "Booking Confirmed"} · ${formatStayRange(checkIn, checkOut)}`;
  }

  // 3. Resolve photo thumbnail (explicit field first, then match rooms/services by name)
  let thumbnail = n.image || n.thumbnail || null;
  if (!thumbnail) {
    const haystack = `${headline} ${rawBody}`.toLowerCase();

    const matchedRoom = rooms.find(
      (r) => r?.name && haystack.includes(r.name.toLowerCase()),
    );
    if (matchedRoom) {
      thumbnail = extractImageUrl(matchedRoom);
    }

    if (!thumbnail) {
      const matchedService = services.find(
        (s) => s?.name && haystack.includes(s.name.toLowerCase()),
      );
      if (matchedService) {
        thumbnail = extractImageUrl(matchedService);
      }
    }
  }

  return {
    headline,
    code,
    subtitle,
    thumbnail,
    compactTime: formatCompactTime(n.time),
  };
}

// === SECTION 3: NOTIFICATION BELL MENU COMPONENT ===
export function NotificationBellMenu({
  notifications = [],
  rooms = [],
  services = [],
  onMarkRead,
  onClickItem,
  onDeleteItem,
  onClearAll,
  isDark,
  large = false,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      {/* Bell trigger button */}
      <Tooltip label="Notifications" position="bottom">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Notifications"
          aria-expanded={open}
          className={`relative ${
            large ? "w-10 h-10 rounded-full" : "w-9 h-9 rounded-xl"
          } border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
            isDark
              ? "bg-[#111c21] border-white/15 text-slate-200 hover:border-[#C89B4B]"
              : "bg-white border-[#DCD5C9] text-[#102A34] hover:border-[#C89B4B]"
          }`}
        >
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </Tooltip>

      {/* Solid dropdown panel (no blur) */}
      {open && (
        <div
          className={`fixed sm:absolute right-3 sm:right-0 top-[5.25rem] sm:top-full sm:mt-2.5 w-[calc(100vw-1.5rem)] sm:w-[460px] max-w-[calc(100vw-1.5rem)] rounded-2xl border shadow-[0_24px_60px_rgba(15,23,42,0.16)] z-50 overflow-hidden ${
            isDark
              ? "bg-[#0f191e] border-[#C89B4B]/25 text-slate-100"
              : "bg-[#FAF8F5] border-[#E5DFD5] text-[#102A34]"
          }`}
        >
          {/* Header: Title + Unread Pill on left; Actions + Circular Close on right */}
          <div
            className={`px-5 py-3.5 border-b flex items-center justify-between gap-3 ${
              isDark ? "border-white/10" : "border-[#E8E1D5]"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xs font-bold uppercase tracking-[0.16em]">
                Notifications
              </span>
              {unread > 0 && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono-code font-bold ${
                    isDark
                      ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                      : "bg-[#EFE6D5] text-[#9A7836]"
                  }`}
                >
                  {unread} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={onMarkRead}
                  className="text-xs font-semibold text-[#C89B4B] hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              {unread > 0 && notifications.length > 0 && onClearAll && (
                <span
                  aria-hidden="true"
                  className="text-[#C89B4B]/50 text-xs select-none"
                >
                  ·
                </span>
              )}
              {notifications.length > 0 && onClearAll && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs font-semibold text-[#B91C1C] dark:text-rose-400 hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              )}
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C89B4B] text-[#091217]"
                    : isDark
                    ? "bg-white/5 text-slate-300 hover:bg-white/10"
                    : "bg-[#EFEBE2] text-slate-600 hover:text-[#102A34]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Notification Cards */}
        {visibleItems.length === 0 ? (
          <p className={`py-10 text-center text-sm ${t.muted}`}>
            No notifications found in this category.
          </p>
        ) : (
          <div className="divide-y divide-[#F0EBE1] dark:divide-white/5">
            {visibleItems.map((item) => {
              const { Icon, iconBg, btnCls } = getStyle(item.category, isDark);
              return (
                <div
                  key={item.id}
                  className={`py-4 px-2 flex flex-col sm:flex-row sm:items-center gap-3.5 rounded-xl transition-colors ${
                    item.unread
                      ? isDark
                        ? "bg-[#C89B4B]/[0.06]"
                        : "bg-[#FAF6EC]/70"
                      : ""
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className={`text-sm leading-relaxed ${isDark ? "text-slate-200" : "text-[#182026]"}`}>
                      {item.actor && (
                        <strong className={t.heading}>{item.actor} </strong>
                      )}
                      <span>{item.actionText} </span>
                      {item.target && (
                        <strong className={t.heading}>{item.target}</strong>
                      )}
                      {item.suffix ? ` ${item.suffix}` : ""}
                      <span className={`ml-2 text-xs italic ${t.muted}`}>
                        · {item.time}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {item.unread && (
                      <span className="w-2 h-2 rounded-full bg-[#C89B4B]" />
                    )}
                    <button
                      type="button"
                      onClick={() => handleActionClick(item)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        item.done
                          ? isDark
                            ? "bg-white/5 text-slate-400 border-white/10"
                            : "bg-slate-100 text-slate-500 border-slate-200"
                          : btnCls
                      }`}
                    >
                      {item.done ? "Done" : item.actionLabel}
                    </button>
                  </div>
                </div>
              );
            })}
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isDark
                    ? "border-white/15 hover:bg-white/10 text-slate-300 hover:text-white"
                    : "border-[#DDD5C7] hover:bg-[#EFE9DE] text-[#102A34]"
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Notification list */}
          <div
            className={`max-h-[24rem] overflow-y-auto divide-y ${
              isDark ? "divide-white/[0.07]" : "divide-[#EAE3D7]"
            }`}
          >
            {notifications.length === 0 ? (
              <div className="p-10 text-center text-xs opacity-60">
                No notifications yet.
              </div>
            ) : (
              notifications.map((n) => {
                const { headline, code, subtitle, thumbnail, compactTime } =
                  parseNotificationDisplay(n, rooms, services);

                return (
                  <div
                    key={n.id}
                    className={`group px-5 py-4 flex items-center gap-3.5 transition-colors ${
                      !n.read
                        ? isDark
                          ? "bg-[#C89B4B]/[0.07] hover:bg-[#C89B4B]/[0.13]"
                          : "bg-[#FBF7EE] hover:bg-[#F5EFE0]"
                        : isDark
                          ? "hover:bg-white/[0.03]"
                          : "bg-[#FAF8F5] hover:bg-[#F3EFE7]"
                    }`}
                  >
                    {/* Main clickable area: Thumbnail + Headline/Code + Subtitle */}
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onClickItem?.(n);
                      }}
                      className="flex-1 min-w-0 text-left flex items-center gap-3.5 cursor-pointer"
                    >
                      {/* Thumbnail preview with tiny top-right unread gold dot */}
                      <div className="relative shrink-0">
                        {thumbnail ? (
                          <img
                            src={thumbnail}
                            alt={headline}
                            className={`w-12 h-12 rounded-xl object-cover border shadow-xs ${
                              isDark ? "border-white/15" : "border-[#E5DFD5]"
                            } ${n.read ? "opacity-90" : ""}`}
                          />
                        ) : (
                          <div
                            className={`w-12 h-12 rounded-xl border flex items-center justify-center ${
                              isDark
                                ? "bg-[#C89B4B]/15 border-[#C89B4B]/30 text-[#E5C17B]"
                                : "bg-[#F4ECDD] border-[#E3D3B3] text-[#B38637]"
                            }`}
                          >
                            {renderTypeIcon(n.type)}
                          </div>
                        )}

                        {!n.read && (
                          <span
                            aria-label="Unread"
                            className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#D97706] ring-2 ${
                              isDark ? "ring-[#0f191e]" : "ring-[#FBF7EE]"
                            }`}
                          />
                        )}
                      </div>

                      {/* Text hierarchy: Item Name + Code Pill, then Status & Dates */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[13px] leading-snug truncate ${
                              !n.read
                                ? "font-bold"
                                : isDark
                                  ? "font-semibold text-slate-200"
                                  : "font-semibold text-[#102A34]/85"
                            }`}
                          >
                            {headline}
                          </span>

                          {code && (
                            <span
                              className={`px-2 py-0.5 rounded-full font-mono-code text-[10px] font-bold shrink-0 ${
                                isDark
                                  ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                                  : "bg-[#F2E9D8] text-[#9A7836]"
                              }`}
                            >
                              {code}
                            </span>
                          )}
                        </div>

                        <p
                          className={`text-xs mt-1 truncate ${
                            isDark ? "text-slate-400" : "text-slate-600"
                          }`}
                        >
                          {subtitle}
                        </p>
                      </div>
                    </button>

                    {/* Right column: Compact timestamp stacked above subtle delete button */}
                    <div className="flex flex-col items-end justify-between self-stretch shrink-0 pl-1">
                      <span
                        className={`text-[11px] font-mono-code whitespace-nowrap ${
                          isDark ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        {compactTime}
                      </span>

                      {onDeleteItem && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteItem(n.id);
                          }}
                          aria-label={`Delete notification: ${headline}`}
                          className="p-1.5 rounded-lg opacity-55 group-hover:opacity-100 hover:bg-rose-500/15 hover:text-rose-500 transition-all cursor-pointer text-slate-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
}
