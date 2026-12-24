"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowLeftRight,
  BedDouble,
  BellRing,
  CalendarDays,
  CalendarRange,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  Moon,
  MoreVertical,
  Plus,
  Receipt,
  Search,
  Sun,
  User,
  Users,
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
  addDaysISO,
  buildInitialChecklists,
  getFolioTotals,
  getGuestTier,
  getStayAlert,
  getThemeTokens,
  getTodayISO,
} from "./frontDeskData";
import { ModalWrapper, InputField } from "./FrontDeskUI";
import ResolveStayModal from "./ResolveStayModal";
import ReservationDetailModal from "./ReservationDetailModal";
import DashboardView from "./sections/DashboardView";
import ReservationsView from "./sections/ReservationsView";
import ArrivalsView from "./sections/ArrivalsView";
import CalendarView from "./sections/CalendarView";
import GuestsView from "./sections/GuestsView";
import GuestHistoryView from "./sections/GuestHistoryView";
import BillingView from "./sections/BillingView";
import HousekeepingView from "./sections/HousekeepingView";
import GuestServicesView from "./sections/GuestServicesView";

const NAV_ICONS = {
  Dashboard: LayoutDashboard,
  Reservations: CalendarDays,
  "Arrivals & Departures": ArrowLeftRight,
  "Room Calendar": CalendarRange,
  Guests: Users,
  "Guest History": History,
  Billing: Receipt,
  Housekeeping: BedDouble,
  "Guest Services": BellRing,
};

