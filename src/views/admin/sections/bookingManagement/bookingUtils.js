/**
 * @file sections/bookingManagement/bookingUtils.js
 * @description Normalization, status mapping, lifecycle constants, and badge style helpers
 * shared across Booking Management views and modals.
 */

import { getBookingFinancials } from "../../frontDeskData";

export const BASE_SERVICE_TABS = ["All", "Rooms", "Activities", "Dining", "Spa"];

export const PRIMARY_STATUSES_ALL = [
  "All",
  "Pending",
  "Approved",
  "Checked-In",
  "In Progress",
  "Completed",
];
export const PRIMARY_STATUSES_ROOMS = [
  "All",
  "Pending",
  "Approved",
  "Checked-In",
  "Completed",
];
export const PRIMARY_STATUSES_SERVICES = [
  "All",
  "Pending",
  "Approved",
  "In Progress",
  "Completed",
];
export const SECONDARY_STATUSES = ["Declined", "Cancelled", "No-show"];

export const ALL_STATUSES = [
  "All",
  "Pending",
  "Approved",
  "Checked-In",
  "In Progress",
  "Completed",
  ...SECONDARY_STATUSES,
];

export const DATE_PRESETS = [
  { key: "all", label: "All dates" },
  { key: "today", label: "Today" },
  { key: "upcoming", label: "Upcoming" },
];

export const ROOM_LIFECYCLE = ["Pending", "Approved", "Checked-In", "Completed"];
export const SERVICE_LIFECYCLE = ["Pending", "Approved", "In Progress", "Completed"];

