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
          </div>
        )}
      </div>
    </div>
  );
}