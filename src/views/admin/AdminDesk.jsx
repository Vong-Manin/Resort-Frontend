"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowLeftRight,
  BedDouble,
  BellRing,
  CalendarDays,
  CalendarRange,
  LayoutDashboard,
  Lock,
  LogOut,
  Moon,
  MoreVertical,
  Plus,
  Receipt,
  Save,
  Search,
  StickyNote,
  Sun,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";
import {
  StyledSelect,
  Tooltip,
  KhmerDivider,
  KhmerPkaChanBackdrop,
} from "../../components/common/UIPrimitives";
import {
  NAV_ITEMS,
  INITIAL_RESERVATIONS,
  INITIAL_HOUSEKEEPING,
  INITIAL_REQUESTS,
  INITIAL_ACTIVITIES,
  INITIAL_FOLIOS,
  CHECK_IN_POLICY,
  addDaysISO,
  buildInitialChecklists,
  checkInPaymentGate,
  checkOutPaymentGate,
  getBookingFinancials,
  getFolioTotals,
  getGuestKey,
  getGuestTier,
  getStayAlert,
  getThemeTokens,
  getTodayISO,
} from "./frontDeskData";
import { ModalWrapper, InputField } from "./FrontDeskUI";
import ResolveStayModal from "./ResolveStayModal";
import ReservationDetailModal from "./ReservationDetailModal";
import CheckInModal from "./CheckInModal";
import DashboardView from "./sections/DashboardView";
import ReservationsView from "./sections/ReservationsView";
import ArrivalsView from "./sections/ArrivalsView";
import CalendarView from "./sections/CalendarView";
import GuestsView from "./sections/GuestsView";
import BillingView from "./sections/BillingView";
import HousekeepingView from "./sections/HousekeepingView";
import GuestServicesView from "./sections/GuestServicesView";
import WalkInBookingModal from "./WalkInBookingModal";

const NAV_ICONS = {
  Dashboard: LayoutDashboard,
  Reservations: CalendarDays,
  "Arrivals & Departures": ArrowLeftRight,
  "Room Calendar": CalendarRange,
  Guests: Users,
  Billing: Receipt,
  Housekeeping: BedDouble,
  "Guest Services": BellRing,
};

const INITIAL_NOTES = [
  {
    id: 1,
    time: "08:15 AM",
    author: "Morning Shift",
    text: "V-101 guest is arriving early before 11:00 AM (VIP returning guest).",
  },
  {
    id: 2,
    time: "09:40 AM",
    author: "Morning Shift",
    text: "S-201 needs an extra AC check before guest check-in.",
  },
];

