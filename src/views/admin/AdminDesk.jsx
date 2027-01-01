"use client";

/**
 * @file AdminDesk.jsx
 * @description Main Front Desk Portal container & state orchestrator.
 *
 * Responsibilities:
 * - Holds centralized operational state (reservations, rooms, housekeeping,
 *   activities, folios, shift notes, and notifications).
 * - Composes modular layout components (AdminSidebar, AdminHeader, LockScreenOverlay, SignOutModal).
 * - Routes between all 11 operational section views and shared action modals.
 */


import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowLeftRight,
  BedDouble,
  Bell,
  CalendarDays,
  CalendarRange,
  ConciergeBell,
  DoorOpen,
  LayoutDashboard,
  MessageSquare,
  Users,
  Wallet,
} from "lucide-react";
import {
  NAV_ITEMS,
  INITIAL_ROOMS,
  INITIAL_RESERVATIONS,
  INITIAL_HOUSEKEEPING,
  INITIAL_REQUESTS,
  INITIAL_ACTIVITIES,
  INITIAL_FOLIOS,
  INITIAL_NOTIFICATIONS,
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
import { ModalWrapper } from "./FrontDeskUI";
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
import LockScreenOverlay from "./components/LockScreenOverlay";
import SignOutModal from "./components/SignOutModal";
import ResolveStayModal from "./ResolveStayModal";
import ReservationDetailModal from "./ReservationDetailModal";
import CheckInModal from "./CheckInModal";
import DashboardView from "./sections/DashboardView";
import ReservationsView from "./sections/bookingManagement/ReservationsView";
import ArrivalsView from "./sections/ArrivalsView";
import CalendarView from "./sections/CalendarView";
import GuestsView from "./sections/GuestsView";
import BillingView from "./sections/BillingView";
import HousekeepingView from "./sections/HousekeepingView";
import GuestServicesView from "./sections/GuestServicesView";
import WalkInBookingModal from "./WalkInBookingModal";
import RoomManagementView from "./sections/RoomManagementView";
import GuestFeedbackView from "./sections/GuestFeedbackView";
import NotificationsView from "./sections/NotificationsView";

const NAV_ICONS = {
  Dashboard: LayoutDashboard,
  "Booking Management": CalendarDays,
  "Check-in & Check-out": ArrowLeftRight,
  "Room Management": DoorOpen,
  "Room Calendar": CalendarRange,
  "Guests Management": Users,
  "Payment Management": Wallet,
  Housekeeping: BedDouble,
  "Service Coordination": ConciergeBell,
  "Guest Feedback": MessageSquare,
  Notifications: Bell,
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
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [housekeeping, setHousekeeping] = useState(INITIAL_HOUSEKEEPING);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);

  // Global shift handover notes (accessible from top nav bar on any page)
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [newNote, setNewNote] = useState("");
  const [showNotesPopover, setShowNotesPopover] = useState(false);

  // Shared notification state powering both the sidebar badge and NotificationsView
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const unreadNotificationCount = notifications.filter((n) => n.unread).length;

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
  const [folios, setFolios] = useState(() => {
    const next = Object.fromEntries(
      Object.entries(INITIAL_FOLIOS).map(([k, v]) => [k, [...v]])
    );

    INITIAL_ACTIVITIES.forEach((act) => {
      const matchedRoom =
        INITIAL_RESERVATIONS.find((r) => r.room === act.room && r.status !== "Cancelled") ||
        INITIAL_RESERVATIONS.find((r) => r.guest === act.guest && r.status !== "Cancelled") ||
        INITIAL_RESERVATIONS.find((r) => r.room === act.room);

      if (!matchedRoom) return;

      const currentItems = next[matchedRoom.id] || [
        {
          id: 1,
          desc: `Room ${matchedRoom.room} · ${matchedRoom.roomName} (${matchedRoom.nights} nights)`,
          qty: matchedRoom.nights,
          amount: matchedRoom.total,
        },
      ];

      const desc = `${act.category}: ${act.service} (${act.id})`;
      const exists = currentItems.some(
        (item) => item.serviceId === act.id || item.desc === desc
      );
      if (!exists) {
        next[matchedRoom.id] = [
          ...currentItems,
          {
            id: `svc-${act.id}`,
            serviceId: act.id,
            desc,
            qty: Number(act.guestsCount || 1),
            amount: Number(act.price || 0),
          },
        ];
      }
    });

    return next;
  });
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [showAddCharge, setShowAddCharge] = useState(false);
  const [newCharge, setNewCharge] = useState({ desc: "", qty: 1, amount: "" });
  const [hkFilter, setHkFilter] = useState("All rooms");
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

  const overdueCount = syncedReservations.filter((r) => getStayAlert(r)?.isOverdue).length;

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

  const completeCheckIn = (id, checkInDetails = null) => {
    const target = reservations.find((r) => r.id === id);
    const assignedRoom = checkInDetails?.assignedRoom || target?.room;
    const fin = target ? getBookingFinancials(target, folios, reservations) : null;
    const isSettled = fin ? fin.balance <= 0 : false;
    const nowISO = new Date().toISOString();

    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              room: assignedRoom || r.room,
              status: "Checked-In",
              updated_at: nowISO,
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
    if (assignedRoom) {
      setRooms((prev) =>
        prev.map((rm) => (rm.room === assignedRoom ? { ...rm, status: "Occupied" } : rm))
      );
    }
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

  // Add a Dining / Spa / Activity charge into the guest's room folio (with duplicate check)
  const addServiceChargeToFolio = (booking) => {
    const isService =
      booking?.sourceType === "service" ||
      ["Spa", "Dining", "Restaurant", "Activities"].includes(booking?.category);
    if (!isService) return { matchedRoom: null, nextFolios: folios };

    const matchedRoom =
      reservations.find((r) => r.room === booking?.room && r.status !== "Cancelled") ||
      reservations.find((r) => r.id === booking?.id);
    if (!matchedRoom) return { matchedRoom: null, nextFolios: folios };

    const servicePrice = Number(booking?.total ?? booking?.price ?? 0);
    const serviceTitle = booking?.itemTitle || booking?.service || "";
    if (!serviceTitle || servicePrice <= 0) return { matchedRoom, nextFolios: folios };

    const currentItems = getFolioTotals(matchedRoom, folios).items;
    const desc = `${booking.category}: ${serviceTitle} (${booking.id})`;
    const alreadyAdded = currentItems.some(
      (item) => item.serviceId === booking.id || item.desc === desc
    );
    if (alreadyAdded) return { matchedRoom, nextFolios: folios };

    const nextFolios = {
      ...folios,
      [matchedRoom.id]: [
        ...currentItems,
        {
          id: Date.now(),
          serviceId: booking.id,
          desc,
          qty: Number(booking.guestsCount || 1),
          amount: servicePrice,
        },
      ],
    };

    setFolios(nextFolios);
    return { matchedRoom, nextFolios };
  };

  const goToBilling = (booking, origin = activeNav) => {
    const { matchedRoom: serviceRoom, nextFolios } = addServiceChargeToFolio(booking);
    const matched =
      serviceRoom ||
      reservations.find((r) => r.id === booking?.id) ||
      reservations.find((r) => r.room === booking?.room && r.status !== "Cancelled") ||
      reservations[0];
    if (!matched) return;

    const servicePrice = Number(booking?.total ?? booking?.price ?? 0);
    const fin = getBookingFinancials(matched, nextFolios, reservations);
    setBillingReturnTo(origin);
    setSelectedBillingId(matched.id);
    setPaymentAmount(
      serviceRoom && servicePrice > 0
        ? String(servicePrice)
        : fin.balance > 0
        ? String(fin.balance)
        : ""
    );
    setPaymentMethod("Cash");
    setActiveNav("Payment Management");
  };

  const returnFromBillingToCheckIn = (booking) => {
    const target = booking || selectedBillingGuest;
    if (!target) return;
    setAdFilter("Arrivals");
    setSelectedAdId(target.id);
    setAutoOpenAdId(target.id);
    setBillingReturnTo(null);
    setActiveNav("Check-in & Check-out");
  };

  const openGuestProfile = (guestKey) => {
    setOpenGuestKey(guestKey);
    setActiveNav("Guests Management");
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
    const nowISO = new Date().toISOString();

    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: "Checked-Out", payment: fin.status, updated_at: nowISO }
          : r
      )
    );
    setRooms((prev) =>
      prev.map((rm) => (rm.room === target.room ? { ...rm, status: "Available" } : rm))
    );
    setHousekeeping((prev) =>
      prev.map((h) =>
        h.room === target.room
          ? {
              ...h,
              status: "Needs cleaning",
              detail: "Checked out · Just now",
              updated_at: nowISO,
            }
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
    setRooms((prev) =>
      prev.map((rm) =>
        rm.room === room && rm.status !== "Out of Service"
          ? { ...rm, status: "Available" }
          : rm
      )
    );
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
              updated_at: new Date().toISOString(),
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
              updated_at: new Date().toISOString(),
              notes: r.notes ? `${r.notes} | ${stamp}` : stamp,
            }
          : r
      )
    );
    if (target) releaseRoomIfFree(id, target.room);
  };

  // --- Booking Approval Handlers ---
  const handleApproveBooking = (id) => {
    const stamp = `Approved by ${staffName} on ${getTodayISO()}`;
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "Confirmed",
              approvedBy: staffName,
              approvedAt: getTodayISO(),
              updated_at: new Date().toISOString(),
              notes: r.notes ? `${r.notes} | ${stamp}` : stamp,
            }
          : r
      )
    );
  };

  const handleRejectBooking = (id, reason) => {
    const target = reservations.find((r) => r.id === id);
    const stamp = `Rejected by ${staffName} on ${getTodayISO()}${
      reason ? ` — ${reason}` : ""
    }`;
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "Cancelled",
              rejectedBy: staffName,
              rejectedAt: getTodayISO(),
              rejectedReason: reason || "",
              updated_at: new Date().toISOString(),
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
              updated_at: new Date().toISOString(),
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
      updated_at: new Date().toISOString(),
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

    const nowISO = new Date().toISOString();
    const updatedTarget = {
      ...target,
      total: Number(target.total || 0) + feeAmount,
      updated_at: nowISO,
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
      setRooms((prev) =>
        prev.map((rm) => (rm.room === target.room ? { ...rm, status: "Available" } : rm))
      );
      setHousekeeping((prev) =>
        prev.map((h) =>
          h.room === target.room
            ? {
                ...h,
                status: "Needs cleaning",
                detail: "Late check-out · Just now",
                updated_at: nowISO,
              }
            : h
        )
      );
    } else if (shouldCheckOut) {
      setPendingCheckOutRow(updatedTarget);
    }
  };

  const handleSaveWalkInBooking = (booking) => {
    const id = booking.id || `SBR-2026-${Math.floor(1050 + Math.random() * 900)}`;
    const existingGuest = reservations.find(
      (r) => r.guest.trim().toLowerCase() === booking.guest.trim().toLowerCase()
    );

    const subtotal = Number(booking.subtotal ?? booking.total) || 0;
    const paidAmount = Math.max(0, Number(booking.paid) || 0);
    const requestedStatus =
      booking.status === "Checked-In" || booking.status === "Checked In"
        ? "Checked-In"
        : "Confirmed";
    const nowISO = new Date().toISOString();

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
      created_at: nowISO,
      updated_at: nowISO,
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

    if (created.room) {
      setRooms((prev) =>
        prev.map((rm) => {
          if (rm.room !== created.room) return rm;
          if (finalStatus === "Checked-In") return { ...rm, status: "Occupied" };
          if (rm.status === "Available") return { ...rm, status: "Reserved" };
          return rm;
        })
      );
    }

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
    const nowISO = new Date().toISOString();
    setHousekeeping((prev) =>
      prev.map((h) =>
        h.room === room
          ? { ...h, status: nextStatus, detail: nextDetail, updated_at: nowISO }
          : h
      )
    );
    setRooms((prev) =>
      prev.map((rm) => {
        if (rm.room !== room) return rm;
        if (nextStatus === "Out of order") {
          return { ...rm, status: "Out of Service", detail: nextDetail };
        }
        if (nextStatus === "Ready" && rm.status === "Out of Service") {
          return { ...rm, status: "Available", detail: "" };
        }
        return rm;
      })
    );
  };

  const handleUpdateActivity = (id, patch) => {
    setActivities((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...patch, updated_at: new Date().toISOString() }
          : item
      )
    );
  };

  // Persists edits from BookingManagerModal back to central state
  const handleModifyBooking = (booking, updates) => {
    if (booking.sourceType === "room") {
      setReservations((prev) =>
        prev.map((r) =>
          r.id === booking.id
            ? {
                ...r,
                checkIn: updates.date ?? r.checkIn,
                checkOut: updates.endDate ?? r.checkOut,
                nights: updates.nights ?? r.nights,
                guestsCount: updates.guestsCount ?? r.guestsCount,
                preferences: updates.request ?? r.preferences,
                updated_at: new Date().toISOString(),
              }
            : r
        )
      );
    } else {
      handleUpdateActivity(booking.id, {
        date: updates.date,
        time: updates.time,
        guestsCount: updates.guestsCount,
        request: updates.request,
      });
    }
  };

  const handleAddRequest = (e) => {
    e.preventDefault();
    if (!newRequest.room.trim() || !newRequest.text.trim()) return;
    const nowISO = new Date().toISOString();
    setRequests((prev) => [
      {
        id: `REQ-${Date.now()}`,
        room: newRequest.room.trim().toUpperCase(),
        guest: newRequest.guest.trim() || "In-house Guest",
        time: "Just now",
        priority: newRequest.priority,
        status: "New",
        text: newRequest.text.trim(),
        created_at: nowISO,
        updated_at: nowISO,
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
          : {
              ...r,
              paid: nextPaid,
              payment: fin.status,
              updated_at: new Date().toISOString(),
            }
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

    const fin = getBookingFinancials(selectedBillingGuest, nextFolios, reservations);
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
      <AdminSidebar
        navItems={NAV_ITEMS}
        navIcons={NAV_ICONS}
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        overdueCount={overdueCount}
        unreadNotificationCount={unreadNotificationCount}
        staffName={staffName}
        staffRole={staffRole}
        staffInitials={staffInitials}
        showProfileMenu={showProfileMenu}
        setShowProfileMenu={setShowProfileMenu}
        onOpenLockScreen={() => setIsScreenLocked(true)}
        onOpenSignOut={() => setShowSignOutModal(true)}
        onCloseNotesPopover={() => setShowNotesPopover(false)}
        t={t}
      />

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 p-5 lg:p-6 2xl:p-8 overflow-y-auto">
        <AdminHeader
          activeNav={activeNav}
          todayFormatted={todayFormatted}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          notes={notes}
          newNote={newNote}
          setNewNote={setNewNote}
          showNotesPopover={showNotesPopover}
          setShowNotesPopover={setShowNotesPopover}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          onCloseProfileMenu={() => setShowProfileMenu(false)}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenNewBooking={() => {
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
          t={t}
        />

        <div key={activeNav} className="dash-enter">
          {activeNav === "Dashboard" && (
            <DashboardView
              reservations={syncedReservations}
              rooms={rooms}
              housekeeping={housekeeping}
              activities={activities}
              requests={requests}
              matchesSearch={matchesSearch}
              onNavigate={(targetNav, opts) => {
                setActiveNav(targetNav);
                if (!opts?.filter) return;
                if (targetNav === "Booking Management") setResFilter(opts.filter);
                if (targetNav === "Check-in & Check-out") {
                  if (opts.filter === "Arrivals" || opts.filter === "Departures") {
                    setAdFilter(opts.filter);
                  }
                }
                if (targetNav === "Housekeeping") {
                  if (opts.filter === "Dirty") setHkFilter("Needs cleaning");
                  else if (opts.filter === "Maintenance") setHkFilter("Out of order");
                }
              }}
              onSelectBooking={(id) => setDetailBookingId(id)}
              onSelectServiceBooking={() => setActiveNav("Service Coordination")}
              onCheckIn={requestCheckIn}
              onCheckOut={handleCheckOut}
              navRoutes={{
                bookings: "Booking Management",
                arrivals: "Check-in & Check-out",
                guests: "Guests Management",
                rooms: "Room Management",
                calendar: "Room Calendar",
                services: "Service Coordination",
                housekeeping: "Housekeeping",
                notifications: "Notifications",
              }}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Booking Management" && (
            <ReservationsView
              reservations={syncedReservations}
              activities={activities}
              folios={folios}
              resFilter={resFilter}
              setResFilter={setResFilter}
              matchesSearch={matchesSearch}
              onApproveBooking={(booking) => {
                if (booking.sourceType === "room") handleApproveBooking(booking.id);
                else handleUpdateActivity(booking.id, { status: "Approved" });
              }}
              onDeclineBooking={(booking, reason) => {
                if (booking.sourceType === "room") handleRejectBooking(booking.id, reason);
                else handleUpdateActivity(booking.id, { status: "Declined", rejectedReason: reason });
              }}
              onCancelBooking={(booking, reason) => {
                if (booking.sourceType === "room") handleCancelBooking(booking.id, reason);
                else handleUpdateActivity(booking.id, { status: "Cancelled", rejectedReason: reason });
              }}
              onModifyBooking={handleModifyBooking}
              onMarkNoShowBooking={(booking, reason) => {
                if (booking.sourceType === "room") handleMarkNoShow(booking.id, reason);
                else handleUpdateActivity(booking.id, { status: "No-show", rejectedReason: reason });
              }}
              onTransitionServiceStatus={(booking, nextStatus, paymentPatch) => {
                handleUpdateActivity(booking.id, {
                  status: nextStatus,
                  ...(paymentPatch ? paymentPatch : {}),
                });
                if (paymentPatch?.payment === "Charge to Room") {
                  addServiceChargeToFolio(booking);
                }
              }}
              onCheckIn={requestCheckIn}
              onCheckOut={handleCheckOut}
              onOpenGuestHistory={openGuestProfile}
              onResolveBooking={(row) => setResolvingBookingId(row.id)}
              onGoToBilling={(booking) => goToBilling(booking, "Booking Management")}
              staffName={staffName}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Check-in & Check-out" && (
            <ArrivalsView
              reservations={syncedReservations}
              rooms={rooms}
              housekeeping={housekeeping}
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
              onMarkNoShow={handleMarkNoShow}
              goToBilling={(b) => goToBilling(b, "Check-in & Check-out")}
              matchesSearch={matchesSearch}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Room Management" && (
            <RoomManagementView
              rooms={rooms}
              reservations={syncedReservations}
              housekeeping={housekeeping}
              matchesSearch={matchesSearch}
              onAssignRoom={(roomCode, resId) => {
                setReservations((prev) =>
                  prev.map((r) => (r.id === resId ? { ...r, room: roomCode } : r))
                );
                setRooms((prev) =>
                  prev.map((rm) => (rm.room === roomCode ? { ...rm, status: "Reserved" } : rm))
                );
              }}
              onTransferRoom={(fromRoom, toRoom, reason) => {
                const activeStay = reservations.find(
                  (r) => r.room === fromRoom && r.status === "Checked-In"
                );
                if (!activeStay) return;
                const note = `Transferred ${fromRoom} → ${toRoom}${reason ? ` (${reason})` : ""}`;
                setReservations((prev) =>
                  prev.map((r) =>
                    r.id === activeStay.id
                      ? { ...r, room: toRoom, notes: r.notes ? `${r.notes} | ${note}` : note }
                      : r
                  )
                );
                setRooms((prev) =>
                  prev.map((rm) => {
                    if (rm.room === toRoom) return { ...rm, status: "Occupied" };
                    if (rm.room === fromRoom) return { ...rm, status: "Available" };
                    return rm;
                  })
                );
                setHousekeeping((prev) =>
                  prev.map((h) =>
                    h.room === fromRoom
                      ? { ...h, status: "Needs cleaning", detail: `Guest transferred to ${toRoom}` }
                      : h
                  )
                );
              }}
              onReportMaintenance={(roomCode, nextStatus, detail) => {
                setRooms((prev) =>
                  prev.map((rm) =>
                    rm.room === roomCode ? { ...rm, status: nextStatus, detail } : rm
                  )
                );
                setHousekeeping((prev) =>
                  prev.map((h) =>
                    h.room === roomCode ? { ...h, status: "Out of order", detail } : h
                  )
                );
              }}
              onMarkRoomReady={(roomCode) => {
                setRooms((prev) =>
                  prev.map((rm) =>
                    rm.room === roomCode ? { ...rm, status: "Available", detail: "" } : rm
                  )
                );
                setHousekeeping((prev) =>
                  prev.map((h) =>
                    h.room === roomCode ? { ...h, status: "Ready", detail: "Inspected & ready" } : h
                  )
                );
              }}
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

          {activeNav === "Guests Management" && (
            <GuestsView
              reservations={syncedReservations}
              requests={requests}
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
              onViewFolio={(booking) => goToBilling(booking, "Guests Management")}
              onNewBooking={openNewBookingForGuest}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Payment Management" && (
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
                const dest = billingReturnTo || "Check-in & Check-out";
                setBillingReturnTo(null);
                if (dest === "Check-in & Check-out") {
                  setSelectedAdId(selectedBillingGuest.id);
                  setAutoOpenAdId(selectedBillingGuest.id);
                } else if (dest === "Guests Management") {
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

          {activeNav === "Service Coordination" && (
            <GuestServicesView
              activities={activities}
              onUpdateActivity={handleUpdateActivity}
              matchesSearch={matchesSearch}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Guest Feedback" && (
            <GuestFeedbackView
              staffName={staffName}
              matchesSearch={matchesSearch}
              onNotifyHousekeeping={handleUpdateHousekeeping}
              isDark={isDark}
              t={t}
            />
          )}
          {activeNav === "Notifications" && (
  <NotificationsView
    items={notifications}
    setItems={setNotifications}
    matchesSearch={matchesSearch}
    onNavigate={(targetNav, opts) => {
      setActiveNav(targetNav);
      if (targetNav === "Booking Management" && opts?.filter) {
        setResFilter(opts.filter);
      }
    }}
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
            setActiveNav("Check-in & Check-out");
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
        reservations={syncedReservations}
        housekeeping={housekeeping}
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
        initialGuest={newBooking}
        availableRooms={rooms.map((rm) => ({
          id: rm.room,
          name: rm.name,
          rate: rm.type === "Villa" ? 420 : rm.type === "Suite" ? 320 : 210,
          maxGuests: rm.type === "Villa" ? 4 : 2,
        }))}
        reservations={syncedReservations}
        housekeeping={housekeeping}
        isDark={isDark}
        t={t}
      />

      {/* SCREEN LOCKED OVERLAY */}
      {isScreenLocked && (
        <LockScreenOverlay
          isDark={isDark}
          onToggleTheme={toggleTheme}
          staffInitials={staffInitials}
          staffName={staffName}
          staffRole={staffRole}
          unlockPassword={unlockPassword}
          setUnlockPassword={setUnlockPassword}
          onUnlock={(e) => {
            e.preventDefault();
            setUnlockPassword("");
            setIsScreenLocked(false);
          }}
          onSwitchToSignOut={() => {
            setIsScreenLocked(false);
            setShowSignOutModal(true);
          }}
          t={t}
        />
      )}

      {/* SIGN OUT MODAL */}
      {showSignOutModal && (
        <SignOutModal
          onCancel={() => setShowSignOutModal(false)}
          onLockScreen={() => {
            setShowSignOutModal(false);
            setIsScreenLocked(true);
          }}
          onConfirmSignOut={() => {
            setShowSignOutModal(false);
            if (onSignOut) onSignOut();
          }}
          t={t}
        />
      )}
    </div>
  );
}

export default AdminDesk;