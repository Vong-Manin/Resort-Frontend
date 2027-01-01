/**
 * @file frontDeskData.js
 * @description Single source of truth for Front Desk Portal mock data, theme tokens,
 * guest loyalty (VIP) rules, folio financial calculations, and check-in/out payment gates.
 */

import { getTodayISO, diffDaysISO, addDaysISO, pad2 } from "./utils/dateUtils";
export { getTodayISO, diffDaysISO, addDaysISO, pad2 };

const TODAY = getTodayISO();

export const NAV_ITEMS = [
  "Dashboard",
  "Booking Management",
  "Check-in & Check-out",
  "Room Management",
  "Room Calendar",
  "Guests Management",
  "Payment Management",
  "Housekeeping",
  "Service Coordination",
  "Guest Feedback",
  "Notifications",
];

// Separate physical room inventory (Room Management) from cleaning tasks (Housekeeping)
export const INITIAL_ROOMS = [
  { room: "V-101", name: "Oceanfront Pool Villa", type: "Villa", status: "Reserved" },
  { room: "V-102", name: "Garden Sanctuary Villa", type: "Villa", status: "Occupied" },
  { room: "V-103", name: "Garden Pool Villa", type: "Villa", status: "Available" },
  { room: "S-201", name: "Horizon Panorama Suite", type: "Suite", status: "Reserved" },
  { room: "S-202", name: "Sunset Corner Suite", type: "Suite", status: "Available" },
  { room: "S-204", name: "Ocean Breeze Suite", type: "Suite", status: "Available" },
  {
    room: "S-205",
    name: "Coral Panorama Suite",
    type: "Suite",
    status: "Out of Service",
    detail: "AC compressor maintenance",
  },
  { room: "D-301", name: "Coastal Deluxe King", type: "Deluxe", status: "Available" },
  { room: "D-304", name: "Coastal Deluxe Twin", type: "Deluxe", status: "Available" },
];

