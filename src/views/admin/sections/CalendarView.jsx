"use client";

/**
 * @file sections/CalendarView.jsx
 * @description Interactive Room Availability tape chart (Day / Week / 14 Days / Month) with overlap detection, date-range availability filter, and hover tooltips.
 */


import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BedDouble,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Wrench,
  X,
} from "lucide-react";
import {
  CALENDAR_ROWS,
  addDaysISO,
  getStayAlert,
  getTodayISO,
} from "../frontDeskData";

const parseISO = (iso) => {
  if (!iso || typeof iso !== "string") return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 12, 0, 0);
};

const toISO = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const dayDiff = (startISO, endISO) => {
  const a = parseISO(startISO);
  const b = parseISO(endISO);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
};

const normalizeRoomKey = (val) =>
  String(val || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const getHousekeepingRoomCode = (h) =>
  String(h?.room || h?.roomCode || h?.roomNo || h?.number || h?.id || h?.name || "").trim();

const getHousekeepingRoomType = (h) =>
  String(h?.type || h?.category || h?.roomType || h?.floor || "").trim();

const getMonthDates = (baseISO, monthOffset = 0) => {
  const base = parseISO(baseISO) || new Date();
  const first = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1, 12, 0, 0);
  const totalDays = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return Array.from({ length: totalDays }, (_, i) => {
    const dt = new Date(first.getFullYear(), first.getMonth(), i + 1, 12, 0, 0);
    return {
      iso: toISO(dt),
      dayNum: i + 1,
      weekday: dt.toLocaleDateString("en-US", { weekday: "short" }),
      monthShort: dt.toLocaleDateString("en-US", { month: "short" }),
      isWeekend: dt.getDay() === 0 || dt.getDay() === 6,
    };
  });
};

const getRollingDates = (startISO, numDays = 14) =>
  Array.from({ length: numDays }, (_, i) => {
    const iso = addDaysISO(startISO, i);
    const dt = parseISO(iso);
    return {
      iso,
      dayNum: dt ? dt.getDate() : i + 1,
      weekday: dt ? dt.toLocaleDateString("en-US", { weekday: "short" }) : "",
      monthShort: dt ? dt.toLocaleDateString("en-US", { month: "short" }) : "",
      isWeekend: dt ? dt.getDay() === 0 || dt.getDay() === 6 : false,
    };
  });