export function normalizeServiceTab(rawCategory = "", serviceName = "") {
  const cat = String(rawCategory || "").toLowerCase().trim();
  const name = String(serviceName || "").toLowerCase();

  if (cat === "room" || cat === "rooms") return "Rooms";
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

export function toCanonicalStatus(rawStatus = "") {
  const s = String(rawStatus || "").toLowerCase().trim();
  const statusMap = {
    pending: "Pending",
    approved: "Approved",
    confirmed: "Approved",
    scheduled: "Approved",
    "checked-in": "Checked-In",
    "in progress": "In Progress",
    "in-progress": "In Progress",
    completed: "Completed",
    "checked-out": "Completed",
    done: "Completed",
    declined: "Declined",
    rejected: "Declined",
    cancelled: "Cancelled",
    canceled: "Cancelled",
    "no-show": "No-show",
    noshow: "No-show",
  };
  return statusMap[s] || "Unknown";
}

export function getStatusDotClass(status) {
  if (status === "Pending") return "bg-amber-500";
  if (status === "Approved") return "bg-emerald-500";
  if (status === "Checked-In" || status === "In Progress") return "bg-indigo-500";
  if (status === "Completed") return "bg-sky-500";
  if (status === "Declined") return "bg-rose-500";
  if (status === "No-show") return "bg-orange-500";
  return "bg-slate-400";
}

export function getStatusPillClass(status, isDark) {
  if (status === "Pending") {
    return isDark
      ? "bg-amber-500/15 text-amber-300 border-amber-400/35"
      : "bg-amber-50 text-amber-800 border-amber-200";
  }
  if (status === "Approved") {
    return isDark
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
      : "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (status === "Checked-In" || status === "In Progress") {
    return isDark
      ? "bg-indigo-500/15 text-indigo-300 border-indigo-400/35"
      : "bg-indigo-50 text-indigo-700 border-indigo-200";
  }
  if (status === "Completed") {
    return isDark
      ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
      : "bg-sky-50 text-sky-700 border-sky-200";
  }
  if (status === "Declined") {
    return isDark
      ? "bg-rose-500/15 text-rose-300 border-rose-400/35"
      : "bg-rose-50 text-rose-700 border-rose-200";
  }
  if (status === "No-show") {
    return isDark
      ? "bg-orange-500/15 text-orange-300 border-orange-400/35"
      : "bg-orange-50 text-orange-800 border-orange-200";
  }
  return isDark
    ? "bg-slate-500/15 text-slate-300 border-slate-400/25"
    : "bg-slate-100 text-slate-600 border-slate-300";
}

export function getCategoryPillClass(category, isDark) {
  if (category === "Rooms") {
    return isDark
      ? "bg-[#C89B4B]/15 text-[#E5C17B] border-[#C89B4B]/30"
      : "bg-[#FBF5E8] text-[#8B6520] border-[#E7D5AE]";
  }
  if (category === "Spa") {
    return isDark
      ? "bg-purple-500/15 text-purple-300 border-purple-400/30"
      : "bg-purple-50 text-purple-700 border-purple-200";
  }
  if (category === "Dining") {
    return isDark
      ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
      : "bg-amber-50 text-amber-800 border-amber-200";
  }
  if (category === "Activities") {
    return isDark
      ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
      : "bg-sky-50 text-sky-700 border-sky-200";
  }
  return isDark
    ? "bg-white/5 text-slate-300 border-white/15"
    : "bg-slate-100 text-slate-700 border-slate-300";
}

export function getPaymentBadgeClass(payment, isDark) {
  if (payment === "Paid") {
    return isDark
      ? "bg-emerald-500/15 text-emerald-300"
      : "bg-emerald-50 text-emerald-700";
  }
  if (payment === "Partial" || payment === "Charge to Room") {
    return isDark
      ? "bg-amber-500/15 text-amber-300"
      : "bg-amber-50 text-amber-800";
  }
  return isDark ? "bg-white/10 text-slate-300" : "bg-slate-100 text-slate-600";
}

export function normalizeHistoryList(rawHistory, item, canonicalStatus) {
  if (Array.isArray(rawHistory) && rawHistory.length > 0) {
    return rawHistory.map((h, idx) => ({
      id: h.id || `${item.id}-hist-${idx}`,
      old_status: h.old_status ? toCanonicalStatus(h.old_status) : null,
      new_status: toCanonicalStatus(h.new_status || h.status || canonicalStatus),
      action:
        h.action ||
        (h.old_status
          ? `Status changed: ${h.old_status} → ${h.new_status || h.status}`
          : `Status set to ${h.new_status || h.status}`),
      changed_by: h.changed_by || h.by || "Front Desk",
      reason: h.reason || h.note || "",
      created_at: h.created_at || h.time || "Recorded",
    }));
  }

  const events = [
    {
      id: `${item.id}-created`,
      old_status: null,
      new_status: "Pending",
      action: "Booking created",
      changed_by: item.source === "Direct" ? "Front Desk" : "Guest",
      reason:
        item.category === "Rooms"
          ? `${item.room || "Room TBA"} · ${item.itemTitle}`
          : `${item.itemTitle}${item.time ? ` (${item.time})` : ""}`,
      created_at: item.created_at || item.date || "Recorded",
    },
  ];

  if (canonicalStatus !== "Pending") {
    events.push({
      id: `${item.id}-current`,
      old_status: "Pending",
      new_status: canonicalStatus,
      action: `Status updated to ${canonicalStatus}`,
      changed_by: item.approvedBy || item.rejectedBy || "Front Desk",
      reason: item.rejectedReason || "",
      created_at: item.updated_at || item.approvedAt || item.rejectedAt || "Updated",
    });
  }

  return events.reverse();
}

export function normalizeBookings({
  bookingsData,
  reservations = [],
  activities = [],
  folios = {},
}) {
  if (Array.isArray(bookingsData)) {
    return bookingsData.map((b) => {
      const category = normalizeServiceTab(b.category || b.type, b.itemTitle || b.service);
      const sourceType = b.sourceType || (category === "Rooms" ? "room" : "service");
      const status = toCanonicalStatus(b.status);
      const isVoid = status === "Cancelled" || status === "Declined";
      const total = Number(b.net_total ?? b.total ?? 0);
      const paid = Number(b.paid_amount ?? b.paid ?? 0);
      const balance = isVoid
        ? 0
        : b.balance_due !== undefined && b.balance_due !== null
        ? Math.max(0, Number(b.balance_due))
        : Math.max(0, total - paid);

      let payment = b.payment_status || b.payment;
      if (!payment) {
        if (!isVoid && balance <= 0 && total > 0) payment = "Paid";
        else if (paid > 0) payment = "Partial";
        else payment = "Pending";
      }

      const base = {
        ...b,
        uid: b.uid || `${category}-${b.id}`,
        id: b.booking_code || b.id,
        sourceType,
        category,
        guest: b.guest || b.guest_name || "Guest",
        email: b.email || b.guest_email || "",
        phone: b.phone || b.guest_phone || "",
        room: b.room || b.room_number || (sourceType === "room" ? "TBA" : "Walk-in"),
        itemTitle: b.itemTitle || b.roomName || b.service || "Reservation",
        itemSub:
          b.itemSub ||
          (sourceType === "room"
            ? `Room ${b.room || b.room_number || "TBA"}`
            : [b.room || "Walk-in", b.location].filter(Boolean).join(" · ")),
        date: b.date || b.check_in || b.scheduled_date || "",
        endDate: b.endDate || b.check_out || "",
        time: b.time || b.scheduled_time || "",
        nights: Number(b.nights || 0),
        guestsCount: Number(b.guests_count ?? b.guestsCount ?? 1),
        total,
        paid,
        balance,
        payment,
        status,
        rawStatus: b.rawStatus || b.status,
        request: b.request || b.special_request || b.preferences || "",
        notes: b.notes || "",
        raw: b,
      };

      return {
        ...base,
        history: normalizeHistoryList(b.history || b.status_histories, base, status),
      };
    });
  }

  const roomRows = reservations.map((r) => {
    const status = toCanonicalStatus(r.status);
    const fin = getBookingFinancials(r, folios, reservations);
    const base = {
      uid: `Rooms-${r.id}`,
      id: r.id,
      sourceType: "room",
      category: "Rooms",
      guest: r.guest,
      email: r.email || "",
      phone: r.phone || "",
      room: r.room || "TBA",
      roomName: r.roomName || "Resort Room",
      itemTitle: r.roomName || "Resort Room",
      itemSub: r.room ? `Room ${r.room}` : "Room TBA",
      date: r.checkIn || "",
      endDate: r.checkOut || "",
      time: "",
      nights: Number(r.nights || 1),
      guestsCount: Number(r.guestsCount || 2),
      total: Number(fin.netTotal ?? r.total ?? 0),
      paid: Number(fin.paid ?? r.paid ?? 0),
      balance: Number(fin.balance ?? 0),
      payment: fin.status || r.payment || "Pending",
      status,
      rawStatus: r.status,
      notes: r.notes || "",
      request: r.preferences || "",
      created_at: r.created_at || "",
      updated_at: r.updated_at || "",
      approvedBy: r.approvedBy,
      approvedAt: r.approvedAt,
      rejectedBy: r.rejectedBy,
      rejectedAt: r.rejectedAt,
      rejectedReason: r.rejectedReason,
      raw: r,
    };

    return {
      ...base,
      history: normalizeHistoryList(r.history, base, status),
    };
  });

  const serviceRows = activities.map((a) => {
    const category = normalizeServiceTab(a.category, a.service);
    const status = toCanonicalStatus(a.status);
    const isVoid = status === "Cancelled" || status === "Declined";
    const total = Number(a.price || 0);
    const paid = a.payment === "Paid" ? total : Number(a.paid || 0);
    const balance = isVoid ? 0 : Math.max(0, total - paid);

    const base = {
      uid: `${category}-${a.id}`,
      id: a.id,
      sourceType: "service",
      category,
      guest: a.guest,
      email: a.email || "",
      phone: a.phone || "",
      room: a.room || "Walk-in",
      itemTitle: a.service,
      itemSub: [a.room || "Walk-in", a.location].filter(Boolean).join(" · "),
      date: a.date || "",
      endDate: "",
      time: a.time || "",
      nights: 0,
      guestsCount: Number(a.guestsCount || 1),
      total,
      paid,
      balance,
      payment: a.payment || "Pay on arrival",
      status,
      rawStatus: a.status,
      staff: a.staff || "Unassigned",
      source: a.source || "Direct",
      notes: a.notes || "",
      request: a.request || "",
      created_at: a.created_at || "",
      updated_at: a.updated_at || "",
      rejectedReason: a.rejectedReason || "",
      raw: a,
    };

    return {
      ...base,
      history: normalizeHistoryList(a.history, base, status),
    };
  });

  return [...roomRows, ...serviceRows];
}