export const INITIAL_RESERVATIONS = [
  {
    id: "SBR-2026-1042",
    guest: "Sophea Sok",
    email: "sophea@example.com",
    phone: "+855 12 884 201",
    room: "V-101",
    roomName: "Oceanfront Pool Villa",
    checkIn: TODAY,
    checkOut: addDaysISO(TODAY, 3),
    nights: 3,
    guestsCount: 2,
    total: 1260,
    paid: 1323, // 1260 + 10% tax (126) - 5% VIP discount (63)
    payment: "Paid",
    status: "Confirmed",
    preferences: "High floor / ocean view, hypoallergenic pillows, no shellfish.",
    notes: "VIP returning guest. Requested baby crib before arrival.",
    created_at: `${addDaysISO(TODAY, -2)}T14:20:00`,
    updated_at: `${TODAY}T08:45:00`,
  },
  {
    id: "SBR-2026-1043",
    guest: "Claire Moreau",
    email: "claire@example.com",
    phone: "+33 6 42 19 88 10",
    room: "V-102",
    roomName: "Garden Sanctuary Villa",
    checkIn: addDaysISO(TODAY, -3),
    checkOut: TODAY,
    nights: 3,
    guestsCount: 2,
    total: 1140,
    paid: 1197, // 1140 + 10% tax (114) - 5% VIP discount (57)
    payment: "Paid",
    status: "Checked-In",
    preferences: "Late checkout if available, sparkling water in minibar.",
    notes: "Booked Tide & Stone Couples Spa Ritual at 13:30.",
    created_at: `${addDaysISO(TODAY, -5)}T09:00:00`,
    updated_at: `${TODAY}T09:15:00`,
  },
  {
    id: "SBR-2026-1044",
    guest: "David Chen",
    email: "david@example.com",
    phone: "+65 9120 4482",
    room: "S-201",
    roomName: "Horizon Panorama Suite",
    checkIn: TODAY,
    checkOut: addDaysISO(TODAY, 2),
    nights: 2,
    guestsCount: 2,
    total: 680,
    paid: 0,
    payment: "Pending",
    status: "Confirmed",
    preferences: "Quiet room, extra desk lighting.",
    notes: "Corporate booking; will settle by credit card at check-in.",
    created_at: `${addDaysISO(TODAY, -1)}T18:10:00`,
    updated_at: `${TODAY}T10:10:00`,
  },
  {
    id: "SBR-2026-1045",
    guest: "Vannak Pich",
    email: "vannak@example.com",
    phone: "+855 96 410 339",
    room: "D-301",
    roomName: "Coastal Deluxe King",
    checkIn: addDaysISO(TODAY, -2),
    checkOut: TODAY,
    nights: 2,
    guestsCount: 1,
    total: 420,
    paid: 462, // 420 + 10% tax (42)
    payment: "Paid",
    status: "Checked-Out",
    preferences: "Early breakfast, firm mattress.",
    notes: "Checked out smoothly at 10:15 AM.",
    created_at: `${addDaysISO(TODAY, -4)}T11:30:00`,
    updated_at: `${TODAY}T10:15:00`,
  },
  {
    id: "SBR-2026-1046",
    guest: "Elena Rossi",
    email: "elena@example.com",
    phone: "+39 347 882 1190",
    room: "S-202",
    roomName: "Sunset Corner Suite",
    checkIn: addDaysISO(TODAY, 1),
    checkOut: addDaysISO(TODAY, 4),
    nights: 3,
    guestsCount: 2,
    total: 990,
    paid: 0,
    payment: "Pending",
    status: "Cancelled",
    preferences: "Vegetarian breakfast.",
    notes: "Cancelled 48h prior due to flight reschedule.",
    created_at: `${addDaysISO(TODAY, -3)}T15:00:00`,
    updated_at: `${addDaysISO(TODAY, -1)}T16:30:00`,
  },
  {
    id: "SBR-2026-1047",
    guest: "Dara Meas",
    email: "dara@example.com",
    phone: "+855 12 345 678",
    room: "V-103",
    roomName: "Garden Pool Villa",
    checkIn: addDaysISO(TODAY, 1),
    checkOut: addDaysISO(TODAY, 3),
    nights: 2,
    guestsCount: 2,
    total: 840,
    paid: 0,
    payment: "Pending",
    status: "Pending",
    preferences: "Early check-in if available.",
    notes: "Online booking waiting for staff approval.",
    created_at: `${TODAY}T11:20:00`,
    updated_at: `${TODAY}T11:20:00`,
  },
];

export const INITIAL_HOUSEKEEPING = [
  {
    room: "D-301",
    type: "Deluxe",
    status: "Needs cleaning",
    detail: "Checked out · 10:15 AM",
    updated_at: `${TODAY}T10:15:00`,
  },
  {
    room: "D-304",
    type: "Deluxe",
    status: "Needs cleaning",
    detail: "Stayover service requested",
    updated_at: `${TODAY}T10:30:00`,
  },
  {
    room: "S-201",
    type: "Suite",
    status: "In cleaning",
    detail: "Sreymom K. · 11:20 AM",
    staff: "Sreymom K.",
    updated_at: `${TODAY}T11:20:00`,
  },
  {
    room: "S-202",
    type: "Suite",
    status: "Ready",
    detail: "Inspected",
    staff: "Bora T.",
    updated_at: `${TODAY}T09:00:00`,
  },
  {
    room: "S-204",
    type: "Suite",
    status: "In cleaning",
    detail: "Bora T. · 11:35 AM",
    staff: "Bora T.",
    updated_at: `${TODAY}T11:35:00`,
  },
  {
    room: "V-101",
    type: "Villa",
    status: "Ready",
    detail: "Inspected",
    staff: "Sreymom K.",
    updated_at: `${TODAY}T09:40:00`,
  },
  {
    room: "V-102",
    type: "Villa",
    status: "Ready",
    detail: "Inspected",
    staff: "Bora T.",
    updated_at: `${TODAY}T09:10:00`,
  },
  {
    room: "V-103",
    type: "Villa",
    status: "Ready",
    detail: "Inspected",
    staff: "Sreymom K.",
    updated_at: `${TODAY}T08:50:00`,
  },
  {
    room: "S-205",
    type: "Suite",
    status: "Out of order",
    detail: "AC compressor maintenance",
    updated_at: `${addDaysISO(TODAY, -1)}T17:00:00`,
  },
];