const formatRangeLabel = (days, viewMode, fallbackLabel) => {
  if (!days.length) return fallbackLabel || "";
  const first = parseISO(days[0].iso);
  const last = parseISO(days[days.length - 1].iso);
  if (!first || !last) return fallbackLabel || "";

  if (viewMode === "1d") {
    return first.toLocaleDateString("en-US", {
      weekday: "short",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  if (viewMode === "month") {
    return first.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  const sameYear = first.getFullYear() === last.getFullYear();
  const sameMonth = sameYear && first.getMonth() === last.getMonth();

  if (sameMonth) {
    return `${first.toLocaleDateString("en-US", {
      month: "short",
    })} ${first.getDate()} – ${last.getDate()}, ${last.getFullYear()}`;
  }

  const startStr = first.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  const endStr = last.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${startStr} – ${endStr}`;
};

const ROOM_STATUS_DOT = {
  Ready: "bg-emerald-500",
  "Needs cleaning": "bg-amber-400",
  "In cleaning": "bg-sky-400",
  "Out of order": "bg-rose-500",
};

export default function CalendarView({
  reservations = [],
  housekeeping = [],
  calendarMonthLabel,
  calendarMonthOffset,
  setCalendarMonthOffset,
  matchesSearch,
  onSelectBooking,
  onQuickBook,
  isDark,
  t,
}) {
  const todayISO = getTodayISO();

  const [viewMode, setViewMode] = useState("14d"); // "1d" | "7d" | "14d" | "month"
  const [windowOffsetDays, setWindowOffsetDays] = useState(0);
  const [localMonthOffset, setLocalMonthOffset] = useState(0);
  const [showCheckedOut, setShowCheckedOut] = useState(true);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [roomTypeFilter, setRoomTypeFilter] = useState("All types");
  const [rangeStart, setRangeStart] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");
  const [hoverInfo, setHoverInfo] = useState(null);

  const activeMonthOffset =
    typeof calendarMonthOffset === "number" ? calendarMonthOffset : localMonthOffset;

  const days = useMemo(() => {
    if (viewMode === "month") {
      return getMonthDates(todayISO, activeMonthOffset);
    }
    if (viewMode === "1d") {
      return getRollingDates(addDaysISO(todayISO, windowOffsetDays), 1);
    }
    if (viewMode === "7d") {
      return getRollingDates(addDaysISO(todayISO, windowOffsetDays), 7);
    }
    const startISO = addDaysISO(todayISO, -2 + windowOffsetDays);
    return getRollingDates(startISO, 14);
  }, [viewMode, todayISO, activeMonthOffset, windowOffsetDays]);

  const firstISO = days[0]?.iso || todayISO;
  const lastISO = days[days.length - 1]?.iso || todayISO;
  const rangeEndExclusive = addDaysISO(lastISO, 1);
  const rangeLabel = formatRangeLabel(days, viewMode, calendarMonthLabel);
  const isAtToday = viewMode === "month" ? activeMonthOffset === 0 : windowOffsetDays === 0;

  const hasDateFilter = Boolean(rangeStart && rangeEnd && rangeEnd > rangeStart);

  const stepRange = (dir) => {
    setHoverInfo(null);
    if (viewMode === "month") {
      setLocalMonthOffset((m) => m + dir);
      if (typeof setCalendarMonthOffset === "function") {
        setCalendarMonthOffset((m) => m + dir);
      }
    } else if (viewMode === "1d") {
      setWindowOffsetDays((d) => d + dir);
    } else {
      setWindowOffsetDays((d) => d + dir * 7);
    }
  };

  const jumpToToday = () => {
    setHoverInfo(null);
    if (viewMode === "month") {
      setLocalMonthOffset(0);
      if (typeof setCalendarMonthOffset === "function") {
        setCalendarMonthOffset(0);
      }
    } else {
      setWindowOffsetDays(0);
    }
  };

  const applyDateRange = (start, end) => {
    setRangeStart(start);
    setRangeEnd(end);
    if (!start) return;

    const targetDiff = dayDiff(todayISO, start);
    if (viewMode === "month") {
      const base = parseISO(todayISO);
      const target = parseISO(start);
      if (base && target) {
        const months =
          (target.getFullYear() - base.getFullYear()) * 12 +
          (target.getMonth() - base.getMonth());
        setLocalMonthOffset(months);
        if (typeof setCalendarMonthOffset === "function") {
          setCalendarMonthOffset(months);
        }
      }
    } else if (viewMode === "1d" || viewMode === "7d") {
      setWindowOffsetDays(targetDiff);
    } else {
      setWindowOffsetDays(targetDiff + 2);
    }
  };

  const clearDateFilter = () => {
    setRangeStart("");
    setRangeEnd("");
  };

  // Build unified room list from housekeeping + any room appearing in reservations
  const rooms = useMemo(() => {
    const map = new Map();

    if (Array.isArray(housekeeping) && housekeeping.length > 0) {
      housekeeping.forEach((h) => {
        const code = getHousekeepingRoomCode(h);
        if (!code) return;
        const key = normalizeRoomKey(code);
        if (!map.has(key)) {
          map.set(key, {
            key,
            room: code,
            type: getHousekeepingRoomType(h) || "Room",
            status: h?.status || "Ready",
          });
        }
      });
    } else {
      CALENDAR_ROWS.forEach((row) => {
        const key = normalizeRoomKey(row.room);
        if (!map.has(key)) {
          map.set(key, {
            key,
            room: row.room,
            type: "Room",
            status: "Ready",
          });
        }
      });
    }

    reservations.forEach((r) => {
      if (!r?.room) return;
      const key = normalizeRoomKey(r.room);
      if (!map.has(key)) {
        map.set(key, {
          key,
          room: String(r.room).trim(),
          type: "Room",
          status: "Ready",
        });
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      a.room.localeCompare(b.room, undefined, { numeric: true, sensitivity: "base" })
    );
  }, [housekeeping, reservations]);

  // Unique room types for Room Type filter dropdown
  const roomTypeOptions = useMemo(() => {
    const set = new Set(rooms.map((r) => r.type).filter(Boolean));
    return ["All types", ...Array.from(set)];
  }, [rooms]);

  // Pre-compute tonight's occupancy KPIs across all rooms
  const todayStats = useMemo(() => {
    const activeReservations = reservations.filter(
      (r) => r.status === "Confirmed" || r.status === "Checked-In"
    );

    const occupiedKeys = new Set();
    const reservedKeys = new Set();

    activeReservations.forEach((r) => {
      if (!r.room || !r.checkIn) return;
      const effOut = r.checkOut && r.checkOut > r.checkIn ? r.checkOut : addDaysISO(r.checkIn, 1);
      if (r.checkIn <= todayISO && effOut > todayISO) {
        const key = normalizeRoomKey(r.room);
        if (r.status === "Checked-In") occupiedKeys.add(key);
        else reservedKeys.add(key);
      }
    });

    let outOfOrder = 0;
    let inHouse = 0;
    let reserved = 0;
    let available = 0;
    const freeKeys = new Set();

    rooms.forEach((room) => {
      if (room.status === "Out of order") {
        outOfOrder += 1;
      } else if (occupiedKeys.has(room.key)) {
        inHouse += 1;
      } else if (reservedKeys.has(room.key)) {
        reserved += 1;
      } else {
        available += 1;
        freeKeys.add(room.key);
      }
    });

    const sellable = Math.max(0, rooms.length - outOfOrder);
    const occupancyPct =
      sellable > 0 ? Math.round(((inHouse + reserved) / sellable) * 100) : 0;

    return { outOfOrder, inHouse, reserved, available, occupancyPct, freeKeys };
  }, [rooms, reservations, todayISO]);

  // Check whether a room is free during the selected date filter
  const getRoomAvailabilityForRange = (room) => {
    if (room.status === "Out of order") return "Blocked";
    if (!hasDateFilter) return todayStats.freeKeys.has(room.key) ? "Available" : "Occupied";

    const conflict = reservations.find((r) => {
      if (!["Confirmed", "Checked-In"].includes(r.status)) return false;
      if (normalizeRoomKey(r.room) !== room.key) return false;
      const effOut = r.checkOut && r.checkOut > r.checkIn ? r.checkOut : addDaysISO(r.checkIn, 1);
      return r.checkIn < rangeEnd && effOut > rangeStart;
    });

    if (!conflict) return "Available";
    return conflict.status === "Checked-In" ? "Occupied" : "Reserved";
  };

  // Group and pack visible reservation bars into non-overlapping lanes per room
  const roomRows = useMemo(() => {
    const allowedStatuses = new Set(["Confirmed", "Checked-In"]);
    if (showCheckedOut) allowedStatuses.add("Checked-Out");

    const byRoom = new Map();
    reservations.forEach((r) => {
      if (!allowedStatuses.has(r.status) || !r.room || !r.checkIn) return;
      const effOut = r.checkOut && r.checkOut > r.checkIn ? r.checkOut : addDaysISO(r.checkIn, 1);
      if (!(r.checkIn < rangeEndExclusive && effOut > firstISO)) return;

      const rawStart = dayDiff(firstISO, r.checkIn);
      const rawEndExcl = dayDiff(firstISO, effOut);
      const visStart = Math.max(0, rawStart);
      const visEndExcl = Math.min(days.length, rawEndExcl);
      const span = Math.max(1, visEndExcl - visStart);
      const nights = Math.max(1, dayDiff(r.checkIn, effOut));

      const bar = {
        booking: r,
        status: r.status,
        visStart,
        visEndExcl,
        span,
        nights,
        startsBefore: rawStart < 0,
        endsAfter: rawEndExcl > days.length,
        alert: getStayAlert(r, todayISO),
        hasConflict: false,
        lane: 0,
      };

      const key = normalizeRoomKey(r.room);
      if (!byRoom.has(key)) byRoom.set(key, []);
      byRoom.get(key).push(bar);
    });

    return rooms
      .map((room) => {
        const bars = (byRoom.get(room.key) || []).sort(
          (a, b) => a.visStart - b.visStart || b.span - a.span
        );

        bars.forEach((bar, i) => {
          if (bar.status === "Checked-Out") return;
          bar.hasConflict = bars.some(
            (other, j) =>
              i !== j &&
              other.status !== "Checked-Out" &&
              other.visStart < bar.visEndExcl &&
              bar.visStart < other.visEndExcl
          );
        });

        const laneEnds = [];
        bars.forEach((bar) => {
          let laneIdx = laneEnds.findIndex((lastEnd) => bar.visStart >= lastEnd);
          if (laneIdx === -1) {
            laneIdx = laneEnds.length;
            laneEnds.push(bar.visEndExcl);
          } else {
            laneEnds[laneIdx] = bar.visEndExcl;
          }
          bar.lane = laneIdx;
        });

        const rangeAvailability = getRoomAvailabilityForRange(room);

        return {
          ...room,
          bars,
          laneCount: Math.max(1, laneEnds.length),
          rangeAvailability,
        };
      })
      .filter((row) => {
        if (roomTypeFilter !== "All types" && row.type !== roomTypeFilter) return false;
        if (availableOnly && row.rangeAvailability !== "Available") return false;
        if (typeof matchesSearch !== "function") return true;
        const guestText = row.bars.map((b) => `${b.booking.id} ${b.booking.guest}`).join(" ");
        return matchesSearch(`${row.room} ${row.type} ${guestText}`);
      });
  }, [
    rooms,
    reservations,
    showCheckedOut,
    availableOnly,
    roomTypeFilter,
    hasDateFilter,
    rangeStart,
    rangeEnd,
    matchesSearch,
    firstISO,
    rangeEndExclusive,
    days.length,
    todayISO,
    todayStats.freeKeys,
  ]);

  const stickyBg = isDark ? "bg-[#0F1B21]" : "bg-white";
  const colMinPx = viewMode === "month" ? 44 : viewMode === "1d" ? 260 : viewMode === "7d" ? 96 : 62;
  const gridTemplateColumns = `168px repeat(${days.length}, minmax(${colMinPx}px, 1fr))`;
  const innerMinWidth = 168 + days.length * colMinPx;

  const oooStripeStyle = isDark
    ? {
        backgroundImage:
          "repeating-linear-gradient(-45deg, rgba(148,163,184,0.09), rgba(148,163,184,0.09) 6px, rgba(15,23,42,0.12) 6px, rgba(15,23,42,0.12) 12px)",
      }
    : {
        backgroundImage:
          "repeating-linear-gradient(-45deg, rgba(100,116,139,0.08), rgba(100,116,139,0.08) 6px, rgba(255,255,255,0.45) 6px, rgba(255,255,255,0.45) 12px)",
      };

  const getBarClasses = (bar) => {
    if (bar.hasConflict) {
      return isDark
        ? "bg-rose-500/25 text-rose-100 border-rose-400 ring-1 ring-rose-400/60"
        : "bg-rose-100 text-rose-900 border-rose-400 ring-1 ring-rose-300";
    }
    if (bar.status === "Confirmed") {
      return isDark
        ? "bg-[#564830] text-amber-100 border-[#C89B4B]/50 hover:bg-[#665539]"
        : "bg-amber-100 text-amber-950 border-amber-300 hover:bg-amber-200/80";
    }
    if (bar.status === "Checked-In") {
      return isDark
        ? "bg-[#1A4D61] text-sky-100 border-sky-400/45 hover:bg-[#226079]"
        : "bg-sky-100 text-sky-950 border-sky-300 hover:bg-sky-200/80";
    }
    return isDark
      ? "bg-emerald-500/15 text-emerald-200/80 border-emerald-400/30 hover:bg-emerald-500/25"
      : "bg-emerald-50 text-emerald-900/80 border-emerald-200 hover:bg-emerald-100";
  };

  const handleBarEnter = (e, bar) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const estWidth = 248;
    const left = Math.min(
      Math.max(12, rect.left + rect.width / 2 - estWidth / 2),
      window.innerWidth - estWidth - 12
    );
    const placeAbove = rect.top > 140;
    const top = placeAbove ? rect.top - 8 : rect.bottom + 8;
    setHoverInfo({ bar, left, top, placeAbove });
  };

  return (
    <section className="space-y-4">
      {/* Compact Tonight KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Available tonight", value: todayStats.available, dot: "bg-emerald-500" },
          { label: "In-house tonight", value: todayStats.inHouse, dot: "bg-sky-400" },
          { label: "Reserved tonight", value: todayStats.reserved, dot: "bg-amber-400" },
          { label: "Out of order", value: todayStats.outOfOrder, dot: "bg-rose-500" },
          { label: "Occupancy", value: `${todayStats.occupancyPct}%`, dot: "bg-[#C89B4B]" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`border rounded-2xl px-4 py-3 flex items-center justify-between gap-2 transition-colors ${t.card}`}
          >
            <div className="min-w-0">
              <p className={`text-[11px] font-medium truncate ${t.muted}`}>{kpi.label}</p>
              <p className={`font-mono-code text-lg font-semibold mt-0.5 ${t.heading}`}>
                {kpi.value}
              </p>
            </div>
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${kpi.dot}`} />
          </div>
        ))}
      </div>

      {/* Date Range + Room Type Filter Bar */}
      <div
        className={`border rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${t.card}`}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`font-semibold ${t.heading}`}>Check availability:</span>
          <input
            type="date"
            value={rangeStart}
            onChange={(e) => applyDateRange(e.target.value, rangeEnd)}
            aria-label="Check-in date"
            className={`h-9 px-2.5 rounded-xl border outline-none ${t.input}`}
          />
          <span className={t.muted}>→</span>
          <input
            type="date"
            value={rangeEnd}
            min={rangeStart || undefined}
            onChange={(e) => applyDateRange(rangeStart, e.target.value)}
            aria-label="Check-out date"
            className={`h-9 px-2.5 rounded-xl border outline-none ${t.input}`}
          />
          {(rangeStart || rangeEnd) && (
            <button
              type="button"
              onClick={clearDateFilter}
              title="Clear date filter"
              className={`h-9 px-2.5 rounded-xl border inline-flex items-center gap-1 cursor-pointer ${t.outlineBtn}`}
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={roomTypeFilter}
            onChange={(e) => setRoomTypeFilter(e.target.value)}
            aria-label="Filter by room type"
            className={`h-9 px-3 rounded-xl border text-xs font-medium outline-none cursor-pointer ${t.input}`}
          >
            {roomTypeOptions.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setAvailableOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              availableOnly
                ? isDark
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                  : "bg-emerald-50 border-emerald-300 text-emerald-800"
                : t.outlineBtn
            }`}
          >
            <BedDouble className="w-3.5 h-3.5" />
            {hasDateFilter ? "Available in range" : "Available tonight"}
          </button>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => stepRange(-1)}
            aria-label="Previous"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${t.outlineBtn}`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span
            className={`font-luxury font-semibold text-xl sm:text-2xl min-w-[210px] text-center ${t.heading}`}
          >
            {rangeLabel}
          </span>

          <button
            type="button"
            onClick={() => stepRange(1)}
            aria-label="Next"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${t.outlineBtn}`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {!isAtToday && (
            <button
              type="button"
              onClick={jumpToToday}
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${t.primaryBtn}`}
            >
              Today
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCheckedOut((v) => !v)}
            className={`h-9 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              showCheckedOut
                ? isDark
                  ? "bg-white/10 border-white/20 text-white"
                  : "bg-[#EFEBE2] border-[#DCD5C9] text-[#102A34]"
                : t.outlineBtn
            }`}
          >
            {showCheckedOut ? "Hide checked-out" : "Show checked-out"}
          </button>

          {/* Day / Week / 14 Days / Month Switcher */}
          <div
            className={`inline-flex items-center h-9 p-1 rounded-xl border ${
              isDark ? "bg-[#111c21] border-white/10" : "bg-[#EFEBE2] border-[#DFD8C9]"
            }`}
          >
            {[
              { key: "1d", label: "Day" },
              { key: "7d", label: "Week" },
              { key: "14d", label: "14 Days" },
              { key: "month", label: "Month" },
            ].map((opt) => {
              const active = viewMode === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setHoverInfo(null);
                    setViewMode(opt.key);
                  }}
                  className={`h-full px-2.5 sm:px-3 rounded-lg text-xs transition-all cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-[#1C2C33] text-[#E5C17B] font-semibold shadow-sm"
                        : "bg-white text-[#102A34] font-semibold shadow-sm"
                      : isDark
                      ? "text-slate-400 hover:text-white font-medium"
                      : "text-slate-600 hover:text-[#102A34] font-medium"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tape Chart Grid Card */}
      <div className={`border rounded-2xl overflow-hidden transition-colors ${t.card}`}>
        <div
          className="overflow-x-auto"
          onScroll={() => {
            if (hoverInfo) setHoverInfo(null);
          }}
        >
          <div style={{ minWidth: `${innerMinWidth}px` }}>
            {/* Date Header Row */}
            <div className={`grid border-b ${t.border}`} style={{ gridTemplateColumns }}>
              <div
                className={`sticky left-0 z-30 border-r px-4 py-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] ${stickyBg} ${t.border} ${t.muted}`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Room ({roomRows.length})
              </div>

              {days.map((day, idx) => {
                const isTodayCol = day.iso === todayISO;
                const isSelectedRange =
                  hasDateFilter && day.iso >= rangeStart && day.iso < rangeEnd;
                const showMonthTag = idx === 0 || day.dayNum === 1;

                return (
                  <div
                    key={day.iso}
                    className={`py-2 text-center border-r last:border-r-0 flex flex-col items-center justify-center ${
                      t.border
                    } ${
                      isSelectedRange
                        ? isDark
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-emerald-50 text-emerald-800"
                        : isTodayCol
                        ? isDark
                          ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                          : "bg-[#C89B4B]/15 text-[#8A5F14]"
                        : day.isWeekend
                        ? isDark
                          ? "bg-white/[0.03] text-slate-400"
                          : "bg-[#F7F4EE] text-slate-500"
                        : t.muted
                    }`}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wide leading-none">
                      {showMonthTag ? `${day.monthShort}` : day.weekday}
                    </span>
                    <span
                      className={`mt-1 inline-flex items-center justify-center min-w-[24px] h-6 px-1 rounded-full font-mono-code text-xs font-semibold ${
                        isTodayCol
                          ? isDark
                            ? "bg-[#C89B4B] text-[#091217]"
                            : "bg-[#102A34] text-white"
                          : ""
                      }`}
                    >
                      {day.dayNum}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Room Rows */}
            {roomRows.length === 0 ? (
              <div className={`py-12 text-center text-sm ${t.muted}`}>
                {availableOnly
                  ? hasDateFilter
                    ? "No rooms are available for the selected dates."
                    : "No rooms are available tonight."
                  : "No rooms match your filter."}
              </div>
            ) : (
              <div className={`divide-y ${t.divider}`}>
                {roomRows.map((row) => {
                  const isOOO = row.status === "Out of order";
                  const rowHeight = row.laneCount * 36 + (row.laneCount - 1) * 6 + 16;
                  const statusDot = ROOM_STATUS_DOT[row.status] || "bg-slate-400";

                  return (
                    <div
                      key={row.key}
                      className="grid items-stretch"
                      style={{ gridTemplateColumns, minHeight: `${rowHeight}px` }}
                    >
                      {/* Sticky Room Label */}
                      <div
                        className={`sticky left-0 z-20 border-r px-4 py-2.5 flex flex-col justify-center gap-0.5 ${stickyBg} ${t.border}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-mono-code text-xs font-semibold truncate ${t.accentText}`}>
                            {row.room}
                          </span>
                          <span
                            title={`Housekeeping: ${row.status}`}
                            className={`w-2 h-2 rounded-full shrink-0 ${statusDot}`}
                          />
                        </div>
                        <span className={`text-[11px] truncate ${t.muted}`}>
                          {row.type ? `${row.type} · ` : ""}
                          {hasDateFilter ? row.rangeAvailability : row.status}
                        </span>
                      </div>

                      {/* Timeline Grid Container */}
                      <div
                        className="relative"
                        style={{
                          gridColumn: "2 / -1",
                          minHeight: `${rowHeight}px`,
                          ...(isOOO ? oooStripeStyle : {}),
                        }}
                      >
                        <div
                          className="absolute inset-0 grid"
                          style={{
                            gridTemplateColumns: `repeat(${days.length}, minmax(${colMinPx}px, 1fr))`,
                          }}
                        >
                          {days.map((day) => {
                            const isTodayCol = day.iso === todayISO;
                            const isSelectedRange =
                              hasDateFilter && day.iso >= rangeStart && day.iso < rangeEnd;
                            const canQuickBook = typeof onQuickBook === "function" && !isOOO;

                            return (
                              <div
                                key={day.iso}
                                className={`border-r last:border-r-0 h-full relative ${t.border} ${
                                  isSelectedRange
                                    ? isDark
                                      ? "bg-emerald-500/[0.08]"
                                      : "bg-emerald-50/70"
                                    : isTodayCol
                                    ? isDark
                                      ? "bg-[#C89B4B]/[0.07]"
                                      : "bg-[#C89B4B]/[0.08]"
                                    : day.isWeekend && !isOOO
                                    ? isDark
                                      ? "bg-white/[0.02]"
                                      : "bg-[#FAF8F3]"
                                    : ""
                                }`}
                              >
                                {canQuickBook && (
                                  <button
                                    type="button"
                                    aria-label={`New booking for ${row.room} on ${day.iso}`}
                                    title={`Book ${row.room} starting ${day.iso}`}
                                    onClick={() => onQuickBook(row.room, day.iso)}
                                    className="w-full h-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                                  >
                                    <span
                                      className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                        isDark
                                          ? "bg-white/10 text-slate-200"
                                          : "bg-[#EFEBE2] text-[#102A34]"
                                      }`}
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </span>
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {isOOO && row.bars.length === 0 && (
                          <div className="pointer-events-none absolute inset-0 flex items-center px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                                isDark
                                  ? "bg-[#202B30]/90 text-slate-300 border-white/10"
                                  : "bg-white/90 text-slate-600 border-slate-300"
                              }`}
                            >
                              <Wrench className="w-3 h-3" />
                              Blocked · Out of order
                            </span>
                          </div>
                        )}

                        <div
                          className="relative z-10 pointer-events-none grid"
                          style={{
                            gridTemplateColumns: `repeat(${days.length}, minmax(${colMinPx}px, 1fr))`,
                            gridTemplateRows: `repeat(${row.laneCount}, 36px)`,
                            rowGap: "6px",
                            paddingTop: "8px",
                            paddingBottom: "8px",
                          }}
                        >
                          {row.bars.map((bar) => {
                            const isOverdue = Boolean(bar.alert?.isOverdue);
                            const roundLeft = bar.startsBefore ? "rounded-l-none" : "rounded-l-lg";
                            const roundRight = bar.endsAfter ? "rounded-r-none" : "rounded-r-lg";

                            return (
                              <button
                                key={`${bar.booking.id}-${bar.lane}`}
                                type="button"
                                onClick={() => onSelectBooking?.(bar.booking.id)}
                                onMouseEnter={(e) => handleBarEnter(e, bar)}
                                onMouseLeave={() => setHoverInfo(null)}
                                style={{
                                  gridRow: bar.lane + 1,
                                  gridColumn: `${bar.visStart + 1} / span ${bar.span}`,
                                }}
                                className={`pointer-events-auto mx-[2px] h-9 border px-2.5 flex items-center justify-between gap-1.5 text-left text-xs font-medium transition-all cursor-pointer overflow-hidden ${roundLeft} ${roundRight} ${getBarClasses(
                                  bar
                                )} ${
                                  isOverdue && !bar.hasConflict
                                    ? "ring-1 ring-rose-500/80"
                                    : ""
                                }`}
                              >
                                <span className="flex items-center gap-1.5 min-w-0">
                                  {bar.startsBefore && (
                                    <span className="opacity-60 font-bold shrink-0">‹</span>
                                  )}
                                  {(bar.hasConflict || isOverdue) && (
                                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                  )}
                                  <span className="truncate font-semibold">
                                    {bar.booking.guest}
                                  </span>
                                </span>

                                <span className="flex items-center gap-1 shrink-0 opacity-75 text-[10px] font-mono-code">
                                  {(bar.span >= 3 || viewMode === "1d") && <span>{bar.nights}n</span>}
                                  {bar.endsAfter && <span className="font-bold">›</span>}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Legend */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs ${t.border} ${t.subText}`}
        >
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded border ${t.legendConfirmed}`} />
              Confirmed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded border ${t.legendCheckedIn}`} />
              Checked-In
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-3 h-3 rounded border ${
                  isDark
                    ? "bg-emerald-500/20 border-emerald-400/40"
                    : "bg-emerald-50 border-emerald-300"
                }`}
              />
              Checked-Out
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded border ${t.legendBlocked}`} />
              Out of order
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded border border-rose-400 bg-rose-500/20" />
              Overdue / Overlap
            </span>
          </div>

          <span className={t.muted}>
            {typeof onQuickBook === "function"
              ? "Click a booking to view details · Click an empty date to book"
              : "Click any booking bar to view details"}
          </span>
        </div>
      </div>

      {/* Floating Tooltip */}
      {hoverInfo && (
        <div
          role="tooltip"
          style={{
            left: `${hoverInfo.left}px`,
            top: `${hoverInfo.top}px`,
            transform: hoverInfo.placeAbove ? "translateY(-100%)" : "none",
          }}
          className={`pointer-events-none fixed z-50 w-[248px] rounded-2xl border p-3.5 shadow-xl text-xs space-y-1.5 ${
            isDark
              ? "bg-[#111E24] border-white/15 text-slate-100"
              : "bg-white border-[#DCD5C9] text-[#102A34]"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="font-semibold text-sm leading-tight">
              {hoverInfo.bar.booking.guest}
            </span>
            <span className={`font-mono-code text-[11px] shrink-0 ${t.accentText}`}>
              {hoverInfo.bar.booking.id}
            </span>
          </div>

          <p className={`font-mono-code ${t.subText}`}>
            {hoverInfo.bar.booking.checkIn} → {hoverInfo.bar.booking.checkOut} ·{" "}
            {hoverInfo.bar.nights} night{hoverInfo.bar.nights === 1 ? "" : "s"}
          </p>

          <div className={`flex items-center justify-between pt-1 border-t ${t.border}`}>
            <span className={t.muted}>
              {hoverInfo.bar.status} · {hoverInfo.bar.booking.payment}
            </span>
            <span className="font-mono-code font-semibold">
              ${hoverInfo.bar.booking.total}
            </span>
          </div>

          {hoverInfo.bar.hasConflict && (
            <p className="text-rose-500 font-semibold flex items-center gap-1 pt-0.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Overlapping booking on this room
            </p>
          )}

          {!hoverInfo.bar.hasConflict && hoverInfo.bar.alert && (
            <p className="text-rose-500 font-semibold flex items-center gap-1 pt-0.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {hoverInfo.bar.alert.label}
            </p>
          )}
        </div>
      )}
    </section>
  );
}