"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  CalendarCheck,
  CalendarClock,
  ChevronDown,
  SlidersHorizontal,
  UserCheck,
  X,
} from "lucide-react";
import { Tooltip } from "../../../components/common/UIPrimitives";
import { PortalBadge } from "../FrontDeskUI";
import { getGuestKey, getGuestTier, getStayAlert, getTodayISO } from "../frontDeskData";

const STATUS_OPTIONS = [
  { key: "Confirmed", label: "Confirmed", dot: "bg-amber-400" },
  { key: "Checked-In", label: "Checked-In", dot: "bg-sky-400" },
  { key: "Checked-Out", label: "Checked-Out", dot: "bg-emerald-500" },
  { key: "No-Show", label: "No-Show", dot: "bg-slate-400" },
  { key: "Cancelled", label: "Cancelled", dot: "bg-rose-400" },
];

export default function ReservationsView({
  reservations,
  resFilter,
  setResFilter,
  matchesSearch,
  onSelectBooking,
  onOpenGuestHistory,
  onResolveBooking,
  isDark,
  t,
}) {
  const [todaySubFilter, setTodaySubFilter] = useState("All");
  const [upcomingSubFilter, setUpcomingSubFilter] = useState("All");
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const statusMenuRef = useRef(null);

  const todayISO = getTodayISO();

  useEffect(() => {
    if (!statusMenuOpen) return;
    const handleOutside = (e) => {
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target)) {
        setStatusMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setStatusMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [statusMenuOpen]);

  const isUpcomingCheckIn = (r) =>
    r.status === "Confirmed" && r.checkIn > todayISO;

  const isUpcomingCheckOut = (r) =>
    r.checkOut > todayISO &&
    (r.status === "Checked-In" ||
      (r.status === "Confirmed" && r.checkIn >= todayISO));

  const overdueBannerRows = reservations.filter((r) => getStayAlert(r)?.isOverdue);
  const overdueTabRows = reservations.filter((r) => Boolean(getStayAlert(r)));

  const todayCheckIns = reservations.filter(
    (r) => r.status === "Confirmed" && r.checkIn === todayISO
  );
  const todayCheckOuts = reservations.filter(
    (r) => r.status === "Checked-In" && r.checkOut === todayISO
  );
  const todayCount = todayCheckIns.length + todayCheckOuts.length;

  const upcomingCheckIns = reservations
    .filter(isUpcomingCheckIn)
    .sort((a, b) => String(a.checkIn || "").localeCompare(String(b.checkIn || "")));
  const upcomingCheckOuts = reservations
    .filter(isUpcomingCheckOut)
    .sort((a, b) => String(a.checkOut || "").localeCompare(String(b.checkOut || "")));
  const upcomingAll = reservations
    .filter((r) => isUpcomingCheckIn(r) || isUpcomingCheckOut(r))
    .sort((a, b) => {
      const aDate = isUpcomingCheckIn(a) ? a.checkIn : a.checkOut;
      const bDate = isUpcomingCheckIn(b) ? b.checkIn : b.checkOut;
      return String(aDate || "").localeCompare(String(bDate || ""));
    });

  const statusCounts = reservations.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  const activeStatusObj = STATUS_OPTIONS.find((s) => s.key === resFilter) || null;

  const primaryTabs = [
    { key: "All", label: "All", count: reservations.length },
    { key: "Today", label: "Today", count: todayCount },
    { key: "Upcoming", label: "Upcoming", count: upcomingAll.length },
    {
      key: "Overdue",
      label: "Overdue",
      count: overdueTabRows.length,
      isAlert: overdueTabRows.length > 0,
    },
  ];

  const baseRows =
    resFilter === "Upcoming"
      ? upcomingSubFilter === "Check-In"
        ? upcomingCheckIns
        : upcomingSubFilter === "Check-Out"
        ? upcomingCheckOuts
        : upcomingAll
      : reservations.filter((r) => {
          if (resFilter === "Today") {
            const isCheckInToday = r.status === "Confirmed" && r.checkIn === todayISO;
            const isCheckOutToday = r.status === "Checked-In" && r.checkOut === todayISO;
            if (todaySubFilter === "Check-In") return isCheckInToday;
            if (todaySubFilter === "Check-Out") return isCheckOutToday;
            return isCheckInToday || isCheckOutToday;
          }
          if (resFilter === "Overdue") return Boolean(getStayAlert(r));
          return resFilter === "All" || r.status === resFilter;
        });

  const filteredRows = baseRows.filter((r) =>
    matchesSearch(r.id + r.guest + r.room)
  );

  const alertPillClass = (severity) => {
    if (severity === "rose") {
      return isDark
        ? "bg-rose-500/15 text-rose-300 border-rose-400/35"
        : "bg-rose-50 text-rose-700 border-rose-200";
    }
    if (severity === "amber") {
      return isDark
        ? "bg-amber-500/15 text-amber-300 border-amber-400/35"
        : "bg-amber-50 text-amber-800 border-amber-200";
    }
    return isDark
      ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
      : "bg-sky-50 text-sky-700 border-sky-200";
  };

  const emptyMessage =
    resFilter === "Today"
      ? todaySubFilter === "Check-In"
        ? `No check-ins scheduled for ${todayISO}.`
        : todaySubFilter === "Check-Out"
        ? `No check-outs scheduled for ${todayISO}.`
        : `No check-ins or check-outs scheduled for ${todayISO}.`
      : resFilter === "Upcoming"
      ? upcomingSubFilter === "Check-In"
        ? `No upcoming check-ins scheduled after ${todayISO}.`
        : upcomingSubFilter === "Check-Out"
        ? `No upcoming check-outs scheduled after ${todayISO}.`
        : `No upcoming check-ins or check-outs after ${todayISO}.`
      : "No reservations match this filter.";

  return (
    <section className="space-y-5">
      {/* Overdue Alert Banner */}
      {overdueBannerRows.length > 0 && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-sm ${
            isDark
              ? "bg-rose-500/10 border-rose-400/30 text-rose-200"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>
                {overdueBannerRows.length} booking{overdueBannerRows.length > 1 ? "s" : ""}
              </strong>{" "}
              past scheduled check-in or check-out date.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setResFilter("Overdue");
              setStatusMenuOpen(false);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              isDark
                ? "bg-rose-500/20 border-rose-400/40 text-rose-100 hover:bg-rose-500/30"
                : "bg-white border-rose-300 text-rose-700 hover:bg-rose-100"
            }`}
          >
            Review now
          </button>
        </div>
      )}

      {/* Filter Toolbar: Segmented Views (left) + Elevated Status Dropdown (right) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Reservation views"
          className={`inline-flex flex-wrap items-center gap-1 min-h-11 p-1 rounded-2xl border transition-colors ${
            isDark
              ? "bg-[#111c21] border-white/10"
              : "bg-[#EFEBE2] border-[#DFD8C9]"
          }`}
        >
          {primaryTabs.map((tab) => {
            const active = resFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setResFilter(tab.key);
                  setStatusMenuOpen(false);
                }}
                className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-xl text-sm transition-all whitespace-nowrap cursor-pointer ${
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
                    tab.isAlert
                      ? active
                        ? "bg-rose-500 text-white"
                        : isDark
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-rose-100 text-rose-700"
                      : active
                      ? isDark
                        ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                        : "bg-[#F3EFE6] text-[#102A34]"
                      : isDark
                      ? "bg-white/5 text-slate-400"
                      : "bg-[#E4DEC9]/70 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Status Dropdown (matches elevated card surface, inline X only when active) */}
        <div className="relative" ref={statusMenuRef}>
          <div
            className={`inline-flex items-center h-11 rounded-2xl border transition-all overflow-hidden ${
              activeStatusObj
                ? isDark
                  ? "bg-[#1C2C33] border-[#C89B4B]/50 text-slate-100 shadow-sm ring-2 ring-[#C89B4B]/10"
                  : "bg-white border-[#C89B4B]/55 text-[#102A34] shadow-sm ring-2 ring-[#C89B4B]/10"
                : isDark
                ? "bg-[#111c21] border-white/10 text-slate-300 hover:text-white hover:border-white/20"
                : "bg-white border-[#DCD5C9] text-slate-600 hover:text-[#102A34] hover:border-[#C89B4B]/45 shadow-sm"
            }`}
          >
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={statusMenuOpen}
              onClick={() => setStatusMenuOpen((open) => !open)}
              className={`inline-flex items-center gap-2.5 h-full px-4 text-sm whitespace-nowrap cursor-pointer transition-colors ${
                activeStatusObj ? "font-semibold" : "font-medium"
              } ${
                isDark ? "hover:bg-white/5" : "hover:bg-[#FAF8F4]"
              }`}
            >
              {activeStatusObj ? (
                <span className={`w-2 h-2 rounded-full shrink-0 ${activeStatusObj.dot}`} />
              ) : (
                <SlidersHorizontal className={`w-3.5 h-3.5 shrink-0 ${t.muted}`} />
              )}
              <span>{activeStatusObj ? activeStatusObj.label : "Status"}</span>
              {activeStatusObj && (
                <span
                  className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                    isDark
                      ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                      : "bg-[#F3EFE6] text-[#102A34]"
                  }`}
                >
                  {statusCounts[activeStatusObj.key] || 0}
                </span>
              )}
              <ChevronDown
                className={`w-4 h-4 shrink-0 opacity-60 transition-transform ${
                  statusMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {activeStatusObj && (
              <>
                <span
                  aria-hidden="true"
                  className={`w-px h-5 shrink-0 ${
                    isDark ? "bg-white/10" : "bg-[#E5DFD3]"
                  }`}
                />
                <button
                  type="button"
                  aria-label="Clear status filter"
                  title="Reset to all statuses"
                  onClick={() => {
                    setResFilter("All");
                    setStatusMenuOpen(false);
                  }}
                  className={`inline-flex items-center justify-center w-9 h-full transition-colors cursor-pointer ${
                    isDark
                      ? "text-slate-400 hover:text-rose-300 hover:bg-rose-500/15"
                      : "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>

          {statusMenuOpen && (
            <div
              role="menu"
              className={`absolute right-0 mt-2 w-56 rounded-2xl border p-1.5 z-30 ${t.popover}`}
            >
              <p
                className={`px-3 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] ${t.muted}`}
              >
                Filter by status
              </p>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setResFilter("All");
                  setStatusMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                  !activeStatusObj
                    ? isDark
                      ? "bg-white/5 text-white font-semibold"
                      : "bg-[#F3EFE6] text-[#102A34] font-semibold"
                    : `${t.bodyText} ${t.popoverItemHover}`
                }`}
              >
                <span>All statuses</span>
                <span className={`font-mono-code text-xs tabular-nums ${t.muted}`}>
                  {reservations.length}
                </span>
              </button>

              <div className={`my-1 border-t ${t.border}`} />

              {STATUS_OPTIONS.map((opt) => {
                const selected = resFilter === opt.key;
                const count = statusCounts[opt.key] || 0;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setResFilter(selected ? "All" : opt.key);
                      setStatusMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                      selected
                        ? isDark
                          ? "bg-[#C89B4B]/15 text-[#E5C17B] font-semibold"
                          : "bg-[#F3EFE6] text-[#102A34] font-semibold"
                        : `${t.bodyText} ${t.popoverItemHover}`
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${opt.dot}`} />
                      {opt.label}
                    </span>
                    <span
                      className={`font-mono-code text-xs tabular-nums ${
                        selected ? "" : t.muted
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Today Check-In / Check-Out Sub-Bar */}
      {resFilter === "Today" && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-sm ${
            isDark
              ? "bg-sky-500/10 border-sky-400/25 text-sky-100"
              : "bg-sky-50 border-sky-200 text-sky-900"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>
              Scheduled for <strong className="font-mono-code">{todayISO}</strong>:{" "}
              <strong>{todayCheckIns.length}</strong> check-in
              {todayCheckIns.length === 1 ? "" : "s"} ·{" "}
              <strong>{todayCheckOuts.length}</strong> check-out
              {todayCheckOuts.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5">
            {[
              { key: "All", label: `All (${todayCount})` },
              { key: "Check-In", label: `Check-In (${todayCheckIns.length})` },
              { key: "Check-Out", label: `Check-Out (${todayCheckOuts.length})` },
            ].map((item) => {
              const active = todaySubFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTodaySubFilter(item.key)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-sky-500/25 border-sky-400/50 text-white"
                        : "bg-sky-600 border-sky-600 text-white"
                      : isDark
                      ? "bg-transparent border-sky-400/30 text-sky-200 hover:bg-sky-500/15"
                      : "bg-white border-sky-300 text-sky-800 hover:bg-sky-100"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming Check-In / Check-Out Sub-Bar */}
      {resFilter === "Upcoming" && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-sm ${
            isDark
              ? "bg-[#C89B4B]/10 border-[#C89B4B]/30 text-[#F3DFB4]"
              : "bg-[#C89B4B]/10 border-[#C89B4B]/40 text-[#6F4E12]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <CalendarClock className="w-4 h-4 shrink-0" />
            <span>
              Scheduled after <strong className="font-mono-code">{todayISO}</strong>:{" "}
              <strong>{upcomingCheckIns.length}</strong> check-in
              {upcomingCheckIns.length === 1 ? "" : "s"} ·{" "}
              <strong>{upcomingCheckOuts.length}</strong> check-out
              {upcomingCheckOuts.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5">
            {[
              { key: "All", label: `All (${upcomingAll.length})` },
              { key: "Check-In", label: `Check-In (${upcomingCheckIns.length})` },
              { key: "Check-Out", label: `Check-Out (${upcomingCheckOuts.length})` },
            ].map((item) => {
              const active = upcomingSubFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setUpcomingSubFilter(item.key)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-[#C89B4B]/25 border-[#C89B4B]/60 text-[#F8E7C2]"
                        : "bg-[#C89B4B] border-[#C89B4B] text-[#091217]"
                      : isDark
                      ? "bg-transparent border-[#C89B4B]/35 text-[#F3DFB4] hover:bg-[#C89B4B]/15"
                      : "bg-white border-[#C89B4B]/45 text-[#6F4E12] hover:bg-[#C89B4B]/15"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className={`border rounded-2xl p-5 sm:p-6 transition-colors ${t.card}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className={`border-b text-sm ${t.border} ${t.muted}`}>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Booking</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Guest</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Room</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Check in</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Check out</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Total</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Payment</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Status</th>
                <th className="pb-3 font-semibold text-right whitespace-nowrap" />
              </tr>
            </thead>
            <tbody className={`divide-y ${t.divider}`}>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className={`py-8 text-center text-sm ${t.muted}`}>
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const tier = getGuestTier(reservations, row);
                  const alert = getStayAlert(row);
                  const isNoShow = row.status === "No-Show";

                  return (
                    <tr key={row.id} className={t.rowHover}>
                      <td
                        className={`py-3.5 pr-3 font-mono-code text-xs whitespace-nowrap ${t.accentText}`}
                      >
                        {row.id}
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Tooltip label="Open in Guest History" position="top" align="left">
                            <button
                              type="button"
                              onClick={() =>
                                onOpenGuestHistory && onOpenGuestHistory(getGuestKey(row))
                              }
                              className={`font-semibold hover:underline cursor-pointer text-left ${t.heading}`}
                            >
                              {row.guest}
                            </button>
                          </Tooltip>

                          {tier.label === "VIP" && (
                            <Tooltip
                              label={`${tier.timesStayed} stays · $${tier.totalSpent.toLocaleString()} spent · VIP discount`}
                              position="top"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenGuestHistory && onOpenGuestHistory(getGuestKey(row))
                                }
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                                  isDark
                                    ? "bg-[#C89B4B]/20 text-[#E5C17B] border-[#C89B4B]/45"
                                    : "bg-[#C89B4B]/15 text-[#9A6F26] border-[#C89B4B]/45"
                                }`}
                              >
                                <Award className="w-3 h-3" />
                                VIP
                              </button>
                            </Tooltip>
                          )}

                          {tier.label === "Old Guest" && (
                            <Tooltip
                              label={`Old guest · ${tier.timesStayed} stay${tier.timesStayed > 1 ? "s" : ""} · $${tier.totalSpent.toLocaleString()} spent`}
                              position="top"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenGuestHistory && onOpenGuestHistory(getGuestKey(row))
                                }
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                                  isDark
                                    ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
                                    : "bg-sky-50 text-sky-700 border-sky-200"
                                }`}
                              >
                                <UserCheck className="w-3 h-3" />
                                Old Guest · {tier.timesStayed}x
                              </button>
                            </Tooltip>
                          )}
                        </div>
                      </td>
                      <td
                        className={`py-3.5 pr-3 font-mono-code text-xs whitespace-nowrap ${t.subText}`}
                      >
                        {row.room}
                      </td>
                      <td className={`py-3.5 pr-3 text-xs whitespace-nowrap ${t.subText}`}>
                        {row.checkIn}
                      </td>
                      <td className={`py-3.5 pr-3 text-xs whitespace-nowrap ${t.subText}`}>
                        {row.checkOut}
                      </td>
                      <td
                        className={`py-3.5 pr-3 font-mono-code whitespace-nowrap ${t.bodyText}`}
                      >
                        ${row.total}
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <PortalBadge status={row.payment} isDark={isDark} />
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          {isNoShow ? (
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                isDark
                                  ? "bg-slate-500/20 text-slate-300 border-slate-400/30"
                                  : "bg-slate-100 text-slate-700 border-slate-300"
                              }`}
                            >
                              ● No-Show
                            </span>
                          ) : (
                            <PortalBadge status={row.status} isDark={isDark} />
                          )}

                          {alert && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${alertPillClass(
                                alert.severity
                              )}`}
                            >
                              {alert.isOverdue && <AlertTriangle className="w-3 h-3" />}
                              {alert.label}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {alert && (alert.isOverdue || alert.severity === "amber") && (
                            <button
                              type="button"
                              onClick={() => onResolveBooking && onResolveBooking(row)}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                                alert.isOverdue
                                  ? "bg-rose-500 hover:bg-rose-400 text-white"
                                  : t.primaryBtn
                              }`}
                            >
                              Resolve
                            </button>
                          )}
                          <Tooltip label="View booking details" position="top" align="right">
                            <button
                              type="button"
                              onClick={() => onSelectBooking(row.id)}
                              className={`border text-xs font-medium px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${t.outlineBtn}`}
                            >
                              View
                            </button>
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}