export const INITIAL_REQUESTS = [
  {
    id: "REQ-1",
    room: "V-101",
    guest: "Sophea Sok",
    time: "10:40 AM",
    priority: "Urgent",
    status: "New",
    text: "Extra baby crib & hypoallergenic pillows needed before check-in.",
    created_at: `${TODAY}T10:40:00`,
  },
  {
    id: "REQ-2",
    room: "S-201",
    guest: "David Chen",
    time: "11:05 AM",
    priority: "Normal",
    status: "New",
    text: "Requesting airport pickup confirmation and early check-in.",
    created_at: `${TODAY}T11:05:00`,
  },
  {
    id: "REQ-3",
    room: "V-102",
    guest: "Claire Moreau",
    time: "11:30 AM",
    priority: "Normal",
    status: "Assigned",
    text: "Fresh bath towels and chilled sparkling water for terrace.",
    created_at: `${TODAY}T11:30:00`,
  },
  {
    id: "REQ-4",
    room: "D-301",
    guest: "Vannak Pich",
    time: "09:50 AM",
    priority: "Normal",
    status: "Assigned",
    text: "Luggage assistance to lobby for taxi departure.",
    created_at: `${TODAY}T09:50:00`,
  },
];

export const INITIAL_ACTIVITIES = [
  {
    id: "SPA-1",
    date: TODAY,
    time: "13:30",
    category: "Spa",
    location: "Tide & Stone Spa",
    source: "Online",
    guest: "Claire Moreau",
    room: "V-102",
    service: "Tide & Stone Couples Spa Ritual",
    guestsCount: 2,
    price: 240,
    staff: "Sreymom K.",
    payment: "Paid",
    status: "In Progress",
    request: "Lavender aromatherapy oil, softer pressure on left shoulder.",
    updated_at: `${TODAY}T13:30:00`,
  },
  {
    id: "ACT-1",
    date: TODAY,
    time: "17:00",
    category: "Activities",
    location: "Marina & Beach Deck",
    source: "Direct",
    guest: "Sophea Sok",
    room: "V-101",
    service: "Private Yacht Island Charter",
    guestsCount: 4,
    price: 380,
    staff: "Capt. Dara",
    payment: "Charge to Room",
    status: "Scheduled",
    request: "2 child-size life vests and sparkling water on board.",
    updated_at: `${TODAY}T11:10:00`,
  },
  {
    id: "DIN-1",
    date: TODAY,
    time: "19:30",
    category: "Restaurant",
    location: "Beachfront Restaurant",
    source: "Online",
    guest: "David Chen",
    room: "S-201",
    service: "Beachfront Seafood Degustation",
    guestsCount: 2,
    price: 160,
    staff: "Chef Visal",
    payment: "Paid",
    status: "Scheduled",
    request: "No shellfish for one guest; quiet corner table near the water.",
    updated_at: `${TODAY}T10:30:00`,
  },
  {
    id: "SPA-2",
    date: TODAY,
    time: "15:00",
    category: "Spa",
    location: "Tide & Stone Spa",
    source: "Online",
    guest: "Dara Meas",
    room: "V-103",
    service: "Khmer Herbal Compress Massage",
    guestsCount: 1,
    price: 85,
    staff: "Unassigned",
    payment: "Pay on arrival",
    status: "Pending",
    request: "Female therapist preferred, warm room temperature.",
    created_at: `${TODAY}T12:15:00`,
  },
  {
    id: "ACT-2",
    date: TODAY,
    time: "09:30",
    category: "Activities",
    location: "Marina & Beach Deck",
    source: "Online",
    guest: "Elena Rossi",
    room: "S-202",
    service: "Snorkel & Sea Kayak Excursion",
    guestsCount: 2,
    price: 90,
    staff: "Unassigned",
    payment: "Pay on arrival",
    status: "Pending",
    request: "Need one dry bag for camera gear.",
    created_at: `${TODAY}T08:50:00`,
  },
  {
    id: "DIN-2",
    date: TODAY,
    time: "12:30",
    category: "Restaurant",
    location: "Beachfront Restaurant",
    source: "Direct",
    guest: "Vannak Pich",
    room: "D-301",
    service: "Coastal Set Lunch",
    guestsCount: 1,
    price: 45,
    staff: "Chef Visal",
    payment: "Paid",
    status: "Completed",
    request: "",
    updated_at: `${TODAY}T13:15:00`,
  },
];

