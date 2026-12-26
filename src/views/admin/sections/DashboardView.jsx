"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BedDouble,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { PortalBadge } from "../FrontDeskUI";
import { pad2 } from "../frontDeskData";
import { Tooltip } from "../../../components/common/UIPrimitives";

function ClickableKpiCard({ label, value, badge = null, onClick, isDark, t }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group w-full text-left border rounded-2xl p-5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B4B]/60 ${
        t.card
      } ${
        isDark
          ? "hover:border-[#C89B4B]/60 hover:bg-white/[0.04]"
          : "hover:border-[#C89B4B] hover:shadow-sm"
      }`}
    >
      <span className="flex items-center justify-between gap-2 mb-3">
        <span className={`text-sm font-medium ${t.muted}`}>{label}</span>
        <ArrowRight
          className={`w-4 h-4 shrink-0 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 ${t.accentText}`}
        />
      </span>
      <span className="flex items-baseline justify-between gap-2">
        <span
          className={`font-luxury font-semibold text-4xl sm:text-5xl leading-none tracking-tight tabular-nums ${t.accentText}`}
        >
          {value}
        </span>
        {badge}
      </span>
    </button>
  );
}

function ClickableStatusPill({
  label,
  value,
  onClick,
  active = false,
  trailing = null,
  isDark,
  t,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={trailing ? active : undefined}
      className={`w-full text-left border rounded-xl px-5 py-3.5 flex items-center justify-between gap-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B4B]/60 ${
        t.card
      } ${
        active
          ? "border-[#C89B4B] ring-1 ring-[#C89B4B]/40"
          : isDark
          ? "hover:border-[#C89B4B]/50 hover:bg-white/[0.04]"
          : "hover:border-[#C89B4B]/70 hover:shadow-sm"
      }`}
    >
      <span className={`text-sm ${t.muted}`}>{label}</span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className={`font-mono-code text-sm font-semibold tabular-nums ${t.heading}`}
        >
          {value}
        </span>
        {trailing}
      </span>
    </button>
  );
}

export default function DashboardView({
  arrivalsToday = [],
  departuresToday = [],
  inHouseGuestsCount = 0,
  openRequests = [],
  roomCounts = { available: 0, occupied: 0, dirty: 0, outOfOrder: 0 },
  housekeeping = [],
  matchesSearch = () => true,
  goToBilling,
  requestCheckIn,
  handleCheckOut,
  setActiveNav,
  setAdFilter,
  isDark,
  t,
}) {
  const [showAvailableRooms, setShowAvailableRooms] = useState(false);

  const goToArrivalsTab = (tab) => {
    setAdFilter?.(tab);
    setActiveNav?.("Arrivals & Departures");
  };

  const unpaidArrivals = arrivalsToday.filter((r) => r.payment !== "Paid");
  const totalArrivalBalanceDue = unpaidArrivals.reduce(
    (sum, r) => sum + Math.max(0, Number(r.total || 0) - Number(r.paid || 0)),
    0
  );

  const unpaidDepartures = departuresToday.filter((r) => r.payment !== "Paid");
  const totalDepartureBalanceDue = unpaidDepartures.reduce(
    (sum, r) => sum + Math.max(0, Number(r.total || 0) - Number(r.paid || 0)),
    0
  );

  const urgentRequestCount = openRequests.filter(
    (r) => r.priority === "Urgent"
  ).length;

  // Rooms marked "Ready" in Housekeeping, tagged if held for an arrival today
  const availableRooms = housekeeping.filter((h) => h.status === "Ready");
  const heldForArrivalsCount = availableRooms.filter((h) =>
    arrivalsToday.some((r) => r.room === h.room)
  ).length;
  const freeNowCount = availableRooms.length - heldForArrivalsCount;

  const visibleAvailableRooms = availableRooms.filter((h) => {
    const arrivalMatch = arrivalsToday.find((r) => r.room === h.room);
    return matchesSearch(
      `${h.room} ${h.roomName || ""} ${h.detail || ""} ${arrivalMatch?.guest || ""}`
    );
  });

  const filteredArrivals = arrivalsToday.filter((r) =>
    matchesSearch(`${r.guest} ${r.room}`)
  );
  const filteredDepartures = departuresToday.filter((r) =>
    matchesSearch(`${r.guest} ${r.room}`)
  );

  const getRoomStatus = (roomCode) => {
    const found = housekeeping.find((h) => h.room === roomCode);
    if (!found) return null;
    if (found.status === "Ready") {
      return {
        label: "Ready",
        className: isDark
          ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
          : "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    }
    if (found.status === "In cleaning") {
      return {
        label: "Cleaning",
        className: isDark
          ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
          : "bg-sky-50 text-sky-700 border-sky-200",
      };
    }
    if (found.status === "Out of order") {
      return {
        label: "Out of order",
        className: isDark
          ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
          : "bg-rose-50 text-rose-700 border-rose-200",
      };
    }
    return {
      label: "Dirty",
      className: isDark
        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
        : "bg-amber-50 text-amber-800 border-amber-200",
    };
  };

  const urgentBadge =
    urgentRequestCount > 0 ? (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
          isDark
            ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
            : "bg-rose-50 text-rose-700 border-rose-200"
        }`}
      >
        {urgentRequestCount} urgent
      </span>
    ) : null;

  const countPillClass = `font-mono-code text-xs font-semibold px-2 py-0.5 rounded-full border ${
    isDark
      ? "bg-white/5 border-white/15 text-slate-300"
      : "bg-[#F3EFE6] border-[#DCD5C9] text-slate-700"
  }`;

  const unpaidPillClass = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${
    isDark
      ? "bg-amber-500/15 border-amber-400/35 text-amber-200"
      : "bg-amber-50 border-amber-300 text-amber-800"
  }`;

  return (
    <div className="space-y-5">
      {/* TOP KPI CARDS + ROOM STATUS PILLS */}
      <div className="space-y-4">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ClickableKpiCard
            label="Arrivals today"
            value={pad2(arrivalsToday.length)}
            onClick={() => goToArrivalsTab("Arrivals")}
            isDark={isDark}
            t={t}
          />
          <ClickableKpiCard
            label="Departures today"
            value={pad2(departuresToday.length)}
            onClick={() => goToArrivalsTab("Departures")}
            isDark={isDark}
            t={t}
          />
          <ClickableKpiCard
            label="In-house guests"
            value={pad2(inHouseGuestsCount)}
            onClick={() => goToArrivalsTab("In-house")}
            isDark={isDark}
            t={t}
          />
          <ClickableKpiCard
            label="Guest requests"
            value={pad2(openRequests.length)}
            badge={urgentBadge}
            onClick={() => setActiveNav?.("Guest Services")}
            isDark={isDark}
            t={t}
          />
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <ClickableStatusPill
            label="Available"
            value={pad2(roomCounts.available)}
            active={showAvailableRooms}
            onClick={() => setShowAvailableRooms((v) => !v)}
            trailing={
              showAvailableRooms ? (
                <ChevronUp className={`w-4 h-4 ${t.accentText}`} />
              ) : (
                <ChevronDown className={`w-4 h-4 ${t.muted}`} />
              )
            }
            isDark={isDark}
            t={t}
          />
          <ClickableStatusPill
            label="Occupied"
            value={pad2(roomCounts.occupied)}
            onClick={() => goToArrivalsTab("In-house")}
            isDark={isDark}
            t={t}
          />
          <ClickableStatusPill
            label="Dirty"
            value={pad2(roomCounts.dirty)}
            onClick={() => setActiveNav?.("Housekeeping")}
            isDark={isDark}
            t={t}
          />
          <ClickableStatusPill
            label="Out of order"
            value={pad2(roomCounts.outOfOrder)}
            onClick={() => setActiveNav?.("Housekeeping")}
            isDark={isDark}
            t={t}
          />
        </section>
      </div>

      {/* EXPANDABLE AVAILABLE ROOMS FOR TODAY */}
      {showAvailableRooms && (
        <section className={`border rounded-2xl p-6 transition-colors ${t.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-3">
              <BedDouble className={`w-5 h-5 shrink-0 ${t.accentText}`} />
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                Available rooms today
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
                  isDark
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                }`}
              >
                {freeNowCount} free now
              </span>
              {heldForArrivalsCount > 0 && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
                    isDark
                      ? "bg-[#C89B4B]/15 text-[#F3DFB4] border-[#C89B4B]/35"
                      : "bg-[#C89B4B]/10 text-[#8A6116] border-[#C89B4B]/35"
                  }`}
                >
                  {heldForArrivalsCount} held for arrival
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveNav?.("Housekeeping")}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${t.outlineBtn}`}
              >
                Open Housekeeping
              </button>
              <button
                type="button"
                aria-label="Hide available rooms"
                onClick={() => setShowAvailableRooms(false)}
                className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer ${t.outlineBtn}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {visibleAvailableRooms.length === 0 ? (
            <p className={`text-sm py-4 ${t.muted}`}>
              {availableRooms.length === 0
                ? "No rooms are marked Ready for today."
                : "No available rooms match your search."}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {visibleAvailableRooms.map((room) => {
                const arrivalMatch = arrivalsToday.find(
                  (r) => r.room === room.room
                );
                return (
                  <div
                    key={room.room}
                    className={`rounded-xl border p-3.5 space-y-1.5 ${t.cardInset}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono-code font-semibold text-sm ${t.heading}`}
                      >
                        {room.room}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                          arrivalMatch
                            ? isDark
                              ? "bg-[#C89B4B]/15 text-[#F3DFB4] border-[#C89B4B]/35"
                              : "bg-[#C89B4B]/10 text-[#8A6116] border-[#C89B4B]/35"
                            : isDark
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {arrivalMatch ? "Arrival today" : "Free today"}
                      </span>
                    </div>
                    {room.roomName && (
                      <p className={`text-xs font-medium truncate ${t.bodyText}`}>
                        {room.roomName}
                      </p>
                    )}
                    <p className={`text-xs truncate ${t.muted}`}>
                      {arrivalMatch
                        ? `Held for ${arrivalMatch.guest}`
                        : room.detail || "Clean & ready for check-in"}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SIDE-BY-SIDE FULL LISTS: ALL ARRIVALS TODAY & ALL DEPARTURES TODAY */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* ARRIVALS TODAY */}
        <div className={`border rounded-2xl p-5 sm:p-6 transition-colors ${t.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                Arrivals today
              </h3>
              <span className={countPillClass}>{pad2(arrivalsToday.length)}</span>
            </div>

            <button
              type="button"
              onClick={() => goToArrivalsTab("Arrivals")}
              className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer whitespace-nowrap ${t.accentText}`}
            >
              Open list
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {unpaidArrivals.length > 0 && (
            <div className="mb-4">
              <span className={unpaidPillClass}>
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {unpaidArrivals.length} unpaid ·{" "}
                <span className="font-mono-code">${totalArrivalBalanceDue}</span> due
              </span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className={`border-b text-xs ${t.border} ${t.muted}`}>
                  <th className="pb-3 font-semibold">Guest &amp; Room</th>
                  <th className="pb-3 font-semibold">Payment</th>
                  <th className="pb-3 font-semibold text-right" />
                </tr>
              </thead>
              <tbody className={`divide-y ${t.divider}`}>
                {filteredArrivals.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className={`py-8 text-center text-sm ${t.muted}`}
                    >
                      {arrivalsToday.length === 0
                        ? "No arrivals scheduled for today."
                        : "No arrivals match your search."}
                    </td>
                  </tr>
                ) : (
                  filteredArrivals.map((row) => {
                    const roomStatus = getRoomStatus(row.room);
                    const isUnpaid = row.payment !== "Paid";

                    return (
                      <tr key={row.id} className={t.rowHover}>
                        <td className="py-3.5 pr-3">
                          <p className={`font-semibold leading-snug ${t.heading}`}>
                            {row.guest}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span
                              className={`font-mono-code text-xs ${t.subText}`}
                            >
                              {row.room}
                            </span>
                            {roomStatus && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${roomStatus.className}`}
                              >
                                {roomStatus.label}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 pr-3 whitespace-nowrap">
                          {isUnpaid ? (
                            <Tooltip
                              label="Click to collect payment"
                              position="top"
                            >
                              <button
                                type="button"
                                onClick={() => goToBilling(row)}
                                className="cursor-pointer hover:opacity-85 transition-opacity"
                              >
                                <PortalBadge
                                  status={row.payment}
                                  isDark={isDark}
                                />
                              </button>
                            </Tooltip>
                          ) : (
                            <PortalBadge status={row.payment} isDark={isDark} />
                          )}
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap">
                          {row.payment === "Pending" ? (
                            <Tooltip
                              label="Open check-in & payment prompt"
                              position="top"
                              align="right"
                            >
                              <button
                                type="button"
                                onClick={() => requestCheckIn(row)}
                                className={`text-xs font-semibold px-3.5 py-1.5 rounded-full cursor-pointer ${t.primaryBtn}`}
                              >
                                Pay &amp; Check in
                              </button>
                            </Tooltip>
                          ) : (
                            <button
                              type="button"
                              onClick={() => requestCheckIn(row)}
                              className={`text-xs font-semibold px-3.5 py-1.5 rounded-full cursor-pointer ${t.primaryBtn}`}
                            >
                              Check in
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* DEPARTURES TODAY */}
        <div className={`border rounded-2xl p-5 sm:p-6 transition-colors ${t.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                Departures today
              </h3>
              <span className={countPillClass}>{pad2(departuresToday.length)}</span>
            </div>

            <button
              type="button"
              onClick={() => goToArrivalsTab("Departures")}
              className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer whitespace-nowrap ${t.accentText}`}
            >
              Open list
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {unpaidDepartures.length > 0 && (
            <div className="mb-4">
              <span className={unpaidPillClass}>
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {unpaidDepartures.length} unpaid ·{" "}
                <span className="font-mono-code">${totalDepartureBalanceDue}</span> due
              </span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className={`border-b text-xs ${t.border} ${t.muted}`}>
                  <th className="pb-3 font-semibold">Guest &amp; Room</th>
                  <th className="pb-3 font-semibold">Payment</th>
                  <th className="pb-3 font-semibold text-right" />
                </tr>
              </thead>
              <tbody className={`divide-y ${t.divider}`}>
                {filteredDepartures.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className={`py-8 text-center text-sm ${t.muted}`}
                    >
                      {departuresToday.length === 0
                        ? "No departures scheduled for today."
                        : "No departures match your search."}
                    </td>
                  </tr>
                ) : (
                  filteredDepartures.map((row) => {
                    const isUnpaid = row.payment !== "Paid";

                    return (
                      <tr key={row.id} className={t.rowHover}>
                        <td className="py-3.5 pr-3">
                          <p className={`font-semibold leading-snug ${t.heading}`}>
                            {row.guest}
                          </p>
                          <p
                            className={`font-mono-code text-xs mt-1 ${t.subText}`}
                          >
                            {row.room}
                          </p>
                        </td>
                        <td className="py-3.5 pr-3 whitespace-nowrap">
                          {isUnpaid ? (
                            <Tooltip
                              label="Click to collect balance"
                              position="top"
                            >
                              <button
                                type="button"
                                onClick={() => goToBilling(row)}
                                className="cursor-pointer hover:opacity-85 transition-opacity"
                              >
                                <PortalBadge
                                  status={row.payment}
                                  isDark={isDark}
                                />
                              </button>
                            </Tooltip>
                          ) : (
                            <PortalBadge status={row.payment} isDark={isDark} />
                          )}
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleCheckOut(row.id)}
                            className={`border font-semibold text-xs px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${t.outlineBtn}`}
                          >
                            Check out
                          </button>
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
    </div>
  );
}