export function AdminDesk({ currentUser, onSignOut, theme, onToggleTheme, lang = "en" }) {
  const [isDark, setIsDark] = useState(true);
  const [activeNav, setActiveNav] = useState("Dashboard");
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
  const [selectedHistoryKey, setSelectedHistoryKey] = useState(null);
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

  const q = searchQuery.trim().toLowerCase();
  const matchesSearch = (text) => !q || String(text || "").toLowerCase().includes(q);

  const todayISO = getTodayISO();
const inHouseStays = reservations.filter((r) => r.status === "Checked-In");

const arrivalsToday = reservations.filter(
  (r) => r.status === "Confirmed" && r.checkIn === todayISO
);
const departuresToday = inHouseStays.filter(
  (r) => r.checkOut === todayISO
);

const inHouseGuestsCount = inHouseStays.reduce(
  (sum, r) => sum + Number(r.guestsCount || 1),
  0
);
const openRequests = requests.filter((r) => r.status !== "Done");
const overdueCount = reservations.filter((r) => getStayAlert(r)?.isOverdue).length;

const roomCounts = {
  available: housekeeping.filter((h) => h.status === "Ready").length,
  occupied: inHouseStays.length,
  dirty: housekeeping.filter(
    (h) => h.status === "Needs cleaning" || h.status === "In cleaning"
  ).length,
  outOfOrder: housekeeping.filter((h) => h.status === "Out of order").length,
};

  const selectedAdGuest = reservations.find((r) => r.id === selectedAdId) || reservations[0];
  const selectedGuestProfile =
    reservations.find((r) => r.id === selectedGuestId) || reservations[0];
  const selectedBillingGuest =
    reservations.find((r) => r.id === selectedBillingId) || reservations[0];
  const resolvingBooking = resolvingBookingId
    ? reservations.find((r) => r.id === resolvingBookingId)
    : null;
  const detailBooking = detailBookingId
    ? reservations.find((r) => r.id === detailBookingId)
    : null;

  const activeChecklist = checklistsById[selectedAdGuest.id] || {
    idVerified: false,
    contactConfirmed: true,
    paymentSettled: selectedAdGuest.payment === "Paid",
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

  const selectedAdBalance = getFolioTotals(selectedAdGuest, folios).balance;

  const completeCheckIn = (id) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Checked-In" } : r))
    );
    setChecklistsById((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {
          idVerified: true,
          contactConfirmed: true,
          paymentSettled: false,
          keyIssued: false,
        }),
        keyIssued: true,
      },
    }));
  };

  const requestCheckIn = (row) => {
    if (row.payment !== "Paid") {
      setPendingCheckInRow(row);
      return;
    }
    completeCheckIn(row.id);
  };

  const goToBilling = (booking) => {
    const totals = getFolioTotals(booking, folios);
    const tier = getGuestTier(reservations, booking);
    const disc = Math.round(totals.subtotal * tier.discountRate);
    const netBalance = Math.max(0, totals.balance - disc);
    setSelectedBillingId(booking.id);
    setPaymentAmount(netBalance > 0 ? String(netBalance) : "");
    setPaymentMethod("Cash");
    setActiveNav("Billing");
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
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Checked-Out" } : r))
    );
    if (target) {
      setHousekeeping((prev) =>
        prev.map((h) =>
          h.room === target.room
            ? { ...h, status: "Needs cleaning", detail: "Checked out · Just now" }
            : h
        )
      );
    }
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
    setFolios((prev) => ({
      ...prev,
      [id]: [
        ...currentItems,
        {
          id: Date.now(),
          desc: `Extended stay (${extraNights} extra night${extraNights > 1 ? "s" : ""})`,
          qty: extraNights,
          amount: extraCharge,
        },
      ],
    }));

    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextTotal = Number(r.total || 0) + extraCharge;
        return {
          ...r,
          checkOut: addDaysISO(r.checkOut, extraNights),
          nights: Number(r.nights || 1) + extraNights,
          total: nextTotal,
          payment: Number(r.paid || 0) >= nextTotal ? "Paid" : "Pending",
          notes: r.notes
            ? `${r.notes} | Extended +${extraNights} night(s)`
            : `Extended +${extraNights} night(s)`,
        };
      })
    );
  };

  const handleLateFeeCheckOut = (id, feeAmount, shouldCheckOut) => {
    const target = reservations.find((r) => r.id === id);
    if (!target) return;

    if (feeAmount > 0) {
      const currentItems = getFolioTotals(target, folios).items;
      setFolios((prev) => ({
        ...prev,
        [id]: [
          ...currentItems,
          {
            id: Date.now(),
            desc: "Late check-out fee",
            qty: 1,
            amount: feeAmount,
          },
        ],
      }));
    }

    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextTotal = Number(r.total || 0) + feeAmount;
        return {
          ...r,
          total: nextTotal,
          payment: Number(r.paid || 0) >= nextTotal ? "Paid" : "Pending",
          status: shouldCheckOut ? "Checked-Out" : r.status,
          notes:
            feeAmount > 0
              ? r.notes
                ? `${r.notes} | Late check-out fee $${feeAmount}`
                : `Late check-out fee $${feeAmount}`
              : r.notes,
        };
      })
    );

    if (shouldCheckOut) {
      setHousekeeping((prev) =>
        prev.map((h) =>
          h.room === target.room
            ? { ...h, status: "Needs cleaning", detail: "Late check-out · Just now" }
            : h
        )
      );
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

    const created = {
      id,
      guest: newBooking.guest.trim(),
      email:
        newBooking.email?.trim() ||
        existingGuest?.email ||
        `${newBooking.guest.trim().toLowerCase().replace(/\s+/g, ".")}@example.com`,
      phone:
        newBooking.phone?.trim() || existingGuest?.phone || "+855 12 000 000",
      room: newBooking.room.trim().toUpperCase(),
      roomName: "Coastal Suite",
      checkIn: todayISO,
      checkOut: addDaysISO(todayISO, 2),
      nights: 2,
      guestsCount: 2,
      total: totalNum,
      paid: newBooking.payment === "Paid" ? totalNum : 0,
      payment: newBooking.payment,
      status: "Confirmed",
      preferences: existingGuest?.preferences || "",
      notes: "Walk-in booking created at Front Desk.",
    };
    setReservations((prev) => [created, ...prev]);
    setChecklistsById((prev) => ({
      ...prev,
      [id]: {
        idVerified: false,
        contactConfirmed: true,
        paymentSettled: newBooking.payment === "Paid",
        keyIssued: false,
      },
    }));
    setNewBooking({ guest: "", room: "", payment: "Pending", total: 450, email: "", phone: "" });
    setShowBookingModal(false);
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

    const guestTier = getGuestTier(reservations, selectedBillingGuest);
    const vipDiscount = Math.round(folioSubtotal * guestTier.discountRate);
    const netFolioTotal = Math.max(0, folioTotal - vipDiscount);

    const nextPaid = selectedBillingGuest.paid + amt;
    const settled = nextPaid >= netFolioTotal;

    setReservations((prev) =>
      prev.map((r) =>
        r.id !== selectedBillingGuest.id
          ? r
          : { ...r, paid: nextPaid, payment: settled ? "Paid" : "Pending" }
      )
    );
    if (settled) {
      setChecklistsById((prev) => ({
        ...prev,
        [selectedBillingGuest.id]: {
          ...(prev[selectedBillingGuest.id] || {
            idVerified: false,
            contactConfirmed: true,
            paymentSettled: true,
            keyIssued: false,
          }),
          paymentSettled: true,
        },
      }));
    }
    setPaymentAmount("");
  };

  const handleAddFolioCharge = (e) => {
    e.preventDefault();
    const amt = Number(newCharge.amount);
    if (!newCharge.desc.trim() || !amt) return;
    setFolios((prev) => ({
      ...prev,
      [selectedBillingGuest.id]: [
        ...activeFolioItems,
        {
          id: Date.now(),
          desc: newCharge.desc.trim(),
          qty: Number(newCharge.qty) || 1,
          amount: amt,
        },
      ],
    }));
    setNewCharge({ desc: "", qty: 1, amount: "" });
    setShowAddCharge(false);
  };

  const handleUpdateGuestField = (field, value) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === selectedGuestProfile.id ? { ...r, [field]: value } : r))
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
              onClick={() => setShowProfileMenu((v) => !v)}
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
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-7 print:hidden">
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

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${t.muted}`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest, room or booking"
                className={`w-56 sm:w-72 h-11 border rounded-xl pl-10 pr-4 text-sm outline-none transition-colors ${t.searchInput}`}
              />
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
                className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${t.iconBtn}`}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </Tooltip>

            <Tooltip label="Create walk-in booking" position="bottom" align="right">
              <button
                type="button"
                onClick={() => {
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
                className={`inline-flex items-center gap-1.5 h-11 text-sm px-5 rounded-xl whitespace-nowrap ${t.primaryBtn}`}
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
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Reservations" && (
            <ReservationsView
              reservations={reservations}
              resFilter={resFilter}
              setResFilter={setResFilter}
              matchesSearch={matchesSearch}
              onSelectBooking={(id) => setDetailBookingId(id)}
              onOpenGuestHistory={(guestKey) => {
                setSelectedHistoryKey(guestKey);
                setActiveNav("Guest History");
              }}
              onResolveBooking={(row) => setResolvingBookingId(row.id)}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Arrivals & Departures" && (
            <ArrivalsView
              reservations={reservations}
              adFilter={adFilter}
              setAdFilter={setAdFilter}
              selectedAdGuest={selectedAdGuest}
              setSelectedAdId={setSelectedAdId}
              activeChecklist={activeChecklist}
              toggleChecklistItem={toggleChecklistItem}
              selectedAdBalance={selectedAdBalance}
              requestCheckIn={requestCheckIn}
              handleCheckOut={handleCheckOut}
              goToBilling={goToBilling}
              matchesSearch={matchesSearch}
              isDark={isDark}
              t={t}
            />
          )}

         {activeNav === "Room Calendar" && (
            <CalendarView
              reservations={reservations}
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
              reservations={reservations}
              guestFilter={guestFilter}
              setGuestFilter={setGuestFilter}
              selectedGuestProfile={selectedGuestProfile}
              setSelectedGuestId={setSelectedGuestId}
              guestSavedMsg={guestSavedMsg}
              setGuestSavedMsg={setGuestSavedMsg}
              handleUpdateGuestField={handleUpdateGuestField}
              matchesSearch={matchesSearch}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Guest History" && (
            <GuestHistoryView
              reservations={reservations}
              folios={folios}
              matchesSearch={matchesSearch}
              initialExpandedKey={selectedHistoryKey}
              onViewFolio={goToBilling}
              onNewBooking={openNewBookingForGuest}
              isDark={isDark}
              t={t}
            />
          )}

          {activeNav === "Billing" && (
            <BillingView
              reservations={reservations}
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
          folioBalance={getFolioTotals(resolvingBooking, folios).balance}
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
          tier={getGuestTier(reservations, detailBooking)}
          folioTotals={getFolioTotals(detailBooking, folios)}
          onClose={() => setDetailBookingId(null)}
          onOpenChecklist={(booking) => {
            setAdFilter(booking.status === "Checked-In" ? "Departures" : "Arrivals");
            setSelectedAdId(booking.id);
            setDetailBookingId(null);
            setActiveNav("Arrivals & Departures");
          }}
          onOpenGuestHistory={(guestKey) => {
            setSelectedHistoryKey(guestKey);
            setDetailBookingId(null);
            setActiveNav("Guest History");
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
            handleCheckOut(id);
            setDetailBookingId(null);
          }}
          isDark={isDark}
          t={t}
        />
      )}

      {/* UNPAID CHECK-IN MODAL */}
      {pendingCheckInRow && (
        <ModalWrapper
          title="Payment pending before check-in"
          onClose={() => setPendingCheckInRow(null)}
          t={t}
        >
          <div className="space-y-4">
            <p className={`text-sm leading-relaxed ${t.subText}`}>
              <strong className={t.heading}>{pendingCheckInRow.guest}</strong> (
              <span className={`font-mono-code ${t.accentText}`}>
                {pendingCheckInRow.room}
              </span>
              ) still has a balance due of{" "}
              <span className={`font-mono-code font-semibold ${t.accentText}`}>
                ${getFolioTotals(pendingCheckInRow, folios).balance}
              </span>
              . Collect payment first, or check in now and settle at checkout.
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
                  completeCheckIn(pendingCheckInRow.id);
                  setPendingCheckInRow(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.accentOutlineBtn}`}
              >
                Pay at checkout
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingCheckInRow;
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

      {/* NEW BOOKING MODAL */}
      {showBookingModal && (
        <ModalWrapper title="New Walk-In Booking" onClose={() => setShowBookingModal(false)} t={t}>
          <form onSubmit={handleCreateBooking} className="space-y-4">
            <InputField
              label="Guest Name"
              value={newBooking.guest}
              onChange={(v) => setNewBooking({ ...newBooking, guest: v })}
              placeholder="e.g. Dara Meas"
              required
              t={t}
            />
            <InputField
              label="Room Number"
              value={newBooking.room}
              onChange={(v) => setNewBooking({ ...newBooking, room: v })}
              placeholder="e.g. V-104"
              required
              t={t}
            />
            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Total ($)"
                type="number"
                value={newBooking.total}
                onChange={(v) => setNewBooking({ ...newBooking, total: v })}
                t={t}
              />
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>Payment</label>
                <StyledSelect
                  value={newBooking.payment}
                  onChange={(e) => setNewBooking({ ...newBooking, payment: e.target.value })}
                  isDark={isDark}
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </StyledSelect>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className={`px-4 py-2 rounded-xl text-xs font-medium border ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button type="submit" className={`px-5 py-2 rounded-xl text-xs ${t.primaryBtn}`}>
                Save Booking
              </button>
            </div>
          </form>
        </ModalWrapper>
      )}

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