export const INITIAL_FOLIOS = {
  "SBR-2026-1042": [
    { id: 1, desc: "Room V-101 · Oceanfront Pool Villa (3 nights)", qty: 3, amount: 1200 },
    { id: 2, desc: "Artisan Coastal Breakfast", qty: 2, amount: 60 },
  ],
};

export const CALENDAR_ROWS = [
  {
    room: "V-101",
    bars: [
      { label: "Sophea Sok", start: 1, span: 4, type: "Confirmed" },
      { label: "Liam Brooks", start: 8, span: 4, type: "Confirmed" },
    ],
  },
  {
    room: "V-102",
    bars: [{ label: "Claire Moreau", start: 1, span: 5, type: "Checked-In" }],
  },
  {
    room: "S-201",
    bars: [
      { label: "David Chen", start: 3, span: 3, type: "Confirmed" },
      { label: "Maintenance", start: 9, span: 3, type: "Blocked" },
    ],
  },
  {
    room: "D-301",
    bars: [
      { label: "Vannak Pich", start: 1, span: 3, type: "Checked-In" },
      { label: "Nadia Tan", start: 6, span: 5, type: "Confirmed" },
    ],
  },
  {
    room: "V-103",
    bars: [{ label: "Kenji Sato", start: 4, span: 6, type: "Confirmed" }],
  },
  {
    room: "S-202",
    bars: [
      { label: "Maintenance", start: 2, span: 2, type: "Blocked" },
      { label: "Elena Rossi", start: 7, span: 6, type: "Confirmed" },
    ],
  },
];

export const BADGE_MAP = {
  "Charge to Room": { status: "Pending", label: "Charge to Room" },
  "Pay on arrival": { status: "Pending", label: "Pay on arrival" },
  Normal: { status: "Checked-Out", label: "Normal" },
  "No-Show": { status: "Checked-Out", label: "No-Show" },
  Rejected: { status: "Cancelled", label: "Rejected" },
  Declined: { status: "Cancelled", label: "Declined" },
  New: { status: "Open", label: "New" },
  Assigned: { status: "Scheduled", label: "Assigned" },
  Done: { status: "Resolved", label: "Done" },
  Completed: { status: "Resolved", label: "Completed" },
  Ready: { status: "Resolved", label: "Ready" },
};


export const buildInitialChecklists = (list) =>
  list.reduce((acc, row) => {
    acc[row.id] = {
      idVerified:
        row.id === "SBR-2026-1042" ||
        row.status === "Checked-In" ||
        row.status === "Checked-Out",
      contactConfirmed: true,
      paymentSettled: row.payment === "Paid",
      keyIssued: row.status === "Checked-In" || row.status === "Checked-Out",
    };
    return acc;
  }, {});

export const getFolioItems = (booking, foliosMap) =>
  foliosMap[booking.id] || [
    {
      id: 1,
      desc: `Room ${booking.room} · ${booking.roomName} (${booking.nights} nights)`,
      qty: booking.nights,
      amount: booking.total,
    },
  ];

export const getFolioTotals = (booking, foliosMap) => {
  const items = getFolioItems(booking, foliosMap);
  const subtotal = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax;
  const paid = Number(booking.paid || 0);
  const balance = Math.max(0, total - paid);
  return { items, subtotal, tax, total, paid, balance };
};