export function AdminDesk({ currentUser, onSignOut, theme, onToggleTheme, lang = "en" }) {
  const [isDark, setIsDark] = useState(true);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [billingReturnTo, setBillingReturnTo] = useState(null);
  const [autoOpenAdId, setAutoOpenAdId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [todayFormatted, setTodayFormatted] = useState("");

  useEffect(() => {
    if (typeof theme === "string") {
      setIsDark(theme === "dark");
      return;
    }
    try {
      const saved = localStorage.getItem("sb_frontdesk_theme");
      if (saved === "light") setIsDark(false);
      else if (saved === "dark") setIsDark(true);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    setTodayFormatted(
      new Date()
        .toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })
        .toUpperCase()
    );
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    try {
      localStorage.setItem("sb_frontdesk_theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    if (onToggleTheme) onToggleTheme(next ? "dark" : "light");
  };

  const t = getThemeTokens(isDark);

  const [reservations, setReservations] = useState(INITIAL_RESERVATIONS);
  const [housekeeping, setHousekeeping] = useState(INITIAL_HOUSEKEEPING);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [activities] = useState(INITIAL_ACTIVITIES);

  // Global shift handover notes (accessible from top nav bar on any page)
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [newNote, setNewNote] = useState("");
  const [showNotesPopover, setShowNotesPopover] = useState(false);

  useEffect(() => {
    if (!showNotesPopover) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") setShowNotesPopover(false);
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [showNotesPopover]);

  const [resFilter, setResFilter] = useState("All");
  const [adFilter, setAdFilter] = useState("Arrivals");
  const [selectedAdId, setSelectedAdId] = useState(INITIAL_RESERVATIONS[0].id);
  const [checklistsById, setChecklistsById] = useState(() =>
    buildInitialChecklists(INITIAL_RESERVATIONS)
  );
  const [calendarMonthOffset, setCalendarMonthOffset] = useState(0);
  const [guestFilter, setGuestFilter] = useState("All guests");
  const [selectedGuestId, setSelectedGuestId] = useState(INITIAL_RESERVATIONS[0].id);
  const [guestSavedMsg, setGuestSavedMsg] = useState("");
  const [openGuestKey, setOpenGuestKey] = useState(null);
  const [selectedBillingId, setSelectedBillingId] = useState(INITIAL_RESERVATIONS[0].id);
  const [folios, setFolios] = useState(INITIAL_FOLIOS);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [showAddCharge, setShowAddCharge] = useState(false);
  const [newCharge, setNewCharge] = useState({ desc: "", qty: 1, amount: "" });
  const [hkFilter, setHkFilter] = useState("All rooms");
  const [reqFilter, setReqFilter] = useState("All");
  const [showLogRequest, setShowLogRequest] = useState(false);
  const [newRequest, setNewRequest] = useState({
    room: "",
    guest: "",
    priority: "Normal",
    text: "",
  });

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [newBooking, setNewBooking] = useState({
    guest: "",
    room: "",
    payment: "Pending",
    total: 450,
    email: "",
    phone: "",
  });
  const [resolvingBookingId, setResolvingBookingId] = useState(null);
  const [detailBookingId, setDetailBookingId] = useState(null);
  const [pendingCheckInRow, setPendingCheckInRow] = useState(null);
  const [pendingCheckOutRow, setPendingCheckOutRow] = useState(null);
  const [checkInModalRow, setCheckInModalRow] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isScreenLocked, setIsScreenLocked] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState("");
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  const staffName = currentUser?.name || "Rathana Keo";
  const staffRole = currentUser?.role || "Front Desk";
  const staffInitials = staffName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const calendarMonthLabel = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + calendarMonthOffset);
    return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }, [calendarMonthOffset]);

  // Keep payment status (Paid / Partial / Pending) synced with tax, extras, & VIP discount
  const syncedReservations = useMemo(
    () =>
      reservations.map((r) => {
        const fin = getBookingFinancials(r, folios, reservations);
        return r.payment === fin.status ? r : { ...r, payment: fin.status };
      }),
    [reservations, folios]
  );

  // Keep checklist paymentSettled synced with real balance due
  const syncedChecklistsById = useMemo(() => {
    const out = { ...checklistsById };
    syncedReservations.forEach((r) => {
      const fin = getBookingFinancials(r, folios, reservations);
      const base = out[r.id] || {
        idVerified: false,
        contactConfirmed: true,
        paymentSettled: fin.balance <= 0,
        keyIssued: r.status === "Checked-In",
      };
      out[r.id] = { ...base, paymentSettled: fin.balance <= 0 };
    });
    return out;
  }, [checklistsById, syncedReservations, folios, reservations]);

  const q = searchQuery.trim().toLowerCase();
  const matchesSearch = (text) => !q || String(text || "").toLowerCase().includes(q);

  const todayISO = getTodayISO();
  const inHouseStays = syncedReservations.filter((r) => r.status === "Checked-In");

  const arrivalsToday = syncedReservations.filter(
    (r) => r.status === "Confirmed" && r.checkIn === todayISO
  );
  const departuresToday = inHouseStays.filter((r) => r.checkOut === todayISO);

  const inHouseGuestsCount = inHouseStays.reduce(
    (sum, r) => sum + Number(r.guestsCount || 1),
    0
  );
  const openRequests = requests.filter((r) => r.status !== "Done");
  const urgentRequestCount = openRequests.filter((r) => r.priority === "Urgent").length;
  const overdueCount = syncedReservations.filter((r) => getStayAlert(r)?.isOverdue).length;

  const roomCounts = {
    available: housekeeping.filter((h) => h.status === "Ready").length,
    occupied: inHouseStays.length,
    dirty: housekeeping.filter(
      (h) => h.status === "Needs cleaning" || h.status === "In cleaning"
    ).length,
    outOfOrder: housekeeping.filter((h) => h.status === "Out of order").length,
  };

  const selectedAdGuest =
    syncedReservations.find((r) => r.id === selectedAdId) || syncedReservations[0];
  const selectedGuestProfile =
    syncedReservations.find((r) => r.id === selectedGuestId) || syncedReservations[0];
  const selectedBillingGuest =
    syncedReservations.find((r) => r.id === selectedBillingId) || syncedReservations[0];
  const resolvingBooking = resolvingBookingId
    ? syncedReservations.find((r) => r.id === resolvingBookingId)
    : null;
  const detailBooking = detailBookingId
    ? syncedReservations.find((r) => r.id === detailBookingId)
    : null;

  const freshPendingCheckIn = pendingCheckInRow
    ? syncedReservations.find((r) => r.id === pendingCheckInRow.id) || pendingCheckInRow
    : null;
  const pendingCheckInFin = freshPendingCheckIn
    ? getBookingFinancials(freshPendingCheckIn, folios, reservations)
    : null;
  const pendingCheckInGate = pendingCheckInFin
    ? checkInPaymentGate(pendingCheckInFin, CHECK_IN_POLICY)
    : null;

  const freshPendingCheckOut = pendingCheckOutRow
    ? syncedReservations.find((r) => r.id === pendingCheckOutRow.id) || pendingCheckOutRow
    : null;
  const pendingCheckOutFin = freshPendingCheckOut
    ? getBookingFinancials(freshPendingCheckOut, folios, reservations)
    : null;

  const selectedAdFinancials = getBookingFinancials(
    selectedAdGuest,
    folios,
    reservations
  );
  const selectedAdBalance = selectedAdFinancials.balance;

  const activeChecklist = syncedChecklistsById[selectedAdGuest.id] || {
    idVerified: false,
    contactConfirmed: true,
    paymentSettled: selectedAdBalance <= 0,
    keyIssued: selectedAdGuest.status === "Checked-In",
  };

  const {
    items: activeFolioItems,
    subtotal: folioSubtotal,
    tax: folioTax,
    total: folioTotal,
    paid: paidSoFar,
    balance: folioBalance,
  } = getFolioTotals(selectedBillingGuest, folios);

  const checkInModalFin = checkInModalRow
    ? getBookingFinancials(checkInModalRow, folios, reservations)
    : null;

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setNotes((prev) => [
      { id: Date.now(), time: now, author: staffName, text: newNote.trim() },
      ...prev,
    ]);
    setNewNote("");
  };

  const handleDeleteNote = (id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const navBadgeClass = (count, isUrgent = false) =>
    `absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-mono-code font-bold flex items-center justify-center leading-none shadow-sm border ${
      isUrgent
        ? "bg-rose-500 text-white border-rose-600/20"
        : count > 0
        ? "bg-[#C89B4B] text-[#091217] border-[#B88940]/30"
        : isDark
        ? "bg-slate-700 text-slate-300 border-white/10"
        : "bg-slate-200 text-slate-600 border-slate-300/60"
    }`;

  const completeCheckIn = (id, checkInDetails = null) => {
    const target = reservations.find((r) => r.id === id);
    const fin = target ? getBookingFinancials(target, folios, reservations) : null;
    const isSettled = fin ? fin.balance <= 0 : false;

    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "Checked-In",
              ...(fin ? { payment: fin.status } : {}),
              ...(checkInDetails
                ? {
                    phone: checkInDetails.confirmedPhone || r.phone,
                    email: checkInDetails.confirmedEmail || r.email,
                    idType: checkInDetails.idType || r.idType,
                    idNumber: checkInDetails.idNumber || r.idNumber,
                    checkInDetails,
                  }
                : {}),
            }
          : r
      )
    );
    setChecklistsById((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {}),
        idVerified: checkInDetails ? true : Boolean(prev[id]?.idVerified),
        contactConfirmed: checkInDetails ? true : Boolean(prev[id]?.contactConfirmed),
        paymentSettled: isSettled,
        keyIssued: true,
      },
    }));
    setCheckInModalRow(null);
  };

  const requestCheckIn = (row) => {
    if (!row) return;
    const fin = getBookingFinancials(row, folios, reservations);
    const gate = checkInPaymentGate(fin, CHECK_IN_POLICY);
    if (!gate.allowed) {
      setPendingCheckInRow(row);
      return;
    }
    setCheckInModalRow(row);
  };

  const goToBilling = (booking, origin = activeNav) => {
    const fin = getBookingFinancials(booking, folios, reservations);
    setBillingReturnTo(origin);
    setSelectedBillingId(booking.id);
    setPaymentAmount(fin.balance > 0 ? String(fin.balance) : "");
    setPaymentMethod("Cash");
    setActiveNav("Billing");
  };

  const returnFromBillingToCheckIn = (booking) => {
    const target = booking || selectedBillingGuest;
    if (!target) return;
    setAdFilter("Arrivals");
    setSelectedAdId(target.id);
    setAutoOpenAdId(target.id);
    setBillingReturnTo(null);
    setActiveNav("Arrivals & Departures");
  };

  const openGuestProfile = (guestKey) => {
    setOpenGuestKey(guestKey);
    setActiveNav("Guests");
  };

  const openNewBookingForGuest = (guest) => {
    setNewBooking({
      guest: guest.guest || "",
      room: "",
      payment: "Pending",
      total: 450,
      email: guest.email || "",
      phone: guest.phone || "",
    });
    setShowBookingModal(true);
  };

  const handleCheckOut = (id) => {
    const target = reservations.find((r) => r.id === id);
    if (!target) return;
    const fin = getBookingFinancials(target, folios, reservations);
    const gate = checkOutPaymentGate(fin);
    if (!gate.allowed) {
      setPendingCheckOutRow(target);
      return;
    }
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: "Checked-Out", payment: fin.status } : r
      )
    );
    setHousekeeping((prev) =>
      prev.map((h) =>
        h.room === target.room
          ? { ...h, status: "Needs cleaning", detail: "Checked out · Just now" }
          : h
      )
    );
  };

  // --- Overdue Check-In / Check-Out Resolution Handlers ---
  const releaseRoomIfFree = (id, room) => {
    const stillOccupied = reservations.some(
      (r) => r.id !== id && r.room === room && r.status === "Checked-In"
    );
    if (stillOccupied) return;
    setHousekeeping((prev) =>
      prev.map((h) =>
        h.room === room && h.status !== "Out of order"
          ? { ...h, status: "Ready", detail: `Room released · ${getTodayISO()}` }
          : h
      )
    );
  };

  const handleMarkNoShow = (id, reason) => {
    const target = reservations.find((r) => r.id === id);
    const stamp = `Marked No-Show on ${getTodayISO()}${reason ? ` — ${reason}` : ""}`;
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "No-Show",
              notes: r.notes ? `${r.notes} | ${stamp}` : stamp,
            }
          : r
      )
    );
    if (target) releaseRoomIfFree(id, target.room);
  };

  const handleCancelBooking = (id, reason) => {
    const target = reservations.find((r) => r.id === id);
    const stamp = `Cancelled on ${getTodayISO()}${reason ? ` — ${reason}` : ""}`;
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "Cancelled",
              notes: r.notes ? `${r.notes} | ${stamp}` : stamp,
            }
          : r
      )
    );
    if (target) releaseRoomIfFree(id, target.room);
  };

  const handleRescheduleBooking = (id, newCheckIn, newCheckOut, newNights) => {
    const stamp = `Rescheduled to ${newCheckIn} → ${newCheckOut}`;
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              checkIn: newCheckIn,
              checkOut: newCheckOut,
              nights: newNights,
              rescheduled: true,
              notes: r.notes ? `${r.notes} | ${stamp}` : stamp,
            }
          : r
      )
    );
  };

  const handleExtendStay = (id, extraNights, extraCharge) => {
    const target = reservations.find((r) => r.id === id);
    if (!target) return;

    const currentItems = getFolioTotals(target, folios).items;
    const nextItems = [
      ...currentItems,
      {
        id: Date.now(),
        desc: `Extended stay (${extraNights} extra night${extraNights > 1 ? "s" : ""})`,
        qty: extraNights,
        amount: extraCharge,
      },
    ];
    const nextFolios = { ...folios, [id]: nextItems };
    const nextTarget = {
      ...target,
      checkOut: addDaysISO(target.checkOut, extraNights),
      nights: Number(target.nights || 1) + extraNights,
      total: Number(target.total || 0) + extraCharge,
      notes: target.notes
        ? `${target.notes} | Extended +${extraNights} night(s)`
        : `Extended +${extraNights} night(s)`,
    };

    const fin = getBookingFinancials(nextTarget, nextFolios, reservations);
    nextTarget.payment = fin.status;

    setFolios(nextFolios);
    setReservations((prev) => prev.map((r) => (r.id === id ? nextTarget : r)));
    setChecklistsById((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {
          idVerified: false,
          contactConfirmed: true,
          paymentSettled: fin.balance <= 0,
          keyIssued: nextTarget.status === "Checked-In",
        }),
        paymentSettled: fin.balance <= 0,
      },
    }));
  };

  const handleLateFeeCheckOut = (id, feeAmount, shouldCheckOut) => {
    const target = reservations.find((r) => r.id === id);
    if (!target) return;

    let nextFolios = folios;
    if (feeAmount > 0) {
      const currentItems = getFolioTotals(target, folios).items;
      nextFolios = {
        ...folios,
        [id]: [
          ...currentItems,
          {
            id: Date.now(),
            desc: "Late check-out fee",
            qty: 1,
            amount: feeAmount,
          },
        ],
      };
    }

    const updatedTarget = {
      ...target,
      total: Number(target.total || 0) + feeAmount,
      notes:
        feeAmount > 0
          ? target.notes
            ? `${target.notes} | Late check-out fee $${feeAmount}`
            : `Late check-out fee $${feeAmount}`
          : target.notes,
    };

    const fin = getBookingFinancials(updatedTarget, nextFolios, reservations);
    const canCheckOutNow = shouldCheckOut && checkOutPaymentGate(fin).allowed;

    updatedTarget.payment = fin.status;
    if (canCheckOutNow) updatedTarget.status = "Checked-Out";

    setFolios(nextFolios);
    setReservations((prev) => prev.map((r) => (r.id === id ? updatedTarget : r)));
    setChecklistsById((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {
          idVerified: false,
          contactConfirmed: true,
          paymentSettled: fin.balance <= 0,
          keyIssued: updatedTarget.status === "Checked-In",
        }),
        paymentSettled: fin.balance <= 0,
      },
    }));

    if (canCheckOutNow) {
      setHousekeeping((prev) =>
        prev.map((h) =>
          h.room === target.room
            ? { ...h, status: "Needs cleaning", detail: "Late check-out · Just now" }
            : h
        )
      );
    } else if (shouldCheckOut) {
      setPendingCheckOutRow(updatedTarget);
    }
  };

  const handleCreateBooking = (e) => {
    e.preventDefault();
    if (!newBooking.guest.trim() || !newBooking.room.trim()) return;
    const id = `SBR-2026-${Math.floor(1050 + Math.random() * 900)}`;
    const totalNum = Number(newBooking.total) || 450;
    const todayISO = getTodayISO();

    const existingGuest = reservations.find(
      (r) => r.guest.trim().toLowerCase() === newBooking.guest.trim().toLowerCase()
    );

    const draft = {
      id,
      guest: newBooking.guest.trim(),
      email: newBooking.email?.trim() || existingGuest?.email || "",
      phone: newBooking.phone?.trim() || existingGuest?.phone || "",
      room: newBooking.room.trim().toUpperCase(),
      roomName: "Coastal Suite",
      checkIn: todayISO,
      checkOut: addDaysISO(todayISO, 2),
      nights: 2,
      guestsCount: 2,
      total: totalNum,
      paid: 0,
      payment: "Pending",
      status: "Confirmed",
      preferences: existingGuest?.preferences || "",
      notes: "Walk-in booking created at Front Desk.",
    };

    const baseFin = getBookingFinancials(draft, folios, reservations);
    const paidAmount =
      newBooking.payment === "Paid"
        ? baseFin.netTotal
        : newBooking.payment === "Partial"
        ? Math.ceil(baseFin.netTotal * CHECK_IN_POLICY.minDepositRate)
        : 0;

    const finalFin = getBookingFinancials(
      { ...draft, paid: paidAmount },
      folios,
      reservations
    );

    const created = {
      ...draft,
      paid: paidAmount,
      payment: finalFin.status,
    };

    setReservations((prev) => [created, ...prev]);
    setChecklistsById((prev) => ({
      ...prev,
      [id]: {
        idVerified: false,
        contactConfirmed: Boolean(created.phone),
        paymentSettled: finalFin.balance <= 0,
        keyIssued: false,
      },
    }));
    setNewBooking({ guest: "", room: "", payment: "Pending", total: 450, email: "", phone: "" });
    setShowBookingModal(false);
  };

  const handleSaveWalkInBooking = (booking) => {
    const id = booking.id || `SBR-2026-${Math.floor(1050 + Math.random() * 900)}`;
    const existingGuest = reservations.find(
      (r) => r.guest.trim().toLowerCase() === booking.guest.trim().toLowerCase()
    );

    const subtotal = Number(booking.total) || 0;
    const paidAmount = Math.max(0, Number(booking.paid) || 0);
    const requestedStatus = booking.status === "Checked In" ? "Checked-In" : "Confirmed";

    const draft = {
      id,
      guest: booking.guest.trim(),
      email: booking.email?.trim() || existingGuest?.email || "",
      phone: booking.phone?.trim() || existingGuest?.phone || "",
      ...(booking.idType ? { idType: booking.idType } : {}),
      ...(booking.idNumber ? { idNumber: booking.idNumber } : {}),
      room: booking.room,
      roomName: booking.roomName || "Coastal Suite",
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      nights: booking.nights,
      guestsCount: (Number(booking.adults) || 1) + (Number(booking.children) || 0),
      total: subtotal,
      paid: paidAmount,
      payment: "Pending",
      status: requestedStatus,
      preferences: existingGuest?.preferences || "",
      notes: booking.notes || "Walk-in booking created at Front Desk.",
    };

    const fin = getBookingFinancials(draft, folios, reservations);
    const gate = checkInPaymentGate(fin, CHECK_IN_POLICY);
    const finalStatus =
      requestedStatus === "Checked-In" && !gate.allowed ? "Confirmed" : requestedStatus;

    const created = {
      ...draft,
      payment: fin.status,
      status: finalStatus,
    };

    setReservations((prev) => [created, ...prev]);

    setChecklistsById((prev) => ({
      ...prev,
      [id]: {
        idVerified: Boolean(booking.idNumber),
        contactConfirmed: Boolean(created.phone),
        paymentSettled: fin.balance <= 0,
        keyIssued: finalStatus === "Checked-In",
      },
    }));

    setShowBookingModal(false);

    if (requestedStatus === "Checked-In" && !gate.allowed) {
      setPendingCheckInRow(created);
    }
  };

  const handleUpdateHousekeeping = (room, nextStatus, nextDetail) => {
    setHousekeeping((prev) =>
      prev.map((h) =>
        h.room === room ? { ...h, status: nextStatus, detail: nextDetail } : h
      )
    );
  };

  const handleUpdateRequestStatus = (id, nextStatus) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status: nextStatus } : req))
    );
  };

  const handleAddRequest = (e) => {
    e.preventDefault();
    if (!newRequest.room.trim() || !newRequest.text.trim()) return;
    setRequests((prev) => [
      {
        id: `REQ-${Date.now()}`,
        room: newRequest.room.trim().toUpperCase(),
        guest: newRequest.guest.trim() || "In-house Guest",
        time: "Just now",
        priority: newRequest.priority,
        status: "New",
        text: newRequest.text.trim(),
      },
      ...prev,
    ]);
    setNewRequest({ room: "", guest: "", priority: "Normal", text: "" });
    setShowLogRequest(false);
  };

  const handleRecordPayment = () => {
    if (paymentMethod === "Charge to room") return;
    const amt = Number(paymentAmount);
    if (!amt || amt <= 0) return;

    const nextPaid = Number(selectedBillingGuest.paid || 0) + amt;
    const fin = getBookingFinancials(
      { ...selectedBillingGuest, paid: nextPaid },
      folios,
      reservations
    );
    const settled = fin.balance <= 0;

    setReservations((prev) =>
      prev.map((r) =>
        r.id !== selectedBillingGuest.id
          ? r
          : { ...r, paid: nextPaid, payment: fin.status }
      )
    );
    setChecklistsById((prev) => ({
      ...prev,
      [selectedBillingGuest.id]: {
        ...(prev[selectedBillingGuest.id] || {
          idVerified: false,
          contactConfirmed: true,
          paymentSettled: settled,
          keyIssued: false,
        }),
        paymentSettled: settled,
      },
    }));
    setPaymentAmount("");
  };

  const handleAddFolioCharge = (e) => {
    e.preventDefault();
    const amt = Number(newCharge.amount);
    if (!newCharge.desc.trim() || !amt) return;

    const nextItems = [
      ...activeFolioItems,
      {
        id: Date.now(),
        desc: newCharge.desc.trim(),
        qty: Number(newCharge.qty) || 1,
        amount: amt,
      },
    ];
    const nextFolios = {
      ...folios,
      [selectedBillingGuest.id]: nextItems,
    };

    const fin = getBookingFinancials(
      selectedBillingGuest,
      nextFolios,
      reservations
    );
    const settled = fin.balance <= 0;

    setFolios(nextFolios);
    setReservations((prev) =>
      prev.map((r) =>
        r.id === selectedBillingGuest.id ? { ...r, payment: fin.status } : r
      )
    );
    setChecklistsById((prev) => ({
      ...prev,
      [selectedBillingGuest.id]: {
        ...(prev[selectedBillingGuest.id] || {
          idVerified: false,
          contactConfirmed: true,
          paymentSettled: settled,
          keyIssued: false,
        }),
        paymentSettled: settled,
      },
    }));
    setNewCharge({ desc: "", qty: 1, amount: "" });
    setShowAddCharge(false);
  };

  const handleUpdateGuestField = (field, value) => {
    if (!selectedGuestProfile) return;
    const targetKey = getGuestKey(selectedGuestProfile);
    setReservations((prev) =>
      prev.map((r) => (getGuestKey(r) === targetKey ? { ...r, [field]: value } : r))
    );
  };

  const toggleChecklistItem = (key, checked) => {
    setChecklistsById((prev) => ({
      ...prev,
      [selectedAdGuest.id]: {
        ...activeChecklist,
        [key]: checked,
      },
    }));
  };

  return (
    <div
      lang={lang}
      style={{ colorScheme: isDark ? "dark" : "light" }}
      className={`min-h-screen flex font-sans-resort overflow-x-clip-safe relative transition-colors duration-200 ${
        lang === "km" ? "font-kh" : ""
      } ${t.page}`}
    >
      {/* LEFT SIDEBAR */}
      <aside
        className={`w-72 shrink-0 border-r flex flex-col justify-between sticky top-0 h-screen transition-colors duration-200 print:hidden ${t.sidebar}`}
      >
        <div>
          <div className="px-5 pt-7 pb-8 flex items-center gap-3">
            <img
              src="/logo.svg"
              alt="Sea Breeze Resort"
              className="h-9 w-9 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h1
                className={`font-luxury font-semibold text-xl leading-tight tracking-wide truncate ${t.heading}`}
              >
                Sea Breeze
              </h1>
              <p
                className={`text-[10px] font-bold tracking-[0.22em] uppercase mt-0.5 whitespace-nowrap ${t.eyebrow}`}
              >
                Front Desk Portal
              </p>
            </div>
          </div>

          <nav className="px-3.5 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const NavIcon = NAV_ICONS[item];
              const isActive = activeNav === item;
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => setActiveNav(item)}
                  className={`w-full flex items-center gap-3.5 text-left px-4 py-3 rounded-xl text-[15px] transition-colors ${
                    isActive ? t.navActive : t.navIdle
                  }`}
                >
                  {NavIcon && (
                    <NavIcon
                      className={`w-5 h-5 shrink-0 ${
                        isActive ? t.accentText : t.muted
                      }`}
                    />
                  )}
                  <span className="truncate flex-1">{item}</span>
                  {item === "Reservations" && overdueCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500 text-white shrink-0">
                      {overdueCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className={`p-4 border-t relative ${t.border}`}>
          {showProfileMenu && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowProfileMenu(false)} />
              <div
                className={`absolute bottom-20 left-4 w-64 border rounded-2xl p-3 z-40 ${t.popover}`}
              >
                <div className={`flex items-center gap-3 pb-3 mb-2 border-b px-1 ${t.border}`}>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#D4AF72] to-[#B88940] text-[#091217] font-bold text-xs flex items-center justify-center shrink-0">
                    {staffInitials}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${t.heading}`}>{staffName}</p>
                    <p className={`text-[11px] truncate ${t.muted}`}>
                      {staffRole} · on shift since 08:00
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowProfileMenu(false)}
                  className={`w-full flex items-start gap-2.5 text-left px-3 py-2 rounded-xl transition-colors ${t.popoverItemHover}`}
                >
                  <User className={`w-4 h-4 mt-0.5 shrink-0 ${t.muted}`} />
                  <div>
                    <p className={`text-sm font-medium ${t.heading}`}>My profile</p>
                    <p className={`text-[11px] ${t.muted}`}>Name, password and 2-step code</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowNotesPopover(false);
                    setIsScreenLocked(true);
                  }}
                  className={`w-full flex items-start gap-2.5 text-left px-3 py-2 rounded-xl transition-colors ${t.popoverItemHover}`}
                >
                  <Lock className={`w-4 h-4 mt-0.5 shrink-0 ${t.eyebrow}`} />
                  <div>
                    <p className={`text-sm font-medium ${t.heading}`}>Lock screen</p>
                    <p className={`text-[11px] ${t.muted}`}>Pause here and keep your work</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowNotesPopover(false);
                    setShowSignOutModal(true);
                  }}
                  className={`w-full flex items-start gap-2.5 text-left px-3 py-2 rounded-xl transition-colors mt-1 ${t.logoutHover}`}
                >
                  <LogOut className={`w-4 h-4 mt-0.5 shrink-0 ${t.logoutText}`} />
                  <div>
                    <p className={`text-sm font-semibold ${t.logoutText}`}>Sign out</p>
                    <p className={`text-[11px] ${t.muted}`}>End your shift</p>
                  </div>
                </button>
              </div>
            </>
          )}

          <Tooltip label="Account & shift options" position="top" align="left">
            <button
              type="button"
              onClick={() => {
                setShowNotesPopover(false);
                setShowProfileMenu((v) => !v);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between ${t.profileBtn}`}
            >
              <div className="min-w-0">
                <p className={`text-sm font-semibold truncate ${t.heading}`}>{staffName}</p>
                <p className={`text-xs mt-0.5 ${t.muted}`}>{staffRole}</p>
              </div>
              <MoreVertical className={`w-4 h-4 shrink-0 ${t.muted}`} />
            </button>
          </Tooltip>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-y-auto">
        <header className="relative z-20 flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-7 print:hidden">
          <div>
            <h2
              className={`font-luxury font-semibold text-3xl sm:text-4xl tracking-tight leading-tight ${t.heading}`}
            >
              {activeNav}
            </h2>
            <p className={`text-xs font-medium tracking-[0.18em] mt-1 ${t.muted}`}>
              {todayFormatted || "TODAY"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${t.muted}`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest, room or booking"
                className={`w-56 sm:w-64 lg:w-72 h-11 border rounded-xl pl-10 pr-4 text-sm outline-none transition-colors ${t.searchInput}`}
              />
            </div>

            {/* Guest Requests Icon Button -> navigates to Guest Services */}
            <Tooltip
              label={
                openRequests.length === 0
                  ? "0 guest requests — Open Guest Services"
                  : urgentRequestCount > 0
                  ? `${openRequests.length} guest requests (${urgentRequestCount} urgent) — Open Guest Services`
                  : `${openRequests.length} guest requests — Open Guest Services`
              }
              position="bottom"
              align="right"
            >
              <button
                type="button"
                onClick={() => {
                  setShowNotesPopover(false);
                  setActiveNav("Guest Services");
                }}
                aria-label={`Guest requests: ${openRequests.length}`}
                className={`relative w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  activeNav === "Guest Services"
                    ? "border-[#C89B4B] ring-1 ring-[#C89B4B]/40 " + t.iconBtn
                    : t.iconBtn
                }`}
              >
                <BellRing className="w-4 h-4" />
                <span className={navBadgeClass(openRequests.length, urgentRequestCount > 0)}>
                  {openRequests.length}
                </span>
              </button>
            </Tooltip>

            {/* Shift Handover Notes Icon Button + Popover */}
            <div className="relative">
              <Tooltip
                label={`Shift notes (${notes.length})`}
                position="bottom"
                align="right"
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowNotesPopover((v) => !v);
                  }}
                  aria-label={`Shift notes: ${notes.length}`}
                  aria-expanded={showNotesPopover}
                  className={`relative w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    showNotesPopover
                      ? "border-[#C89B4B] ring-1 ring-[#C89B4B]/40 " + t.iconBtn
                      : t.iconBtn
                  }`}
                >
                  <StickyNote className="w-4 h-4" />
                  <span className={navBadgeClass(notes.length, false)}>
                    {notes.length}
                  </span>
                </button>
              </Tooltip>

              {showNotesPopover && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setShowNotesPopover(false)}
                  />
                  <div
                    role="dialog"
                    aria-label="Shift handover notes"
                    className={`absolute right-0 top-14 w-80 sm:w-96 max-w-[calc(100vw-2rem)] border rounded-2xl p-4 z-40 shadow-2xl ${t.popover}`}
                  >
                    <div className={`flex items-center justify-between gap-2 pb-3 mb-3 border-b ${t.border}`}>
                      <div className="flex items-center gap-2 min-w-0">
                        <StickyNote className={`w-4 h-4 shrink-0 ${t.accentText}`} />
                        <h3 className={`font-luxury font-semibold text-xl truncate ${t.heading}`}>
                          Shift notes
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-mono-code font-semibold border ${
                            isDark
                              ? "bg-white/5 border-white/15 text-slate-300"
                              : "bg-[#F3EFE6] border-[#DCD5C9] text-slate-600"
                          }`}
                        >
                          {notes.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowNotesPopover(false)}
                        aria-label="Close shift notes"
                        className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${t.outlineBtn}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <form onSubmit={handleAddNote} className="flex gap-2 mb-3">
                      <input
                        type="text"
                        autoFocus
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Add a note for next shift..."
                        className={`flex-1 min-w-0 h-10 border rounded-xl px-3 text-sm outline-none ${t.input}`}
                      />
                      <button
                        type="submit"
                        disabled={!newNote.trim()}
                        className={`h-10 px-3.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${t.primaryBtn}`}
                      >
                        <Save className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </form>

                    {notes.length === 0 ? (
                      <p className={`text-xs py-6 text-center ${t.muted}`}>
                        No shift notes yet. Add one above for the next shift.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                        {notes.map((note) => (
                          <div
                            key={note.id}
                            className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 ${t.cardInset}`}
                          >
                            <div className="min-w-0">
                              <p className={`text-xs sm:text-sm leading-relaxed break-words ${t.bodyText}`}>
                                {note.text}
                              </p>
                              <p className={`text-[11px] mt-1 ${t.muted}`}>
                                {note.author} · {note.time}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteNote(note.id)}
                              aria-label="Delete note"
                              className={`p-1.5 rounded-lg shrink-0 transition-colors cursor-pointer ${t.muted} hover:text-rose-500 hover:bg-rose-500/10`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <Tooltip
              label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              position="bottom"
              align="right"
            >
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${t.iconBtn}`}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </Tooltip>

            <Tooltip label="Create walk-in booking" position="bottom" align="right">
              <button
                type="button"
                onClick={() => {
                  setShowNotesPopover(false);
                  setNewBooking({
                    guest: "",
                    room: "",
                    payment: "Pending",
                    total: 450,
                    email: "",
                    phone: "",
                  });
                  setShowBookingModal(true);
                }}
                className={`inline-flex items-center gap-1.5 h-11 text-sm px-5 rounded-xl whitespace-nowrap cursor-pointer ${t.primaryBtn}`}
              >
                <Plus className="w-4 h-4" />
                New booking
              </button>
            </Tooltip>
          </div>
        </header>

        <div key={activeNav} className="dash-enter">
          {activeNav === "Dashboard" && (
            <DashboardView
              arrivalsToday={arrivalsToday}
              departuresToday={departuresToday}
              inHouseGuestsCount={inHouseGuestsCount}
              openRequests={openRequests}
              roomCounts={roomCounts}
              housekeeping={housekeeping}
              matchesSearch={matchesSearch}
              goToBilling={goToBilling}
              requestCheckIn={requestCheckIn}
              handleCheckOut={handleCheckOut}
              setActiveNav={setActiveNav}
              setAdFilter={setAdFilter}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Reservations" && (
            <ReservationsView
              reservations={syncedReservations}
              resFilter={resFilter}
              setResFilter={setResFilter}
              matchesSearch={matchesSearch}
              onSelectBooking={(id) => setDetailBookingId(id)}
              onOpenGuestHistory={openGuestProfile}
              onResolveBooking={(row) => setResolvingBookingId(row.id)}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Arrivals & Departures" && (
            <ArrivalsView
              reservations={syncedReservations}
              adFilter={adFilter}
              setAdFilter={setAdFilter}
              selectedAdGuest={selectedAdGuest}
              setSelectedAdId={setSelectedAdId}
              autoOpenAdId={autoOpenAdId}
              onAutoOpenHandled={() => setAutoOpenAdId(null)}
              activeChecklist={activeChecklist}
              toggleChecklistItem={toggleChecklistItem}
              selectedAdBalance={selectedAdBalance}
              checklistsById={syncedChecklistsById}
              folios={folios}
              staffName={staffName}
              requestCheckIn={requestCheckIn}
              onDirectCheckIn={(id, details) => completeCheckIn(id, details)}
              handleCheckOut={handleCheckOut}
              goToBilling={(b) => goToBilling(b, "Arrivals & Departures")}
              matchesSearch={matchesSearch}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Room Calendar" && (
            <CalendarView
              reservations={syncedReservations}
              housekeeping={housekeeping}
              calendarMonthLabel={calendarMonthLabel}
              calendarMonthOffset={calendarMonthOffset}
              setCalendarMonthOffset={setCalendarMonthOffset}
              matchesSearch={matchesSearch}
              onSelectBooking={(id) => setDetailBookingId(id)}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Guests" && (
            <GuestsView
              reservations={syncedReservations}
              guestFilter={guestFilter}
              setGuestFilter={setGuestFilter}
              selectedGuestProfile={selectedGuestProfile}
              setSelectedGuestId={setSelectedGuestId}
              guestSavedMsg={guestSavedMsg}
              setGuestSavedMsg={setGuestSavedMsg}
              handleUpdateGuestField={handleUpdateGuestField}
              matchesSearch={matchesSearch}
              initialOpenGuestKey={openGuestKey}
              onAutoOpenHandled={() => setOpenGuestKey(null)}
              onViewFolio={(booking) => goToBilling(booking, "Guests")}
              onNewBooking={openNewBookingForGuest}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Billing" && (
            <BillingView
              reservations={syncedReservations}
              folios={folios}
              selectedBillingGuest={selectedBillingGuest}
              setSelectedBillingId={setSelectedBillingId}
              activeFolioItems={activeFolioItems}
              folioSubtotal={folioSubtotal}
              folioTax={folioTax}
              paidSoFar={paidSoFar}
              folioBalance={folioBalance}
              showAddCharge={showAddCharge}
              setShowAddCharge={setShowAddCharge}
              newCharge={newCharge}
              setNewCharge={setNewCharge}
              handleAddFolioCharge={handleAddFolioCharge}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              paymentAmount={paymentAmount}
              setPaymentAmount={setPaymentAmount}
              handleRecordPayment={handleRecordPayment}
              financials={getBookingFinancials(selectedBillingGuest, folios, reservations)}
              policy={CHECK_IN_POLICY}
              billingReturnTo={billingReturnTo}
              onBackFromBilling={() => {
                const dest = billingReturnTo || "Arrivals & Departures";
                setBillingReturnTo(null);
                if (dest === "Arrivals & Departures") {
                  setSelectedAdId(selectedBillingGuest.id);
                  setAutoOpenAdId(selectedBillingGuest.id);
                } else if (dest === "Guests") {
                  setOpenGuestKey(getGuestKey(selectedBillingGuest));
                }
                setActiveNav(dest);
              }}
              onProceedToCheckIn={returnFromBillingToCheckIn}
              onProceedToCheckOut={(booking) => handleCheckOut(booking.id)}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Housekeeping" && (
            <HousekeepingView
              housekeeping={housekeeping}
              hkFilter={hkFilter}
              setHkFilter={setHkFilter}
              handleUpdateHousekeeping={handleUpdateHousekeeping}
              matchesSearch={matchesSearch}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Guest Services" && (
            <GuestServicesView
              requests={requests}
              activities={activities}
              reqFilter={reqFilter}
              setReqFilter={setReqFilter}
              setShowLogRequest={setShowLogRequest}
              handleUpdateRequestStatus={handleUpdateRequestStatus}
              matchesSearch={matchesSearch}
              isDark={isDark}
              t={t}
            />
          )}
        </div>
      </main>

      {/* RESOLVE MISSED CHECK-IN / OVERDUE CHECK-OUT MODAL */}
      {resolvingBooking && (
        <ResolveStayModal
          booking={resolvingBooking}
          alert={getStayAlert(resolvingBooking)}
          folioBalance={getBookingFinancials(resolvingBooking, folios, reservations).balance}
          onClose={() => setResolvingBookingId(null)}
          onMarkNoShow={handleMarkNoShow}
          onCancelBooking={handleCancelBooking}
          onReschedule={handleRescheduleBooking}
          onCheckInNow={requestCheckIn}
          onExtendStay={handleExtendStay}
          onLateFeeCheckOut={handleLateFeeCheckOut}
          onCheckOutNow={handleCheckOut}
          onGoToBilling={goToBilling}
          isDark={isDark}
          t={t}
        />
      )}

      {/* BOOKING DETAIL MODAL */}
      {detailBooking && (
        <ReservationDetailModal
          booking={detailBooking}
          alert={getStayAlert(detailBooking)}
          tier={getGuestTier(syncedReservations, detailBooking)}
          folioTotals={getFolioTotals(detailBooking, folios)}
          financials={getBookingFinancials(detailBooking, folios, reservations)}
          policy={CHECK_IN_POLICY}
          onClose={() => setDetailBookingId(null)}
          onOpenChecklist={(booking) => {
            setAdFilter(booking.status === "Checked-In" ? "Departures" : "Arrivals");
            setSelectedAdId(booking.id);
            setDetailBookingId(null);
            setActiveNav("Arrivals & Departures");
          }}
          onOpenGuestHistory={(guestKey) => {
            setDetailBookingId(null);
            openGuestProfile(guestKey);
          }}
          onGoToBilling={(booking) => {
            setDetailBookingId(null);
            goToBilling(booking);
          }}
          onResolveBooking={(booking) => {
            setDetailBookingId(null);
            setResolvingBookingId(booking.id);
          }}
          onCheckIn={(booking) => {
            setDetailBookingId(null);
            requestCheckIn(booking);
          }}
          onCheckOut={(id) => {
            setDetailBookingId(null);
            handleCheckOut(id);
          }}
          isDark={isDark}
          t={t}
        />
      )}

      {/* BLOCKED CHECK-IN MODAL (below minimum deposit or full payment required) */}
      {freshPendingCheckIn && pendingCheckInFin && pendingCheckInGate && (
        <ModalWrapper
          title="Payment required before check-in"
          onClose={() => setPendingCheckInRow(null)}
          t={t}
        >
          <div className="space-y-4">
            <p className={`text-sm leading-relaxed ${t.subText}`}>
              <strong className={t.heading}>{freshPendingCheckIn.guest}</strong> (
              <span className={`font-mono-code ${t.accentText}`}>
                {freshPendingCheckIn.room}
              </span>
              ) is currently <strong>{pendingCheckInFin.status}</strong> (
              <span className="font-mono-code">
                ${pendingCheckInFin.paid} / ${pendingCheckInFin.netTotal}
              </span>
              ). {pendingCheckInGate.reason}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingCheckInRow(null)}
                className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = freshPendingCheckIn;
                  setPendingCheckInRow(null);
                  goToBilling(target);
                }}
                className={`px-5 py-2 rounded-xl text-xs ${t.primaryBtn}`}
              >
                Collect payment now
              </button>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* BLOCKED CHECK-OUT MODAL (strictly requires $0 balance due) */}
      {freshPendingCheckOut && pendingCheckOutFin && (
        <ModalWrapper
          title="Balance due before check-out"
          onClose={() => setPendingCheckOutRow(null)}
          t={t}
        >
          <div className="space-y-4">
            <p className={`text-sm leading-relaxed ${t.subText}`}>
              <strong className={t.heading}>{freshPendingCheckOut.guest}</strong> (
              <span className={`font-mono-code ${t.accentText}`}>
                {freshPendingCheckOut.room}
              </span>
              ) still has a remaining balance of{" "}
              <span className={`font-mono-code font-semibold ${t.accentText}`}>
                ${pendingCheckOutFin.balance}
              </span>{" "}
              (<span className="font-mono-code">${pendingCheckOutFin.paid}</span> paid of{" "}
              <span className="font-mono-code">${pendingCheckOutFin.netTotal}</span>). All
              charges must be settled in full ($0 due) before check-out.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingCheckOutRow(null)}
                className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = freshPendingCheckOut;
                  setPendingCheckOutRow(null);
                  goToBilling(target);
                }}
                className={`px-5 py-2 rounded-xl text-xs ${t.primaryBtn}`}
              >
                Collect ${pendingCheckOutFin.balance} in Billing
              </button>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* GUEST CHECK-IN VERIFICATION MODAL */}
      <CheckInModal
        booking={
          checkInModalRow
            ? {
                ...checkInModalRow,
                balanceDue: checkInModalFin?.balance ?? 0,
              }
            : null
        }
        financials={checkInModalFin}
        policy={CHECK_IN_POLICY}
        staffName={staffName}
        isDark={isDark}
        t={t}
        onClose={() => setCheckInModalRow(null)}
        onGoToBilling={(row) => {
          setCheckInModalRow(null);
          goToBilling(row);
        }}
        onConfirmCheckIn={(id, details) => completeCheckIn(id, details)}
      />

      {/* NEW BOOKING MODAL */}
      <WalkInBookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        onSave={handleSaveWalkInBooking}
        reservations={syncedReservations}
        isDark={isDark}
        t={t}
      />

      {/* LOG REQUEST MODAL */}
      {showLogRequest && (
        <ModalWrapper title="Log Guest Request" onClose={() => setShowLogRequest(false)} t={t}>
          <form onSubmit={handleAddRequest} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Room"
                value={newRequest.room}
                onChange={(v) => setNewRequest({ ...newRequest, room: v })}
                placeholder="V-101"
                required
                t={t}
              />
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>Priority</label>
                <StyledSelect
                  value={newRequest.priority}
                  onChange={(e) => setNewRequest({ ...newRequest, priority: e.target.value })}
                  isDark={isDark}
                >
                  <option value="Normal">Normal</option>
                  <option value="Urgent">Urgent</option>
                </StyledSelect>
              </div>
            </div>
            <InputField
              label="Guest Name"
              value={newRequest.guest}
              onChange={(v) => setNewRequest({ ...newRequest, guest: v })}
              placeholder="Sophea Sok"
              t={t}
            />
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>
                Request details
              </label>
              <textarea
                rows={3}
                required
                value={newRequest.text}
                onChange={(e) => setNewRequest({ ...newRequest, text: e.target.value })}
                className={`w-full border rounded-xl p-3 text-sm outline-none ${t.input}`}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowLogRequest(false)}
                className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button type="submit" className={`px-5 py-2 rounded-xl text-xs ${t.primaryBtn}`}>
                Log Request
              </button>
            </div>
          </form>
        </ModalWrapper>
      )}

      {/* SCREEN LOCKED OVERLAY */}
      {isScreenLocked && (
        <div
          className={`fixed inset-0 z-50 backdrop-blur-md flex items-center justify-center p-4 overflow-hidden ${t.lockBackdrop}`}
        >
          <KhmerPkaChanBackdrop tone={isDark ? "gold" : "sandstone"} />
          <div className="absolute top-6 right-6 z-10">
            <Tooltip
              label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              position="bottom"
              align="right"
            >
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors ${t.iconBtn}`}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </Tooltip>
          </div>
          <div
            className={`relative z-10 w-full max-w-sm border rounded-3xl p-8 text-center ${t.modalCard}`}
          >
            <img
              src="/logo.svg"
              alt="Sea Breeze Logo"
              className={`w-14 h-14 rounded-full object-contain bg-[#F7F5F0] ring-1 mx-auto mb-3 ${t.logoRing}`}
            />
            <div className="flex justify-center mb-2">
              <Lock className={`w-5 h-5 ${t.eyebrow}`} />
            </div>
            <h2 className={`font-luxury font-semibold text-3xl ${t.heading}`}>Screen locked</h2>
            <p className={`text-xs mt-2 leading-relaxed ${t.muted}`}>
              Locked after 15 minutes of no activity. Your work is saved.
            </p>
            <div className="my-5">
              <KhmerDivider />
            </div>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#D4AF72] to-[#B88940] text-[#091217] font-bold text-xl flex items-center justify-center mx-auto shadow-md">
              {staffInitials}
            </div>
            <p className={`text-sm font-semibold mt-3 ${t.heading}`}>{staffName}</p>
            <p className={`text-xs ${t.muted}`}>{staffRole}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setUnlockPassword("");
                setIsScreenLocked(false);
              }}
              className="mt-6 text-left space-y-4"
            >
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>Password</label>
                <input
                  type="password"
                  required
                  value={unlockPassword}
                  onChange={(e) => setUnlockPassword(e.target.value)}
                  className={`w-full h-11 border rounded-xl px-4 text-sm outline-none ${t.input}`}
                />
              </div>
              <button type="submit" className={`w-full text-sm h-11 rounded-xl ${t.primaryBtn}`}>
                Unlock
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                setIsScreenLocked(false);
                setShowSignOutModal(true);
              }}
              className={`mt-5 text-xs font-semibold hover:underline ${t.accentText}`}
            >
              Not you? Sign out
            </button>
          </div>
        </div>
      )}

      {/* SIGN OUT MODAL */}
      {showSignOutModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md border rounded-3xl p-7 ${t.modalCard}`}>
            <LogOut className={`w-6 h-6 mb-3 ${t.logoutText}`} />
            <h3 className={`font-luxury font-semibold text-3xl ${t.heading}`}>
              Sign out of Front Desk?
            </h3>
            <p className={`text-sm mt-2 leading-relaxed ${t.muted}`}>
              You&apos;ll need your password and verification code to sign back in. Lock the
              screen instead if you&apos;re only stepping away.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowSignOutModal(false)}
                className={`px-5 py-2.5 rounded-xl text-xs font-medium border transition-colors ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSignOutModal(false);
                  setIsScreenLocked(true);
                }}
                className={`px-5 py-2.5 rounded-xl text-xs font-medium border transition-colors ${t.accentOutlineBtn}`}
              >
                Lock screen
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSignOutModal(false);
                  if (onSignOut) onSignOut();
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-rose-400 hover:bg-rose-300 text-[#091217]"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDesk;