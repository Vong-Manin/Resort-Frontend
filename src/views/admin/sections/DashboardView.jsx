"use client";

/**
 * @file sections/DashboardView.jsx
 * @description Executive Front Desk Dashboard with room occupancy ring, KPI tiles, today's arrivals/departures, priority alerts, and service schedule.
 */


import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  LogIn,
  LogOut,
  Wrench,
} from "lucide-react";
import { PortalBadge } from "../FrontDeskUI";
import { getStayAlert, getTodayISO, pad2 } from "../frontDeskData";

const DEFAULT_ROUTES = {
  bookings: "Bookings & Reservations",
  arrivals: "Check-in & Check-out",
  guests: "Guest Management",
  rooms: "Room Management",
  calendar: "Room Availability Calendar",
  services: "Service Coordination",
  housekeeping: "Housekeeping",
  notifications: "Notifications",
};

const DEFAULT_LOCATION_BY_CATEGORY = {
  Spa: "Tide & Stone Spa",
  Dining: "Beachfront Restaurant",
  Activities: "Marina & Beach Deck",
  Other: "Resort Concierge",
};

const AVATAR_TONES = [
  { light: "bg-amber-100 text-amber-800", dark: "bg-amber-500/20 text-amber-200" },
  { light: "bg-sky-100 text-sky-800", dark: "bg-sky-500/20 text-sky-200" },
  { light: "bg-emerald-100 text-emerald-800", dark: "bg-emerald-500/20 text-emerald-200" },
  { light: "bg-purple-100 text-purple-800", dark: "bg-purple-500/20 text-purple-200" },
];

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarTone(seed = "", isDark = false) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_TONES.length;
  }
  const tone = AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
  return isDark ? tone.dark : tone.light;
}

function normalizeServiceCategory(rawCategory = "", serviceName = "") {
  const cat = String(rawCategory || "").toLowerCase();
  const name = String(serviceName || "").toLowerCase();

  if (cat === "spa" || /(spa|massage|facial|ritual|wellness|sauna)/.test(name)) {
    return "Spa";
  }
  if (
    cat === "restaurant" ||
    cat === "dining" ||
    /(dining|dinner|lunch|breakfast|restaurant|seafood|degustation|brunch)/.test(name)
  ) {
    return "Dining";
  }
  if (
    cat === "activities" ||
    cat === "activity" ||
    cat === "tour" ||
    /(yacht|kayak|snorkel|diving|tour|excursion|bike|charter|cruise)/.test(name)
  ) {
    return "Activities";
  }
  return "Other";
}

function getOutstandingBalance(booking) {
  if (booking?.balance_due !== undefined && booking?.balance_due !== null) {
    return Math.max(0, Number(booking.balance_due) || 0);
  }
  if (booking?.balanceDue !== undefined && booking?.balanceDue !== null) {
    return Math.max(0, Number(booking.balanceDue) || 0);
  }
  if (String(booking?.payment || "").toLowerCase() === "paid") return 0;

  const total = Number(booking?.netTotal ?? booking?.total ?? 0);
  const paid = Number(booking?.paidAmount ?? booking?.paid ?? 0);
  if (paid > 0) return Math.max(0, total - paid);
  return Math.max(0, total);
}