export const getThemeTokens = (isDark) => ({
  page: isDark ? "bg-[#0b1215] text-slate-100" : "bg-[#F6F4EF] text-[#182026]",
  sidebar: isDark ? "bg-[#091217] border-white/10" : "bg-white border-[#DCD5C9]",
  logoRing: isDark ? "ring-[#C89B4B]/40" : "ring-[#B88940]/40",
  heading: isDark ? "text-white" : "text-[#102A34]",
  bodyText: isDark ? "text-slate-100" : "text-[#182026]",
  subText: isDark ? "text-slate-300" : "text-slate-600",
  muted: isDark ? "text-slate-400" : "text-slate-500",
  subtle: isDark ? "text-slate-500" : "text-slate-400",
  accentText: isDark ? "text-[#E5C17B]" : "text-[#9A6D1D]",
  eyebrow: "text-[#C89B4B]",
  primaryBtn:
    "bg-[#C89B4B] hover:bg-[#B88940] text-[#091217] font-semibold transition-colors",
  navActive: isDark
    ? "bg-[#C89B4B]/15 text-[#E5C17B] font-semibold border border-[#C89B4B]/30"
    : "bg-[#C89B4B]/15 text-[#102A34] font-semibold border border-[#C89B4B]/35",
  navIdle: isDark
    ? "text-slate-300 hover:bg-white/5 hover:text-white border border-transparent"
    : "text-slate-600 hover:bg-[#F3EFE6] hover:text-[#102A34] border border-transparent",
  border: isDark ? "border-white/10" : "border-[#DCD5C9]",
  divider: isDark ? "divide-white/5" : "divide-[#EAE4D9]",
  dividerStrong: isDark ? "divide-white/10" : "divide-[#DCD5C9]",
  card: isDark
    ? "bg-[#111c21] border-white/15"
    : "bg-white border-[#DCD5C9] shadow-sm",
  cardInset: isDark
    ? "bg-[#0b1215]/80 border-white/10"
    : "bg-[#FAF8F4] border-[#DCD5C9]",
  profileBtn: isDark
    ? "bg-[#111c21] hover:bg-white/5 border-white/10"
    : "bg-[#F6F4EF] hover:bg-[#ECE8DE] border-[#DCD5C9]",
  popover: isDark
    ? "bg-[#111c21] border-white/15 shadow-2xl"
    : "bg-white border-[#DCD5C9] shadow-xl",
  popoverItemHover: isDark ? "hover:bg-white/5" : "hover:bg-[#F6F4EF]",
  searchInput: isDark
    ? "bg-[#111c21] border-white/15 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-[#C89B4B]/40 focus:border-[#C89B4B]/60"
    : "bg-white border-[#DCD5C9] text-[#182026] placeholder:text-slate-400 focus:ring-2 focus:ring-[#C89B4B]/40 focus:border-[#C89B4B]",
  input: isDark
    ? "bg-[#0b1215] border-white/15 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-[#C89B4B]/40 focus:border-[#C89B4B]"
    : "bg-white border-[#DCD5C9] text-[#182026] placeholder:text-slate-400 focus:ring-2 focus:ring-[#C89B4B]/40 focus:border-[#C89B4B]",
  iconBtn: isDark
    ? "bg-[#111c21] hover:bg-white/10 text-[#E5C17B] border-white/15"
    : "bg-white hover:bg-[#F3EFE6] text-[#102A34] border-[#DCD5C9] shadow-sm",
  outlineBtn: isDark
    ? "bg-transparent hover:bg-white/10 text-slate-100 border-white/20"
    : "bg-white hover:bg-[#F3EFE6] text-[#102A34] border-[#DCD5C9]",
  accentOutlineBtn: isDark
    ? "border-[#C89B4B]/50 text-[#E5C17B] hover:bg-[#C89B4B]/10"
    : "border-[#C89B4B]/70 text-[#8A5F14] hover:bg-[#C89B4B]/15",
  rowHover: isDark ? "hover:bg-white/[0.03]" : "hover:bg-[#FAF8F4]",
  rowSelected: isDark ? "bg-[#C89B4B]/10" : "bg-[#C89B4B]/15",
  payMethodIdle: isDark
    ? "bg-[#0b1215] border-white/15 text-slate-300 hover:bg-white/5"
    : "bg-[#FAF8F4] border-[#DCD5C9] text-[#182026] hover:bg-[#F0ECE2]",
  payMethodActive: isDark
    ? "bg-[#C89B4B]/15 border-[#C89B4B] text-[#E5C17B]"
    : "bg-[#C89B4B]/15 border-[#C89B4B] text-[#102A34] font-semibold",
  lockBackdrop: isDark ? "bg-[#091217]/95" : "bg-[#F6F4EF]/95",
  modalCard: isDark
    ? "bg-[#111c21] border-white/15 shadow-2xl"
    : "bg-white border-[#DCD5C9] shadow-2xl",
  emeraldText: isDark ? "text-emerald-300" : "text-emerald-700",
  logoutHover: isDark ? "hover:bg-rose-500/10" : "hover:bg-rose-50",
  logoutText: isDark ? "text-rose-300" : "text-rose-700",
  checkLabel: isDark ? "text-slate-200" : "text-[#182026]",
  legendConfirmed: isDark
    ? "bg-[#564830] border-[#C89B4B]/50"
    : "bg-amber-200 border-amber-400",
  legendCheckedIn: isDark
    ? "bg-[#1A4D61] border-sky-400/40"
    : "bg-sky-200 border-sky-400",
  legendBlocked: isDark
    ? "bg-[#2B363B] border-white/15"
    : "bg-slate-300 border-slate-400",
});

// Sample past stays for testing Old Guest & VIP (3rd stay / $2,000+) rules
const sopheaRecord = INITIAL_RESERVATIONS.find((r) => r.guest === "Sophea Sok");
if (sopheaRecord && !INITIAL_RESERVATIONS.some((r) => r.id === "SBR-2026-0819")) {
  INITIAL_RESERVATIONS.push(
    {
      id: "SBR-2026-0819",
      guest: sopheaRecord.guest,
      email: sopheaRecord.email,
      phone: sopheaRecord.phone,
      room: "V-102",
      roomName: "Garden Pool Villa",
      checkIn: "2026-08-10",
      checkOut: "2026-08-12",
      nights: 2,
      guestsCount: 2,
      total: 340,
      paid: 357, // 340 + 10% tax (34) - 5% VIP discount (17)
      payment: "Paid",
      status: "Checked-Out",
      preferences: sopheaRecord.preferences || "Late checkout, fruit basket",
      notes: "Booked airport shuttle + couples spa.",
    },
    {
      id: "SBR-2026-0411",
      guest: sopheaRecord.guest,
      email: sopheaRecord.email,
      phone: sopheaRecord.phone,
      room: "D-301",
      roomName: "Deluxe Ocean Room",
      checkIn: "2026-05-02",
      checkOut: "2026-05-04",
      nights: 2,
      guestsCount: 2,
      total: 320,
      paid: 336, // 320 + 10% tax (32) - 5% VIP discount (16)
      payment: "Paid",
      status: "Checked-Out",
      preferences: sopheaRecord.preferences || "High floor",
      notes: "First stay at Sea Breeze Resort.",
    }
  );
}

const claireRecord = INITIAL_RESERVATIONS.find((r) => r.guest === "Claire Moreau");
if (claireRecord && !INITIAL_RESERVATIONS.some((r) => r.id === "SBR-2026-0904")) {
  INITIAL_RESERVATIONS.push({
    id: "SBR-2026-0904",
    guest: claireRecord.guest,
    email: claireRecord.email,
    phone: claireRecord.phone,
    room: "V-101",
    roomName: "Oceanfront Villa",
    checkIn: "2026-09-14",
    checkOut: "2026-09-17",
    nights: 3,
    guestsCount: 2,
    total: 980,
    paid: 1029, // 980 + 10% tax (98) - 5% VIP discount (49)
    payment: "Paid",
    status: "Checked-Out",
    preferences: claireRecord.preferences || "Sea view, sparkling water",
    notes: "Private sunset dinner on the beach.",
  });
}