function formatRelativeTime(input, fallback = "Waiting review") {
  if (!input) return fallback;
  const parsed = Date.parse(input);
  if (Number.isNaN(parsed)) return String(input);

  const diffMin = Math.max(0, Math.floor((Date.now() - parsed) / 60000));
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function formatEventTime(input, fallback = "—") {
  if (!input) return fallback;
  if (/^\d{2}:\d{2}/.test(String(input))) return String(input).slice(0, 5);
  const parsed = Date.parse(input);
  if (Number.isNaN(parsed)) return String(input);
  const d = new Date(parsed);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function getRealTimestamp(item) {
  const raw =
    item?.updated_at ||
    item?.updatedAt ||
    item?.created_at ||
    item?.createdAt ||
    item?.timestamp;
  if (!raw) return null;
  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Fallback builder for prototype mode (before Laravel GET /api/admin/dashboard is connected).
 */
function buildDashboardPayload({
  reservations = [],
  rooms = [],
  housekeeping = [],
  activities = [],
  requests = [],
  todayISO,
}) {
  // 1. Today's arrivals & departures
  const arrivals = reservations
    .filter((r) => r.status === "Confirmed" && r.checkIn === todayISO)
    .map((r) => ({
      ...r,
      booking_id: r.booking_code || r.id,
      arrival_date: r.checkIn,
    }));

  const departures = reservations
    .filter((r) => r.status === "Checked-In" && r.checkOut === todayISO)
    .map((r) => ({
      ...r,
      booking_id: r.booking_code || r.id,
      departure_date: r.checkOut,
      balance_due: getOutstandingBalance(r),
    }));

  const overdueArrivals = reservations.filter(
    (r) =>
      r.status === "Confirmed" &&
      ((r.checkIn && r.checkIn < todayISO) || getStayAlert(r)?.type === "overdue-checkin")
  );
  const overdueDepartures = reservations.filter(
    (r) =>
      r.status === "Checked-In" &&
      ((r.checkOut && r.checkOut < todayISO) || getStayAlert(r)?.type === "overdue-checkout")
  );
  const totalOverdue = overdueArrivals.length + overdueDepartures.length;

  // 2. Room occupancy (use rooms as physical inventory; housekeeping only for cleaning status)
  const hasRoomsTable = rooms.length > 0;
  const inventory = hasRoomsTable ? rooms : housekeeping;

  const occupiedSet = new Set();
  if (hasRoomsTable) {
    rooms
      .filter((rm) => rm.status === "Occupied")
      .forEach((rm) => occupiedSet.add(rm.room || rm.room_number || rm.id));
  } else {
    reservations
      .filter((r) => r.status === "Checked-In")
      .forEach((r) => {
        if (Array.isArray(r.rooms) && r.rooms.length > 0) {
          r.rooms.forEach((rm) =>
            occupiedSet.add(rm.room || rm.room_number || rm.id || rm)
          );
        } else if (r.room) {
          String(r.room)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((code) => occupiedSet.add(code));
        }
      });
  }

  const occupiedRooms = occupiedSet.size;
  const availableRooms = inventory.filter(
    (rm) => rm.status === "Available" || rm.status === "Ready"
  ).length;
  const outOfOrderRooms = inventory.filter(
    (rm) =>
      rm.status === "Out of Service" ||
      rm.status === "Out of order" ||
      rm.status === "Maintenance"
  ).length;
  const cleaningRooms = housekeeping.filter(
    (h) =>
      h.status === "Dirty" ||
      h.status === "Cleaning" ||
      h.status === "Needs cleaning" ||
      h.status === "In cleaning"
  ).length;

  const totalRooms = hasRoomsTable
    ? Math.max(rooms.length, 1)
    : Math.max(inventory.length, occupiedRooms + availableRooms + outOfOrderRooms, 1);
  const occupancyRate = Math.min(100, Math.round((occupiedRooms / totalRooms) * 100));

  // 3. Today's Service Schedule (strict date match)
  const normalizedServices = activities
    .filter((a) => a.date === todayISO)
    .filter((a) => a.status !== "Cancelled" && a.status !== "Declined")
    .map((a) => {
      const category = normalizeServiceCategory(a.category, a.service);
      return {
        id: a.id,
        date: a.date,
        time: a.time || "--:--",
        category,
        service: a.service,
        location: a.location || DEFAULT_LOCATION_BY_CATEGORY[category],
        guest: a.guest,
        room: a.room || "Walk-in",
        staff: a.staff || "Unassigned",
        status: a.status || "Scheduled",
      };
    })
    .sort((a, b) => String(a.time).localeCompare(String(b.time)));

  // 4. Pending booking queue (Room + Service)
  const pendingRoomBookings = reservations.filter((r) => r.status === "Pending");
  const pendingServiceBookings = activities.filter((a) => a.status === "Pending");

  const pendingItems = [
    ...pendingRoomBookings.map((r) => ({
      id: r.id,
      kind: "Room",
      guest: r.guest,
      room: r.room || "TBA",
      requested_date: r.checkIn || todayISO,
      waiting_time: formatRelativeTime(r.created_at || r.createdAt),
      status: "Pending",
    })),
    ...pendingServiceBookings.map((a) => ({
      id: a.id,
      kind: normalizeServiceCategory(a.category, a.service),
      guest: a.guest,
      room: a.room || "Walk-in",
      requested_date: a.date ? `${a.date}${a.time ? ` · ${a.time}` : ""}` : a.time || "—",
      waiting_time: formatRelativeTime(a.created_at || a.createdAt),
      status: "Pending",
    })),
  ];

  // 5. Notifications Summary (Strict priority order, max 5)
  const openGuestRequests = requests.filter((r) => r.status !== "Done");
  const urgentRequests = openGuestRequests.filter((r) => r.priority === "Urgent");

  const notifications = [];
  if (urgentRequests.length > 0) {
    notifications.push({
      id: "notif-urgent",
      severity: "rose",
      title: `${urgentRequests.length} urgent guest request${
        urgentRequests.length > 1 ? "s" : ""
      }`,
      detail: urgentRequests[0]?.text || "Requires immediate front-desk attention.",
      routeKey: "guests",
      filter: "Requests",
    });
  }
  if (totalOverdue > 0) {
    const parts = [];
    if (overdueArrivals.length > 0) parts.push(`${overdueArrivals.length} late check-in`);
    if (overdueDepartures.length > 0) parts.push(`${overdueDepartures.length} overdue checkout`);
    notifications.push({
      id: "notif-overdue",
      severity: "rose",
      title: `${totalOverdue} overdue stay${totalOverdue > 1 ? "s" : ""}`,
      detail: parts.join(" · "),
      routeKey: "arrivals",
      filter: "Overdue",
    });
  }
  if (outOfOrderRooms > 0) {
    notifications.push({
      id: "notif-maintenance",
      severity: "amber",
      title: `${outOfOrderRooms} room${
        outOfOrderRooms > 1 ? "s need" : " needs"
      } maintenance`,
      detail:
        inventory.find(
          (rm) =>
            rm.status === "Out of order" ||
            rm.status === "Out of Service" ||
            rm.status === "Maintenance"
        )?.detail || "Check housekeeping for status updates.",
      routeKey: "housekeeping",
      filter: "Maintenance",
    });
  }
  if (pendingItems.length > 0) {
    notifications.push({
      id: "notif-pending",
      severity: "sky",
      title: `${pendingItems.length} booking${
        pendingItems.length > 1 ? "s" : ""
      } waiting for review`,
      detail: `${pendingRoomBookings.length} room · ${pendingServiceBookings.length} service`,
      routeKey: "bookings",
      filter: "Pending",
    });
  }

  // 6. Recent Activities (real timestamps only)
  const rawEvents = [
    ...reservations.map((r) => ({
      id: `booking-${r.id}`,
      category: "Booking",
      title:
        r.status === "Checked-In"
          ? `Checked in · ${r.guest}`
          : r.status === "Checked-Out"
          ? `Checked out · ${r.guest}`
          : r.status === "Pending"
          ? `New booking · ${r.guest}`
          : `Booking ${String(r.status || "updated").toLowerCase()} · ${r.guest}`,
      detail: `${r.room} · ${r.roomName || "Room"}`,
      status: r.status,
      sortTs: getRealTimestamp(r),
      time: formatEventTime(r.updated_at || r.created_at, r.checkIn || "—"),
    })),
    ...activities.map((a) => ({
      id: `service-${a.id}`,
      category: normalizeServiceCategory(a.category, a.service),
      title: `${a.service} · ${a.guest}`,
      detail: `${a.room || "Walk-in"} · ${a.staff || "Unassigned"}`,
      status: a.status,
      sortTs: getRealTimestamp(a),
      time: formatEventTime(a.updated_at || a.created_at || a.time, "—"),
    })),
    ...requests.map((req) => ({
      id: `request-${req.id}`,
      category: "Request",
      title: `${req.room} · ${req.guest}`,
      detail: req.text,
      status: req.status,
      sortTs: getRealTimestamp(req),
      time: formatEventTime(req.updated_at || req.created_at || req.time, "—"),
    })),
    ...housekeeping
      .filter((h) => h.status === "Ready" || h.status === "Clean")
      .map((h) => ({
        id: `hk-${h.id || h.room}`,
        category: "Housekeeping",
        title: `Room ready · ${h.room}`,
        detail: h.staff ? `Inspected by ${h.staff}` : "Cleaning completed",
        status: "Ready",
        sortTs: getRealTimestamp(h),
        time: formatEventTime(h.updated_at || h.updatedAt, "—"),
      })),
  ];

  const recentActivities = rawEvents
    .sort((a, b) => {
      if (a.sortTs !== null && b.sortTs !== null) return b.sortTs - a.sortTs;
      if (a.sortTs !== null) return -1;
      if (b.sortTs !== null) return 1;
      return 0;
    })
    .slice(0, 6);

  return {
    summary: {
      date: todayISO,
      total_bookings: reservations.length,
      pending_bookings: pendingItems.length,
      pending_room_bookings: pendingRoomBookings.length,
      pending_service_bookings: pendingServiceBookings.length,
      today_arrivals: arrivals.length,
      today_departures: departures.length,
      occupied_rooms: occupiedRooms,
      available_rooms: availableRooms,
      cleaning_rooms: cleaningRooms,
      out_of_order_rooms: outOfOrderRooms,
      total_rooms: totalRooms,
      occupancy_rate: occupancyRate,
    },
    arrivals,
    departures,
    pending_bookings: pendingItems.slice(0, 5),
    service_schedule: normalizedServices,
    notifications: notifications.slice(0, 5),
    recent_activities: recentActivities,
  };
}

export default function DashboardView({
  // Laravel API mode: pass GET /api/admin/dashboard JSON directly
  dashboardData = null,
  loading = false,

  // Prototype fallback mode: AdminDesk state arrays
  reservations = [],
  rooms = [],
  housekeeping = [],
  activities = [],
  requests = [],

  // Actions & shared context
  matchesSearch = () => true,
  onNavigate,
  onSelectBooking,
  onSelectServiceBooking,
  onCheckIn,
  onCheckOut,
  navRoutes = DEFAULT_ROUTES,
  isDark = false,
  t = {},
}) {
  const [deskTab, setDeskTab] = useState("All");
  const [serviceTab, setServiceTab] = useState("All");
  const [feedTab, setFeedTab] = useState("pending");
  const todayISO = getTodayISO();

  const data = useMemo(() => {
    if (dashboardData) return dashboardData;
    return buildDashboardPayload({
      reservations,
      rooms,
      housekeeping,
      activities,
      requests,
      todayISO,
    });
  }, [dashboardData, reservations, rooms, housekeeping, activities, requests, todayISO]);

  const {
    summary = {},
    arrivals = [],
    departures = [],
    pending_bookings: pendingBookings = [],
    service_schedule: serviceSchedule = [],
    notifications = [],
    recent_activities: recentActivities = [],
  } = data;

  const goTo = (routeKey, filter = null) => {
    const target = navRoutes[routeKey] || DEFAULT_ROUTES[routeKey];
    if (target && onNavigate) {
      onNavigate(target, filter ? { filter } : undefined);
    }
  };

  const filteredArrivals = useMemo(
    () =>
      arrivals.filter((r) =>
        matchesSearch(`${r.booking_id || r.id} ${r.guest} ${r.room} ${r.roomName || ""}`)
      ),
    [arrivals, matchesSearch]
  );

  const filteredDepartures = useMemo(
    () =>
      departures.filter((r) =>
        matchesSearch(`${r.booking_id || r.id} ${r.guest} ${r.room} ${r.roomName || ""}`)
      ),
    [departures, matchesSearch]
  );

  const filteredServices = useMemo(() => {
    return serviceSchedule
      .filter((s) => serviceTab === "All" || s.category === serviceTab)
      .filter((s) =>
        matchesSearch(
          `${s.time} ${s.guest} ${s.room} ${s.service} ${s.location || ""} ${s.category} ${s.status}`
        )
      );
  }, [serviceSchedule, serviceTab, matchesSearch]);

  const serviceCategories = useMemo(() => {
    const base = ["All", "Activities", "Dining", "Spa"];
    if (serviceSchedule.some((s) => s.category === "Other")) base.push("Other");
    return base;
  }, [serviceSchedule]);

  // SVG Ring math for Room Occupancy Hero Card
  const occupancyRate = Math.min(100, Math.max(0, Number(summary.occupancy_rate || 0)));
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - occupancyRate / 100);

  const metricTiles = [
    {
      key: "pending",
      label: "Pending bookings",
      value: pad2(summary.pending_bookings || 0),
      hint: "Waiting for review",
      icon: CalendarClock,
      iconTone: isDark
        ? "bg-amber-500/15 text-amber-300"
        : "bg-[#FDF3DF] text-[#9A6D1D]",
      accentRing:
        (summary.pending_bookings || 0) > 0
          ? isDark
            ? "border-[#C89B4B]/45"
            : "border-[#DFC289]"
          : "",
      onClick: () => goTo("bookings", "Pending"),
    },
    {
      key: "arrivals",
      label: "Arrivals today",
      value: pad2(summary.today_arrivals || 0),
      hint: "Expected check-ins",
      icon: LogIn,
      iconTone: isDark ? "bg-sky-500/15 text-sky-300" : "bg-sky-50 text-sky-700",
      onClick: () => goTo("arrivals", "Arrivals"),
    },
    {
      key: "departures",
      label: "Departures today",
      value: pad2(summary.today_departures || 0),
      hint: "Expected check-outs",
      icon: LogOut,
      iconTone: isDark
        ? "bg-emerald-500/15 text-emerald-300"
        : "bg-emerald-50 text-emerald-700",
      onClick: () => goTo("arrivals", "Departures"),
    },
    {
      key: "total",
      label: "Total bookings",
      value: pad2(summary.total_bookings || 0),
      hint: "All active reservations",
      icon: ClipboardList,
      iconTone: isDark ? "bg-purple-500/15 text-purple-300" : "bg-purple-50 text-purple-700",
      onClick: () => goTo("bookings"),
    },
  ];

  const occupancyRows = [
    {
      label: "Occupied",
      value: pad2(summary.occupied_rooms || 0),
      dot: "bg-sky-400",
      routeKey: "rooms",
      filter: "Occupied",
    },
    {
      label: "Available",
      value: pad2(summary.available_rooms || 0),
      dot: "bg-emerald-400",
      routeKey: "rooms",
      filter: "Available",
    },
    {
      label: "Needs cleaning",
      value: pad2(summary.cleaning_rooms || 0),
      dot: "bg-amber-400",
      routeKey: "housekeeping",
      filter: "Dirty",
    },
    {
      label: "Out of order",
      value: pad2(summary.out_of_order_rooms || 0),
      dot: "bg-rose-400",
      routeKey: "housekeeping",
      filter: "Maintenance",
    },
  ];

  const alertStyles = (severity) => {
    if (severity === "rose") {
      return {
        card: isDark
          ? "bg-rose-500/10 border-rose-400/25 hover:bg-rose-500/15"
          : "bg-[#FEF2F2] border-[#FECACA]/70 hover:bg-[#FEE2E2]/80",
        icon: isDark ? "bg-rose-500/20 text-rose-300" : "bg-white text-rose-600 shadow-xs",
        title: isDark ? "text-rose-100" : "text-[#102A34]",
      };
    }
    if (severity === "amber") {
      return {
        card: isDark
          ? "bg-amber-500/10 border-amber-400/25 hover:bg-amber-500/15"
          : "bg-[#FFFBEB] border-[#FDE68A]/80 hover:bg-[#FEF3C7]/70",
        icon: isDark ? "bg-amber-500/20 text-amber-300" : "bg-white text-amber-600 shadow-xs",
        title: isDark ? "text-amber-100" : "text-[#102A34]",
      };
    }
    return {
      card: isDark
        ? "bg-sky-500/10 border-sky-400/25 hover:bg-sky-500/15"
        : "bg-[#F0F7FF] border-[#BAE6FD]/80 hover:bg-[#E0F2FE]/70",
      icon: isDark ? "bg-sky-500/20 text-sky-300" : "bg-white text-sky-600 shadow-xs",
      title: isDark ? "text-sky-100" : "text-[#102A34]",
    };
  };

  if (loading) {
    return (
      <section className="space-y-5 animate-pulse">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className={`xl:col-span-5 h-72 rounded-3xl border ${t.card}`} />
          <div className="xl:col-span-7 grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={`h-34 rounded-3xl border ${t.card}`} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className={`xl:col-span-7 h-64 rounded-3xl border ${t.card}`} />
          <div className={`xl:col-span-5 h-64 rounded-3xl border ${t.card}`} />
        </div>
      </section>
    );
  }

  const showArrivals = deskTab === "All" || deskTab === "Arrivals";
  const showDepartures = deskTab === "All" || deskTab === "Departures";

  return (
    <section className="space-y-5">
      {/* ROW 1: Hero Bento — Signature Dark-Teal Occupancy Card + 2x2 Modern Metric Tiles */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Room Occupancy Anchor Card */}
        <div className="xl:col-span-5 rounded-3xl p-6 bg-gradient-to-br from-[#0F252D] via-[#132E38] to-[#0B1B21] text-white border border-[#1E414E] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">Room occupancy</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E5C17B]">
                Today
              </span>
            </div>

            {/* Ring + Live Summary */}
            <div className="flex items-center gap-5 mt-5">
              <div className="relative w-24 h-24 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="#D6A856"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold tracking-tight tabular-nums">
                    {occupancyRate}%
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-white leading-snug">
                  {summary.occupied_rooms || 0} of {summary.total_rooms || 0} rooms occupied
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {summary.available_rooms || 0} ready for immediate check-in
                </p>
              </div>
            </div>

            {/* Clickable Room Status Breakdown */}
            <div className="mt-5 pt-4 border-t border-white/10 space-y-1.5">
              {occupancyRows.map((row) => (
                <button
                  key={row.label}
                  type="button"
                  onClick={() => goTo(row.routeKey, row.filter)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 text-slate-300">
                    <span className={`w-2 h-2 rounded-full ${row.dot}`} />
                    {row.label}
                  </span>
                  <span className="font-mono-code font-semibold text-white tabular-nums">
                    {row.value}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => goTo("calendar")}
            className="mt-5 w-full h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Open room calendar
            <ArrowRight className="w-3.5 h-3.5 text-[#E5C17B]" />
          </button>
        </div>

        {/* 2x2 Modern Metric Tiles */}
        <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {metricTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.key}
                type="button"
                onClick={tile.onClick}
                className={`group text-left border rounded-3xl p-6 flex flex-col justify-between transition-all cursor-pointer ${
                  t.card
                } ${tile.accentRing || ""} ${
                  isDark
                    ? "hover:border-[#C89B4B]/50 hover:bg-[#16242B]"
                    : "hover:border-[#C89B4B]/60 hover:shadow-md"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center ${tile.iconTone}`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <ArrowRight
                    className={`w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-70 group-hover:translate-x-0 transition-all ${t.muted}`}
                  />
                </div>

                <div className="mt-5">
                  <p className={`text-xs font-medium ${t.muted}`}>{tile.label}</p>
                  <p
                    className={`text-4xl font-bold tracking-tight tabular-nums mt-1 ${t.heading}`}
                  >
                    {tile.value}
                  </p>
                  <p className={`text-xs mt-1.5 ${t.subtle || t.muted}`}>{tile.hint}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ROW 2: Today at the Desk (7 cols) + Needs Attention (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Today at the Desk — Arrivals & Departures */}
        <div className={`xl:col-span-7 border rounded-3xl p-6 ${t.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <h3 className={`text-lg font-bold tracking-tight ${t.heading}`}>
                Today at the desk
              </h3>
              <div
                className={`inline-flex items-center p-0.5 rounded-full border text-[11px] ${
                  isDark ? "bg-white/5 border-white/10" : "bg-[#F5F2EB] border-[#E6DFD1]"
                }`}
              >
                {["All", "Arrivals", "Departures"].map((tab) => {
                  const active = deskTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setDeskTab(tab)}
                      className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                        active
                          ? isDark
                            ? "bg-[#1C2C33] text-[#E5C17B]"
                            : "bg-white text-[#102A34] shadow-xs"
                          : t.muted
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => goTo("arrivals")}
              className={`text-xs font-semibold hover:underline cursor-pointer ${t.accentText}`}
            >
              Open check-in desk
            </button>
          </div>

          <div className="space-y-5">
            {/* Arrivals Group */}
            {showArrivals && (
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-[0.14em] ${t.muted}`}
                  >
                    Arrivals
                  </span>
                  <span
                    className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      isDark ? "bg-white/10 text-slate-300" : "bg-[#F3EFE6] text-slate-600"
                    }`}
                  >
                    {filteredArrivals.length}
                  </span>
                </div>

                {filteredArrivals.length === 0 ? (
                  <p
                    className={`rounded-2xl border border-dashed px-4 py-4 text-xs text-center ${t.border} ${t.muted}`}
                  >
                    No arrivals scheduled for {summary.date || todayISO}.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredArrivals.map((row) => (
                      <div
                        key={`arrival-${row.booking_id || row.id}`}
                        className={`rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                          isDark
                            ? "bg-white/[0.04] hover:bg-white/[0.07]"
                            : "bg-[#F8F6F1] hover:bg-[#F3EFE6]"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${getAvatarTone(
                              row.guest,
                              isDark
                            )}`}
                          >
                            {getInitials(row.guest)}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className={`text-sm font-semibold truncate ${t.heading}`}>
                                {row.guest}
                              </p>
                              <span className={`font-mono-code text-[11px] ${t.muted}`}>
                                #{row.booking_id || row.id}
                              </span>
                            </div>
                            <p className={`text-xs truncate ${t.muted}`}>
                              <span className="font-mono-code font-medium">{row.room}</span>
                              {row.roomName ? ` · ${row.roomName}` : ""} ·{" "}
                              {row.arrival_date || row.checkIn}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <PortalBadge status={row.payment || "Pending"} isDark={isDark} />
                          <button
                            type="button"
                            onClick={() =>
                              onCheckIn ? onCheckIn(row) : onSelectBooking?.(row.id)
                            }
                            className="h-8 px-4 rounded-full bg-[#C89B4B] hover:bg-[#B8893A] text-[#0E1E24] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Check in
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Departures Group */}
            {showDepartures && (
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-[0.14em] ${t.muted}`}
                  >
                    Departures
                  </span>
                  <span
                    className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      isDark ? "bg-white/10 text-slate-300" : "bg-[#F3EFE6] text-slate-600"
                    }`}
                  >
                    {filteredDepartures.length}
                  </span>
                </div>

                {filteredDepartures.length === 0 ? (
                  <p
                    className={`rounded-2xl border border-dashed px-4 py-4 text-xs text-center ${t.border} ${t.muted}`}
                  >
                    No departures scheduled for {summary.date || todayISO}.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredDepartures.map((row) => {
                      const balanceDue = getOutstandingBalance(row);
                      return (
                        <div
                          key={`departure-${row.booking_id || row.id}`}
                          className={`rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                            isDark
                              ? "bg-white/[0.04] hover:bg-white/[0.07]"
                              : "bg-[#F8F6F1] hover:bg-[#F3EFE6]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${getAvatarTone(
                                row.guest,
                                isDark
                              )}`}
                            >
                              {getInitials(row.guest)}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className={`text-sm font-semibold truncate ${t.heading}`}>
                                  {row.guest}
                                </p>
                                <span className={`font-mono-code text-[11px] ${t.muted}`}>
                                  #{row.booking_id || row.id}
                                </span>
                              </div>
                              <p className={`text-xs truncate ${t.muted}`}>
                                <span className="font-mono-code font-medium">{row.room}</span>
                                {row.roomName ? ` · ${row.roomName}` : ""} ·{" "}
                                {row.departure_date || row.checkOut}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                                balanceDue > 0
                                  ? isDark
                                    ? "bg-rose-500/20 text-rose-300"
                                    : "bg-rose-100 text-rose-700"
                                  : isDark
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {balanceDue > 0
                                ? `$${balanceDue.toLocaleString()} due`
                                : "$0 due"}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onCheckOut ? onCheckOut(row.id) : onSelectBooking?.(row.id)
                              }
                              className={`h-8 px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                                isDark
                                  ? "bg-white/15 hover:bg-white/25 text-white"
                                  : "bg-[#102A34] hover:bg-[#193C49] text-white"
                              }`}
                            >
                              Check out
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Needs Attention — Priority Notifications */}
        <div className={`xl:col-span-5 border rounded-3xl p-6 flex flex-col ${t.card}`}>
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <h3 className={`text-lg font-bold tracking-tight ${t.heading}`}>
                Needs attention
              </h3>
              {notifications.length > 0 && (
                <span
                  className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums ${
                    isDark ? "bg-rose-500/20 text-rose-300" : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {notifications.length}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => goTo("notifications")}
              className={`text-xs font-semibold hover:underline cursor-pointer ${t.accentText}`}
            >
              View all
            </button>
          </div>

          {notifications.length === 0 ? (
            <div
              className={`flex-1 rounded-2xl border border-dashed flex flex-col items-center justify-center p-6 text-center ${t.border}`}
            >
              <CheckCircle2 className="w-7 h-7 text-emerald-500 mb-2" />
              <p className={`text-sm font-semibold ${t.heading}`}>All clear</p>
              <p className={`text-xs mt-0.5 ${t.muted}`}>
                No urgent guest requests or operational alerts right now.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 5).map((alert) => {
                const style = alertStyles(alert.severity);
                const AlertIcon =
                  alert.routeKey === "housekeeping"
                    ? Wrench
                    : alert.routeKey === "bookings"
                    ? CalendarClock
                    : AlertTriangle;

                return (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => goTo(alert.routeKey, alert.filter)}
                    className={`w-full text-left rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${style.card}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.icon}`}
                      >
                        <AlertIcon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className={`text-xs font-bold leading-snug ${style.title}`}>
                          {alert.title}
                        </p>
                        <p className={`text-xs truncate mt-0.5 ${t.muted}`}>{alert.detail}</p>
                      </div>
                    </div>

                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        isDark ? "bg-white/10 text-white" : "bg-white text-[#102A34] shadow-xs"
                      }`}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ROW 3: Service Schedule (7 cols) + Tabbed Pending Queue & Recent Activity (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Today's Service Schedule (Clean Time-Column List, No Icons) */}
        <div className={`xl:col-span-7 border rounded-3xl p-6 ${t.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className={`text-lg font-bold tracking-tight ${t.heading}`}>
                Service schedule
              </h3>
              <p className={`text-xs mt-0.5 ${t.muted}`}>
                Activities, dining, and spa for {summary.date || todayISO}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className={`inline-flex items-center p-0.5 rounded-full border text-[11px] ${
                  isDark ? "bg-white/5 border-white/10" : "bg-[#F5F2EB] border-[#E6DFD1]"
                }`}
              >
                {serviceCategories.map((cat) => {
                  const active = serviceTab === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setServiceTab(cat)}
                      className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                        active
                          ? isDark
                            ? "bg-[#1C2C33] text-[#E5C17B]"
                            : "bg-white text-[#102A34] shadow-xs"
                          : t.muted
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => goTo("services")}
                className={`ml-1 text-xs font-semibold hover:underline cursor-pointer ${t.accentText}`}
              >
                Manage all
              </button>
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div
              className={`rounded-2xl border border-dashed px-6 py-10 text-center text-xs ${t.border} ${t.muted}`}
            >
              No {serviceTab === "All" ? "" : `${serviceTab.toLowerCase()} `}services
              scheduled for {summary.date || todayISO}.
            </div>
          ) : (
            <div className={`divide-y ${t.divider}`}>
              {filteredServices.map((item) => (
                <div
                  key={`${item.category}-${item.id}`}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <span
                      className={`w-12 shrink-0 pt-0.5 font-mono-code text-xs font-bold tabular-nums ${t.accentText}`}
                    >
                      {item.time}
                    </span>

                    <div className="min-w-0">
                      <p className={`text-sm font-semibold truncate ${t.heading}`}>
                        {item.service}
                      </p>
                      <p className={`text-xs truncate mt-0.5 ${t.muted}`}>
                        {item.guest} · <span className="font-mono-code">{item.room}</span>
                        {item.location ? ` · ${item.location}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <PortalBadge status={item.status} isDark={isDark} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tabbed Operational Feed: Pending Queue | Recent Activity */}
        <div className={`xl:col-span-5 border rounded-3xl p-6 flex flex-col ${t.card}`}>
          <div className="flex items-center justify-between gap-2 mb-5">
            <div
              className={`inline-flex items-center p-1 rounded-2xl border text-xs ${
                isDark ? "bg-white/5 border-white/10" : "bg-[#F5F2EB] border-[#E6DFD1]"
              }`}
            >
              <button
                type="button"
                onClick={() => setFeedTab("pending")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                  feedTab === "pending"
                    ? isDark
                      ? "bg-[#1C2C33] text-[#E5C17B]"
                      : "bg-white text-[#102A34] shadow-xs"
                    : t.muted
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                Pending
                <span className="font-mono-code text-[11px] opacity-80">
                  ({pendingBookings.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFeedTab("recent")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                  feedTab === "recent"
                    ? isDark
                      ? "bg-[#1C2C33] text-[#E5C17B]"
                      : "bg-white text-[#102A34] shadow-xs"
                    : t.muted
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                Recent activity
              </button>
            </div>

            {feedTab === "pending" && (
              <button
                type="button"
                onClick={() => goTo("bookings", "Pending")}
                className={`text-xs font-semibold hover:underline cursor-pointer ${t.accentText}`}
              >
                View all
              </button>
            )}
          </div>

          {feedTab === "pending" ? (
            pendingBookings.length === 0 ? (
              <div
                className={`flex-1 rounded-2xl border border-dashed flex flex-col items-center justify-center p-6 text-center ${t.border}`}
              >
                <CheckCircle2 className="w-6 h-6 text-emerald-500 mb-2" />
                <p className={`text-xs ${t.muted}`}>No pending booking requests right now.</p>
              </div>
            ) : (
              <div className={`divide-y ${t.divider}`}>
                {pendingBookings.slice(0, 5).map((item) => (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold truncate ${t.heading}`}>
                          {item.guest}
                        </span>
                        <span
                          className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                            isDark ? "bg-white/10 text-slate-300" : "bg-[#F3EFE6] text-slate-600"
                          }`}
                        >
                          {item.kind}
                        </span>
                      </div>
                      <p className={`text-xs truncate mt-0.5 ${t.muted}`}>
                        {item.requested_date} · {item.waiting_time}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (item.kind === "Room") {
                          onSelectBooking
                            ? onSelectBooking(item.id)
                            : goTo("bookings", "Pending");
                        } else if (onSelectServiceBooking) {
                          onSelectServiceBooking(item.id);
                        } else {
                          goTo("services", "Pending");
                        }
                      }}
                      className={`shrink-0 h-8 px-3.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${t.outlineBtn}`}
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : recentActivities.length === 0 ? (
            <div
              className={`flex-1 rounded-2xl border border-dashed flex items-center justify-center p-6 text-center text-xs ${t.border} ${t.muted}`}
            >
              No recent activity recorded yet.
            </div>
          ) : (
            <div className={`divide-y ${t.divider}`}>
              {recentActivities.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${t.heading}`}>
                      {act.title}
                    </p>
                    <p className={`mt-0.5 truncate ${t.muted}`}>{act.detail}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <PortalBadge status={act.status} isDark={isDark} />
                    <span className={`font-mono-code text-[10px] ${t.subtle || t.muted}`}>
                      {act.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}