export function getStayAlert(
  booking,
  todayISO = getTodayISO(),
  currentHour = new Date().getHours()
) {
  if (!booking) return null;

  if (booking.status === "Confirmed" && booking.checkIn < todayISO) {
    const daysLate = diffDaysISO(booking.checkIn, todayISO);
    const stayEnded = booking.checkOut && booking.checkOut <= todayISO;
    return {
      type: "overdue-checkin",
      isOverdue: true,
      severity: "rose",
      daysLate,
      label: `Missed Check-In (${daysLate}d)`,
      detail: stayEnded
        ? "Check-out date already passed — mark No-Show or cancel."
        : "Past check-in date — confirm arrival, reschedule, or mark No-Show.",
    };
  }

  if (booking.status === "Checked-In") {
    if (booking.checkOut < todayISO) {
      const daysLate = diffDaysISO(booking.checkOut, todayISO);
      return {
        type: "overdue-checkout",
        isOverdue: true,
        severity: "rose",
        daysLate,
        label: `Overdue Out (${daysLate}d)`,
        detail: "Still checked in past check-out date — extend stay or check out.",
      };
    }
    if (booking.checkOut === todayISO && currentHour >= 12) {
      return {
        type: "checkout-today",
        isOverdue: false,
        severity: "amber",
        daysLate: 0,
        label: "Late Check-Out",
        detail: "Past 12:00 PM check-out — add late fee, extend stay, or check out.",
      };
    }
  }

  return null;
}

export function getGuestKey(guest) {
  if (!guest) return "";
  return (
    (guest.email || "").trim().toLowerCase() ||
    (guest.phone || "").trim() ||
    (guest.guest || "").trim().toLowerCase()
  );
}

export function getGuestHistory(reservations, guest) {
  const targetKey = getGuestKey(guest);
  if (!targetKey) return [];

  return reservations
    .filter((r) => getGuestKey(r) === targetKey)
    .sort((a, b) => String(b.checkIn || "").localeCompare(String(a.checkIn || "")));
}

export function getGuestTier(reservations, guest) {
  const history = getGuestHistory(reservations, guest);
  const validStays = history.filter(
    (r) =>
      r.status !== "Cancelled" &&
      r.status !== "No-Show" &&
      r.status !== "Pending" &&
      r.status !== "Rejected"
  );
  const completedStays = history.filter((r) => r.status === "Checked-Out");

  const timesStayed = validStays.length;
  const completedCount = completedStays.length;
  const totalSpent = validStays.reduce((sum, r) => sum + Number(r.total || 0), 0);

  const isVipByStays = timesStayed >= 3;
  const isVipBySpend = totalSpent >= 2000;
  const isVip = isVipByStays || isVipBySpend;
  const isOldGuest = completedCount >= 1 || timesStayed >= 2;

  const staysProgress = Math.min(100, Math.round((timesStayed / 3) * 100));
  const spendProgress = Math.min(100, Math.round((totalSpent / 2000) * 100));

  let vipReason = "";
  if (isVipByStays && isVipBySpend) {
    vipReason = `${timesStayed} stays & $${totalSpent.toLocaleString()} spent`;
  } else if (isVipByStays) {
    vipReason = timesStayed === 3 ? "3rd stay reached" : `${timesStayed} stays reached`;
  } else if (isVipBySpend) {
    vipReason = `$2,000+ spent ($${totalSpent.toLocaleString()})`;
  }

  if (isVip) {
    return {
      label: "VIP",
      isOldGuest: true,
      timesStayed,
      completedCount,
      totalSpent,
      discountRate: 0.05,
      discountLabel: "VIP discount",
      vipReason,
      staysProgress: 100,
      spendProgress: 100,
    };
  }

  if (isOldGuest) {
    return {
      label: "Old Guest",
      isOldGuest: true,
      timesStayed,
      completedCount,
      totalSpent,
      discountRate: 0,
      discountLabel: "",
      vipReason: "",
      staysProgress,
      spendProgress,
    };
  }

  return {
    label: "New",
    isOldGuest: false,
    timesStayed,
    completedCount,
    totalSpent,
    discountRate: 0,
    discountLabel: "",
    vipReason: "",
    staysProgress,
    spendProgress,
  };
}

// Resort payment policy:
// - "PARTIAL_DEPOSIT": allow check-in once paid >= minDepositRate (default 30%)
// - "FULL_PAYMENT": require $0 balance before check-in
export const CHECK_IN_POLICY = {
  mode: "PARTIAL_DEPOSIT",
  minDepositRate: 0.3,
};

export function getBookingFinancials(booking, folios, reservations = []) {
  if (!booking) {
    return {
      subtotal: 0,
      tax: 0,
      discount: 0,
      discountRate: 0,
      tierLabel: null,
      netTotal: 0,
      paid: 0,
      balance: 0,
      paidPercent: 0,
      status: "Pending",
      isVoid: false,
    };
  }

  const totals = getFolioTotals(booking, folios);
  const subtotal = Number(totals?.subtotal ?? booking.total ?? 0);
  const tax = Number(totals?.tax ?? Math.round(subtotal * 0.1));
  const paid = Number(totals?.paid ?? booking.paid ?? 0);

  const tier =
    typeof getGuestTier === "function" && reservations.length > 0
      ? getGuestTier(reservations, booking)
      : { discountRate: 0, label: null };

  const discountRate = Number(tier?.discountRate || 0);
  const discount = Math.round(subtotal * discountRate);
  const isVoid =
    booking.status === "Cancelled" ||
    booking.status === "No-Show" ||
    booking.status === "Rejected";

  const netTotal = Math.max(0, subtotal + tax - discount);
  const balance = isVoid ? 0 : Math.max(0, netTotal - paid);
  const paidPercent =
    netTotal > 0 ? Math.min(100, Math.round((paid / netTotal) * 100)) : 100;

  let status = "Pending";
  if (!isVoid && balance <= 0 && netTotal > 0) status = "Paid";
  else if (paid > 0) status = "Partial";

  return {
    subtotal,
    tax,
    discount,
    discountRate,
    tierLabel: tier?.label || null,
    netTotal,
    paid,
    balance,
    paidPercent,
    status,
    isVoid,
  };
}

export function checkInPaymentGate(financials, policy = CHECK_IN_POLICY) {
  if (!financials) {
    return {
      allowed: false,
      tier: "blocked",
      reason: "Unable to verify payment status.",
      minRequired: 0,
      shortfall: 0,
    };
  }

  if (financials.balance <= 0) {
    return {
      allowed: true,
      tier: "full",
      message: "Paid in full ($0 due).",
      minRequired: financials.netTotal,
      shortfall: 0,
    };
  }

  if (policy.mode === "FULL_PAYMENT") {
    return {
      allowed: false,
      tier: "blocked",
      reason: `Full payment required before check-in ($${financials.balance} due).`,
      minRequired: financials.netTotal,
      shortfall: financials.balance,
    };
  }

  const minRequired = Math.ceil(financials.netTotal * policy.minDepositRate);
  if (financials.paid >= minRequired) {
    return {
      allowed: true,
      tier: "partial",
      message: `Deposit verified (${financials.paidPercent}% paid) · $${financials.balance} due at check-out.`,
      minRequired,
      shortfall: 0,
    };
  }

  const pct = Math.round(policy.minDepositRate * 100);
  const shortfall = Math.max(0, minRequired - financials.paid);
  return {
    allowed: false,
    tier: "blocked",
    reason: `At least ${pct}% deposit ($${minRequired}) required before check-in. Collect $${shortfall} more in Billing.`,
    minRequired,
    shortfall,
  };
}

export function checkOutPaymentGate(financials) {
  if (!financials || financials.balance > 0) {
    const due = financials?.balance ?? 0;
    return {
      allowed: false,
      reason: `Cannot check out — $${due} balance must be settled in Billing first.`,
      shortfall: due,
    };
  }
  return {
    allowed: true,
    message: "Paid in full ($0 due) — ready to check out.",
    shortfall: 0,
  };
}

/**
 * Initial notification feed shared between the left sidebar badge and NotificationsView.
 * Replace with live backend alerts when connected to the Laravel API.
 */
export const INITIAL_NOTIFICATIONS = [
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
