"use client";

/**
 * Staff Operations Portal — Complete Resort PMS Layout.
 * Covers all 8 Staff Permissions:
 *   1. Dashboard (Overview KPIs + Today's Arrivals)
 *   2. Room Management (View room info, availability, update status)
 *   3. Booking (Create, view, edit/update, confirm, cancel bookings)
 *   4. Check-in / Check-out (Manage arrivals and departures)
 *   5. Food Orders (View and update room-linked F&B orders)
 *   6. Service Requests (Create, start, resolve guest requests)
 *   7. Billing (Room + Food total breakdown & official receipt)
 *   8. Payments (Record guest payments: Unpaid -> Paid)
 */

import React, { useState } from "react";
import {
  BedDouble,
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Receipt,
  Search,
  UtensilsCrossed,
  Waves,
  X,
} from "lucide-react";
import { formatMoney, printOfficialReceipt } from "../../utils/helpers";
import { StyledSelect } from "../../components/common/UIPrimitives";
import { LanguageAndThemeBar } from "../../components/common/LanguageAndThemeBar";

export function AdminDesk({
  rooms,
  setRooms,
  reservations,
  setReservations,
  requests,
  setRequests,
  permissions,
  lang,
  setLang,
  isDark,
  setIsDark,
  currency,
  setCurrency,
  onSignOut,
  onToast,
  logActivity,
}) {
  const [tab, setTab] = useState("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [bookingFilter, setBookingFilter] = useState("All");
  const [roomFilter, setRoomFilter] = useState("All");
  const [orderFilter, setOrderFilter] = useState("All");
  const [reqFilter, setReqFilter] = useState("All");

  // Room-linked Food & Beverage Orders
  const [foodOrders, setFoodOrders] = useState([
    {
      id: "ORD-301",
      bookingId: "SBR-2026-1043",
      room: "V-102",
      guest: "Claire Moreau",
      items: "2x Kampot Pepper Crab, 2x Fresh Coconut",
      total: 58.0,
      time: "12:15 PM",
      status: "Pending",
    },
    {
      id: "ORD-302",
      bookingId: "SBR-2026-1042",
      room: "V-101",
      guest: "Sophea Sok",
      items: "1x Fish Amok, 2x Iced Lemongrass Tea",
      total: 26.5,
      time: "12:40 PM",
      status: "Preparing",
    },
    {
      id: "ORD-303",
      bookingId: "SBR-2026-1044",
      room: "S-201",
      guest: "David Chen",
      items: "1x Coastal Breakfast Set, 1x Espresso",
      total: 22.0,
      time: "09:30 AM",
      status: "Delivered",
    },
  ]);

  // Create / Edit Booking Modal state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    guestName: "",
    roomId: rooms?.[0]?.id || "",
    checkIn: "2026-12-19",
    nights: 2,
    guests: 2,
    status: "Confirmed",
    paymentStatus: "Unpaid",
  });

  // New Guest Request Modal state
  const [reqModal, setReqModal] = useState(false);
  const [newReq, setNewReq] = useState({
    room: "V-101",
    dept: "Housekeeping",
    priority: "Normal",
    note: "",
  });

  // Theme tokens — Coastal Teal (Light & Dark)
  const t = isDark
    ? {
        page: "bg-[#090d10] text-slate-100",
        sidebar: "bg-[#0d1216] border-white/[0.08]",
        header: "bg-[#090d10]/90 border-white/[0.08]",
        card: "bg-[#11171c] border-white/[0.08]",
        tableHead: "bg-white/[0.02] text-slate-400 border-white/[0.08]",
        rowHover: "hover:bg-white/[0.02]",
        input:
          "bg-[#11171c] border-white/10 text-slate-100 placeholder:text-slate-500 focus:border-[#24b59a]",
        textMain: "text-white",
        textSub: "text-slate-400",
        border: "border-white/[0.08]",
        divider: "divide-white/[0.06]",
        navActive: "bg-[#24b59a]/15 text-[#2dd4bf] font-semibold",
        navIdle: "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
        primaryBtn:
          "bg-[#24b59a] hover:bg-[#1fa38a] text-[#061316] font-semibold shadow-xs",
        outlineBtn:
          "border-white/15 text-slate-200 hover:bg-white/[0.06] bg-white/[0.02]",
      }
    : {
        page: "bg-[#F8F9FA] text-slate-900",
        sidebar: "bg-white border-slate-200",
        header: "bg-white/90 border-slate-200",
        card: "bg-white border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.03)]",
        tableHead: "bg-slate-50/80 text-slate-500 border-slate-200",
        rowHover: "hover:bg-slate-50/70",
        input:
          "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-[#0D7A72]",
        textMain: "text-slate-900",
        textSub: "text-slate-500",
        border: "border-slate-200",
        divider: "divide-slate-100",
        navActive: "bg-[#0D7A72] text-white font-medium shadow-xs",
        navIdle: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        primaryBtn:
          "bg-[#0D7A72] hover:bg-[#0A635C] text-white font-medium shadow-xs",
        outlineBtn:
          "border-slate-200 text-slate-700 hover:border-[#0D7A72]/40 hover:text-[#0D7A72] hover:bg-[#0D7A72]/[0.04] bg-white",
      };

  // Helpers
  const isUnpaid = (status) => status === "Pending" || status === "Unpaid";

  const getFoodTotal = (res) =>
    foodOrders
      .filter(
        (o) =>
          o.status !== "Cancelled" &&
          (o.bookingId === res.id || o.room === res.roomNumber),
      )
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const badgeStyle = (status) => {
    const map = {
      Confirmed: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      "Checked-In": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      "Checked-Out": "bg-slate-500/10 text-slate-600 dark:text-slate-400",
      Cancelled: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      Pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      Unpaid: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      Paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Clean: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Available: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Occupied: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      Booked: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      Dirty: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      Maintenance: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      Preparing: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      Delivered: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Open: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      "In Progress": "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      Resolved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    };
    return (
      <span
        className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-medium ${
          map[status] || "bg-slate-500/10 text-slate-600"
        }`}
      >
        {status}
      </span>
    );
  };

  // Metrics
  const arrivals = reservations.filter((r) => r.status === "Confirmed");
  const inHouseCount = reservations.filter(
    (r) => r.status === "Checked-In",
  ).length;
  const activeOrdersCount = foodOrders.filter(
    (o) => o.status === "Pending" || o.status === "Preparing",
  ).length;
  const openRequestsCount = requests.filter(
    (r) => r.status !== "Resolved",
  ).length;

  // Booking Create & Update handlers
  const openCreateBooking = () => {
    const defaultRoom =
      rooms.find((r) => r.status === "Clean" || r.status === "Available") ||
      rooms[0];
    setEditingBookingId(null);
    setBookingForm({
      guestName: "",
      roomId: defaultRoom?.id || "",
      checkIn: "2026-12-19",
      nights: 2,
      guests: 2,
      status: "Confirmed",
      paymentStatus: "Unpaid",
    });
    setBookingModalOpen(true);
  };

  const openEditBooking = (res) => {
    setEditingBookingId(res.id);
    setBookingForm({
      guestName: res.guestName || "",
      roomId: res.roomId || rooms?.[0]?.id || "",
      checkIn: res.checkIn || "2026-12-19",
      nights: Number(res.nights || 1),
      guests: Number(res.guests || 1),
      status: res.status || "Confirmed",
      paymentStatus: isUnpaid(res.paymentStatus) ? "Unpaid" : "Paid",
    });
    setBookingModalOpen(true);
  };

  const saveBooking = (e) => {
    e.preventDefault();
    const selectedRoom =
      rooms.find((r) => String(r.id) === String(bookingForm.roomId)) ||
      rooms[0];
    const nights = Math.max(1, Number(bookingForm.nights || 1));
    const guests = Math.max(1, Number(bookingForm.guests || 1));
    const nightlyRate = Number(selectedRoom?.price || selectedRoom?.rate || 180);
    const roomTotal = nightlyRate * nights;

    if (editingBookingId) {
      setReservations((prev) =>
        prev.map((r) =>
          r.id === editingBookingId
            ? {
                ...r,
                guestName: bookingForm.guestName.trim(),
                roomId: selectedRoom?.id ?? r.roomId,
                roomNumber: selectedRoom?.number ?? r.roomNumber,
                roomName: selectedRoom?.name ?? r.roomName,
                checkIn: bookingForm.checkIn,
                nights,
                guests,
                status: bookingForm.status,
                paymentStatus: bookingForm.paymentStatus,
                total: roomTotal,
              }
            : r,
        ),
      );
      logActivity(
        "Rathana Keo",
        `Updated booking #${editingBookingId} (${bookingForm.guestName.trim()})`,
        "ops",
      );
      onToast(`Booking #${editingBookingId} updated.`);
    } else {
      const newId = `SBR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const created = {
        id: newId,
        guestName: bookingForm.guestName.trim(),
        roomId: selectedRoom?.id,
        roomNumber: selectedRoom?.number || "V-101",
        roomName: selectedRoom?.name || "Resort Suite",
        checkIn: bookingForm.checkIn,
        nights,
        guests,
        status: bookingForm.status,
        paymentStatus: bookingForm.paymentStatus,
        total: roomTotal,
      };
      setReservations((prev) => [created, ...prev]);
      logActivity(
        "Rathana Keo",
        `Created booking #${newId} for ${created.guestName} (${created.roomNumber})`,
        "ops",
      );
      onToast(`Booking #${newId} created.`);
    }
    setBookingModalOpen(false);
  };

  // Check-in / Check-out / Orders handlers
  const doCheckIn = (res) => {
    const rm = rooms.find((x) => x.id === res.roomId);
    if (rm && rm.status !== "Clean" && rm.status !== "Available") {
      onToast(`Room ${rm.number} is ${rm.status}. Mark Clean first.`);
      return;
    }
    setReservations((p) =>
      p.map((x) => (x.id === res.id ? { ...x, status: "Checked-In" } : x)),
    );
    setRooms((p) =>
      p.map((x) => (x.id === res.roomId ? { ...x, status: "Occupied" } : x)),
    );
    logActivity(
      "Rathana Keo",
      `Checked in ${res.guestName} (${res.roomNumber})`,
      "ops",
    );
    onToast(`${res.guestName} checked into ${res.roomNumber}.`);
  };

  const doCheckOut = (res) => {
    setReservations((p) =>
      p.map((x) =>
        x.id === res.id
          ? { ...x, status: "Checked-Out", paymentStatus: "Paid" }
          : x,
      ),
    );
    setRooms((p) =>
      p.map((x) => (x.id === res.roomId ? { ...x, status: "Dirty" } : x)),
    );
    logActivity(
      "Rathana Keo",
      `Checked out ${res.guestName} (${res.roomNumber})`,
      "ops",
    );
    onToast(`${res.roomNumber} checked out & marked Dirty.`);
  };

  const updateOrderStatus = (id, nextStatus) => {
    setFoodOrders((p) =>
      p.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)),
    );
    onToast(`Order ${id} marked ${nextStatus}.`);
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "bookings",
      label: "Bookings & Billing",
      icon: BookOpen,
      count: arrivals.length + inHouseCount,
    },
    { id: "rooms", label: "Rooms", icon: BedDouble },
    {
      id: "orders",
      label: "F&B Orders",
      icon: UtensilsCrossed,
      count: activeOrdersCount,
    },
    {
      id: "requests",
      label: "Guest Requests",
      icon: ClipboardList,
      count: openRequestsCount,
    },
  ];

  const activeNav = navItems.find((n) => n.id === tab);

  const renderSidebar = (showClose = false) => (
    <div className="flex flex-col h-full">
      <div
        className={`h-16 px-5 flex items-center justify-between border-b ${t.border}`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0D7A72] text-white flex items-center justify-center">
            <Waves className="w-4 h-4" />
          </div>
          <div>
            <div className={`text-sm font-bold leading-none ${t.textMain}`}>
              Sea Breeze
            </div>
            <div className={`text-[11px] mt-0.5 ${t.textSub}`}>Staff Portal</div>
          </div>
        </div>
        {showClose && (
          <button
            onClick={() => setMobileNavOpen(false)}
            className={`p-1.5 rounded-lg cursor-pointer ${t.navIdle}`}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((it) => {
          const Icon = it.icon;
          const active = tab === it.id;
          return (
            <button
              key={it.id}
              onClick={() => {
                setTab(it.id);
                setMobileNavOpen(false);
              }}
              className={`w-full h-10 px-3 rounded-lg text-sm flex items-center justify-between cursor-pointer transition-colors ${
                active ? t.navActive : t.navIdle
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{it.label}</span>
              </span>
              {it.count > 0 && (
                <span
                  className={`text-xs font-mono-code px-1.5 py-0.5 rounded-md ${
                    active
                      ? "bg-white/20 text-current"
                      : isDark
                        ? "bg-white/10 text-slate-300"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {it.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className={`p-3 border-t ${t.border}`}>
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="min-w-0">
            <div className={`text-xs font-semibold truncate ${t.textMain}`}>
              Rathana Keo
            </div>
            <div className={`text-[11px] truncate ${t.textSub}`}>
              Front Desk Staff
            </div>
          </div>
          <button
            onClick={onSignOut}
            title="Sign Out"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex font-sans-resort ${t.page}`}>
      <aside
        className={`hidden lg:block sticky top-0 h-screen w-60 shrink-0 border-r ${t.sidebar}`}
      >
        {renderSidebar(false)}
      </aside>

      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className={`w-60 h-full border-r ${t.sidebar}`}
          >
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`sticky top-0 z-30 h-16 px-4 sm:px-8 backdrop-blur-md border-b flex items-center justify-between gap-4 ${t.header}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className={`lg:hidden p-2 rounded-lg border cursor-pointer ${t.outlineBtn}`}
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className={`text-lg font-semibold truncate ${t.textMain}`}>
              {activeNav?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block w-60">
              <Search
                className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${t.textSub}`}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search guest, room, ID..."
                className={`w-full h-9 pl-9 pr-3 rounded-lg border text-xs focus:outline-none ${t.input}`}
              />
            </div>

            <LanguageAndThemeBar
              lang={lang}
              setLang={setLang}
              isDark={isDark}
              setIsDark={setIsDark}
              currency={currency}
              setCurrency={setCurrency}
            />
          </div>
        </header>

        <main className="p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* 1. OVERVIEW */}
          {tab === "overview" && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Expected Arrivals",
                    value: arrivals.length,
                    go: "bookings",
                  },
                  {
                    label: "In-House Guests",
                    value: inHouseCount,
                    go: "bookings",
                  },
                  {
                    label: "Active F&B Orders",
                    value: activeOrdersCount,
                    go: "orders",
                  },
                  {
                    label: "Open Requests",
                    value: openRequestsCount,
                    go: "requests",
                  },
                ].map((k) => (
                  <button
                    key={k.label}
                    onClick={() => setTab(k.go)}
                    className={`p-5 rounded-xl border text-left cursor-pointer transition-colors ${t.card} ${t.rowHover}`}
                  >
                    <div className={`text-xs font-medium ${t.textSub}`}>
                      {k.label}
                    </div>
                    <div
                      className={`text-2xl font-bold font-mono-code mt-2 ${t.textMain}`}
                    >
                      {k.value}
                    </div>
                  </button>
                ))}
              </div>

              <div className={`rounded-xl border overflow-hidden ${t.card}`}>
                <div
                  className={`px-5 py-4 border-b flex items-center justify-between ${t.border}`}
                >
                  <h2 className={`text-sm font-semibold ${t.textMain}`}>
                    Today&apos;s Arrivals
                  </h2>
                  <button
                    onClick={() => setTab("bookings")}
                    className="text-xs font-medium text-[#0D7A72] dark:text-[#2dd4bf] hover:underline cursor-pointer"
                  >
                    View all bookings
                  </button>
                </div>

                {arrivals.length === 0 ? (
                  <div className={`p-8 text-center text-sm ${t.textSub}`}>
                    No pending arrivals for today.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead
                        className={`text-xs uppercase border-b ${t.tableHead}`}
                      >
                        <tr>
                          <th className="px-5 py-3 font-medium">Guest</th>
                          <th className="px-5 py-3 font-medium">Room</th>
                          <th className="px-5 py-3 font-medium">Payment</th>
                          <th className="px-5 py-3 font-medium text-right">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${t.divider}`}>
                        {arrivals.map((r) => {
                          const grandTotal =
                            Number(r.total || 0) + getFoodTotal(r);
                          return (
                            <tr key={r.id} className={t.rowHover}>
                              <td className="px-5 py-3.5">
                                <div className={`font-medium ${t.textMain}`}>
                                  {r.guestName}
                                </div>
                                <div
                                  className={`text-xs font-mono-code ${t.textSub}`}
                                >
                                  {r.id}
                                </div>
                              </td>
                              <td className={`px-5 py-3.5 text-xs ${t.textMain}`}>
                                {r.roomNumber} · {r.nights}n · {r.guests} guests
                              </td>
                              <td className="px-5 py-3.5">
                                {badgeStyle(
                                  isUnpaid(r.paymentStatus) ? "Unpaid" : "Paid",
                                )}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    onClick={() =>
                                      printOfficialReceipt(
                                        { ...r, total: grandTotal },
                                        currency,
                                      )
                                    }
                                    className={`h-8 px-3 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                  >
                                    Receipt
                                  </button>
                                  <button
                                    onClick={() => doCheckIn(r)}
                                    className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                                  >
                                    Check In
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* 2. BOOKINGS & BILLING (Create, View, Update, Check-in/Out, Billing, Payments) */}
          {tab === "bookings" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    "All",
                    "Pending",
                    "Confirmed",
                    "Checked-In",
                    "Checked-Out",
                    "Cancelled",
                    "Unpaid",
                  ].map((f) => (
                    <button
                      key={f}
                      onClick={() => setBookingFilter(f)}
                      className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer transition-colors ${
                        bookingFilter === f
                          ? `${t.primaryBtn} border-transparent`
                          : t.outlineBtn
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <button
                  onClick={openCreateBooking}
                  className={`h-9 px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Booking
                </button>
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead
                    className={`text-xs uppercase border-b ${t.tableHead}`}
                  >
                    <tr>
                      <th className="px-5 py-3 font-medium">Booking / Guest</th>
                      <th className="px-5 py-3 font-medium">Room</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium">
                        Bill (Room + Food)
                      </th>
                      <th className="px-5 py-3 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {reservations
                      .filter(
                        (r) =>
                          (bookingFilter === "All" ||
                            (bookingFilter === "Unpaid"
                              ? isUnpaid(r.paymentStatus)
                              : r.status === bookingFilter)) &&
                          (!search.trim() ||
                            r.guestName
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            r.id.toLowerCase().includes(search.toLowerCase()) ||
                            r.roomNumber
                              .toLowerCase()
                              .includes(search.toLowerCase())),
                      )
                      .map((r) => {
                        const food = getFoodTotal(r);
                        const total = Number(r.total || 0) + food;
                        const unpaid = isUnpaid(r.paymentStatus);
                        return (
                          <tr key={r.id} className={t.rowHover}>
                            <td className="px-5 py-4">
                              <div className={`font-medium ${t.textMain}`}>
                                {r.guestName}
                              </div>
                              <div
                                className={`text-xs font-mono-code ${t.textSub}`}
                              >
                                #{r.id}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div
                                className={`text-xs font-medium ${t.textMain}`}
                              >
                                {r.roomNumber} · {r.roomName}
                              </div>
                              <div className={`text-xs ${t.textSub}`}>
                                {r.nights} nights · {r.guests} guests
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap gap-1.5">
                                {badgeStyle(r.status)}
                                {badgeStyle(unpaid ? "Unpaid" : "Paid")}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div
                                className={`font-mono-code font-semibold ${t.textMain}`}
                              >
                                {formatMoney(total, currency)}
                              </div>
                              <div
                                className={`text-[11px] font-mono-code ${t.textSub}`}
                              >
                                Room {formatMoney(r.total, currency)} + Food{" "}
                                {formatMoney(food, currency)}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => openEditBooking(r)}
                                  title="Edit Booking"
                                  className={`h-8 px-2.5 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() =>
                                    printOfficialReceipt(
                                      { ...r, total },
                                      currency,
                                    )
                                  }
                                  title="Print Receipt"
                                  className={`h-8 px-2.5 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                >
                                  <Receipt className="w-3.5 h-3.5" />
                                </button>
                                {unpaid && permissions?.payments && (
                                  <button
                                    onClick={() => {
                                      setReservations((p) =>
                                        p.map((x) =>
                                          x.id === r.id
                                            ? { ...x, paymentStatus: "Paid" }
                                            : x,
                                        ),
                                      );
                                      onToast(`Marked #${r.id} as Paid.`);
                                    }}
                                    className={`h-8 px-3 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                  >
                                    Mark Paid
                                  </button>
                                )}
                                {r.status === "Confirmed" && (
                                  <button
                                    onClick={() => doCheckIn(r)}
                                    className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                                  >
                                    Check In
                                  </button>
                                )}
                                {r.status === "Checked-In" && (
                                  <button
                                    onClick={() => doCheckOut(r)}
                                    className="h-8 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium cursor-pointer"
                                  >
                                    Check Out
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ROOMS */}
          {tab === "rooms" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {["All", "Clean", "Occupied", "Dirty", "Maintenance"].map(
                  (st) => {
                    const cnt =
                      st === "All"
                        ? rooms.length
                        : rooms.filter((r) => r.status === st).length;
                    return (
                      <button
                        key={st}
                        onClick={() => setRoomFilter(st)}
                        className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer transition-colors ${
                          roomFilter === st
                            ? `${t.primaryBtn} border-transparent`
                            : t.outlineBtn
                        }`}
                      >
                        {st} ({cnt})
                      </button>
                    );
                  },
                )}
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead
                    className={`text-xs uppercase border-b ${t.tableHead}`}
                  >
                    <tr>
                      <th className="px-5 py-3 font-medium">Room</th>
                      <th className="px-5 py-3 font-medium">Category</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">
                        Update Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {rooms
                      .filter(
                        (r) =>
                          (roomFilter === "All" || r.status === roomFilter) &&
                          (!search.trim() ||
                            r.number
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            r.name
                              .toLowerCase()
                              .includes(search.toLowerCase())),
                      )
                      .map((rm) => (
                        <tr key={rm.id} className={t.rowHover}>
                          <td className="px-5 py-3.5">
                            <span
                              className={`font-mono-code font-semibold mr-2 ${t.textMain}`}
                            >
                              {rm.number}
                            </span>
                            <span className={t.textSub}>{rm.name}</span>
                          </td>
                          <td className={`px-5 py-3.5 text-xs ${t.textSub}`}>
                            {rm.category}
                          </td>
                          <td className="px-5 py-3.5">
                            {badgeStyle(rm.status)}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-block w-36">
                              <StyledSelect
                                value={rm.status}
                                onChange={(e) => {
                                  setRooms((p) =>
                                    p.map((x) =>
                                      x.id === rm.id
                                        ? { ...x, status: e.target.value }
                                        : x,
                                    ),
                                  );
                                  onToast(
                                    `${rm.number} marked ${e.target.value}.`,
                                  );
                                }}
                                isDark={isDark}
                              >
                                <option>Clean</option>
                                <option>Occupied</option>
                                <option>Dirty</option>
                                <option>Maintenance</option>
                              </StyledSelect>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. F&B ORDERS */}
          {tab === "orders" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {["All", "Pending", "Preparing", "Delivered", "Cancelled"].map(
                  (f) => (
                    <button
                      key={f}
                      onClick={() => setOrderFilter(f)}
                      className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer transition-colors ${
                        orderFilter === f
                          ? `${t.primaryBtn} border-transparent`
                          : t.outlineBtn
                      }`}
                    >
                      {f}
                    </button>
                  ),
                )}
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead
                    className={`text-xs uppercase border-b ${t.tableHead}`}
                  >
                    <tr>
                      <th className="px-5 py-3 font-medium">Order / Room</th>
                      <th className="px-5 py-3 font-medium">Items</th>
                      <th className="px-5 py-3 font-medium">Total</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {foodOrders
                      .filter(
                        (o) =>
                          (orderFilter === "All" || o.status === orderFilter) &&
                          (!search.trim() ||
                            o.guest
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            o.room
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            o.id.toLowerCase().includes(search.toLowerCase())),
                      )
                      .map((ord) => (
                        <tr key={ord.id} className={t.rowHover}>
                          <td className="px-5 py-4">
                            <div className={`font-medium ${t.textMain}`}>
                              {ord.room} · {ord.guest}
                            </div>
                            <div
                              className={`text-xs font-mono-code ${t.textSub}`}
                            >
                              {ord.id} · {ord.time}
                            </div>
                          </td>
                          <td className={`px-5 py-4 text-xs ${t.textMain}`}>
                            {ord.items}
                          </td>
                          <td
                            className={`px-5 py-4 font-mono-code font-medium ${t.textMain}`}
                          >
                            {formatMoney(ord.total, currency)}
                          </td>
                          <td className="px-5 py-4">
                            {badgeStyle(ord.status)}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex gap-2">
                              {ord.status === "Pending" && (
                                <button
                                  onClick={() =>
                                    updateOrderStatus(ord.id, "Preparing")
                                  }
                                  className={`h-8 px-3 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                >
                                  Prepare
                                </button>
                              )}
                              {(ord.status === "Pending" ||
                                ord.status === "Preparing") && (
                                <button
                                  onClick={() =>
                                    updateOrderStatus(ord.id, "Delivered")
                                  }
                                  className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                                >
                                  Deliver
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. GUEST REQUESTS */}
          {tab === "requests" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {["All", "Open", "In Progress", "Resolved"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setReqFilter(f)}
                      className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer transition-colors ${
                        reqFilter === f
                          ? `${t.primaryBtn} border-transparent`
                          : t.outlineBtn
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setReqModal(true)}
                  className={`h-9 px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Request
                </button>
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead
                    className={`text-xs uppercase border-b ${t.tableHead}`}
                  >
                    <tr>
                      <th className="px-5 py-3 font-medium">Room / Dept</th>
                      <th className="px-5 py-3 font-medium">Request</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {requests
                      .filter(
                        (q) =>
                          (reqFilter === "All" || q.status === reqFilter) &&
                          (!search.trim() ||
                            q.room
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            q.note
                              .toLowerCase()
                              .includes(search.toLowerCase())),
                      )
                      .map((q) => (
                        <tr key={q.id} className={t.rowHover}>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div
                              className={`font-mono-code font-semibold ${t.textMain}`}
                            >
                              {q.room}
                            </div>
                            <div className={`text-xs ${t.textSub}`}>
                              {q.dept} · {q.elapsed}
                            </div>
                          </td>
                          <td className={`px-5 py-4 text-xs ${t.textMain}`}>
                            {q.note}
                          </td>
                          <td className="px-5 py-4">{badgeStyle(q.status)}</td>
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex gap-2">
                              {q.status === "Open" && (
                                <button
                                  onClick={() =>
                                    setRequests((p) =>
                                      p.map((x) =>
                                        x.id === q.id
                                          ? { ...x, status: "In Progress" }
                                          : x,
                                      ),
                                    )
                                  }
                                  className={`h-8 px-3 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                >
                                  Start
                                </button>
                              )}
                              {q.status !== "Resolved" && (
                                <button
                                  onClick={() => {
                                    setRequests((p) =>
                                      p.map((x) =>
                                        x.id === q.id
                                          ? { ...x, status: "Resolved" }
                                          : x,
                                      ),
                                    );
                                    onToast("Request resolved.");
                                  }}
                                  className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                                >
                                  Resolve
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Create / Edit Booking Modal */}
      {bookingModalOpen && (
        <div
          onClick={() => setBookingModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={saveBooking}
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full p-6 rounded-xl border space-y-4 shadow-xl ${t.card}`}
          >
            <div className="flex items-center justify-between">
              <h3 className={`text-base font-semibold ${t.textMain}`}>
                {editingBookingId
                  ? `Update Booking #${editingBookingId}`
                  : "Create Walk-In Booking"}
              </h3>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className={`p-1 rounded-lg cursor-pointer ${t.navIdle}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className={`text-xs font-medium ${t.textSub}`}>
                  Guest Name
                </label>
                <input
                  required
                  value={bookingForm.guestName}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, guestName: e.target.value })
                  }
                  placeholder="e.g., Sokha Meas"
                  className={`mt-1 w-full h-10 px-3 rounded-lg border text-sm focus:outline-none ${t.input}`}
                />
              </div>

              <div>
                <label className={`text-xs font-medium ${t.textSub}`}>
                  Room
                </label>
                <div className="mt-1">
                  <StyledSelect
                    value={bookingForm.roomId}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, roomId: e.target.value })
                    }
                    isDark={isDark}
                  >
                    {rooms.map((rm) => (
                      <option key={rm.id} value={rm.id}>
                        {rm.number} — {rm.name} ({rm.status})
                      </option>
                    ))}
                  </StyledSelect>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={`text-xs font-medium ${t.textSub}`}>
                    Check-In
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingForm.checkIn}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, checkIn: e.target.value })
                    }
                    className={`mt-1 w-full h-10 px-2.5 rounded-lg border text-xs font-mono-code focus:outline-none ${t.input}`}
                  />
                </div>
                <div>
                  <label className={`text-xs font-medium ${t.textSub}`}>
                    Nights
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={bookingForm.nights}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, nights: e.target.value })
                    }
                    className={`mt-1 w-full h-10 px-3 rounded-lg border text-sm font-mono-code focus:outline-none ${t.input}`}
                  />
                </div>
                <div>
                  <label className={`text-xs font-medium ${t.textSub}`}>
                    Guests
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={bookingForm.guests}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, guests: e.target.value })
                    }
                    className={`mt-1 w-full h-10 px-3 rounded-lg border text-sm font-mono-code focus:outline-none ${t.input}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-xs font-medium ${t.textSub}`}>
                    Booking Status
                  </label>
                  <div className="mt-1">
                    <StyledSelect
                      value={bookingForm.status}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          status: e.target.value,
                        })
                      }
                      isDark={isDark}
                    >
                      <option>Pending</option>
                      <option>Confirmed</option>
                      <option>Checked-In</option>
                      <option>Checked-Out</option>
                      <option>Cancelled</option>
                    </StyledSelect>
                  </div>
                </div>
                <div>
                  <label className={`text-xs font-medium ${t.textSub}`}>
                    Payment Status
                  </label>
                  <div className="mt-1">
                    <StyledSelect
                      value={bookingForm.paymentStatus}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          paymentStatus: e.target.value,
                        })
                      }
                      isDark={isDark}
                    >
                      <option>Unpaid</option>
                      <option>Paid</option>
                    </StyledSelect>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className={`h-9 px-4 rounded-lg border text-xs font-medium cursor-pointer ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`h-9 px-4 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
              >
                {editingBookingId ? "Save Changes" : "Create Booking"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Guest Request Modal */}
      {reqModal && (
        <div
          onClick={() => setReqModal(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setRequests((p) => [
                {
                  id: `REQ-${Date.now()}`,
                  room: newReq.room,
                  guest: "In-House Guest",
                  dept: newReq.dept,
                  priority: newReq.priority,
                  note: newReq.note,
                  elapsed: "Just now",
                  overdue: false,
                  assigned: "Rathana K.",
                  status: "Open",
                },
                ...p,
              ]);
              setNewReq({
                room: "V-101",
                dept: "Housekeeping",
                priority: "Normal",
                note: "",
              });
              setReqModal(false);
              onToast("Guest request logged.");
            }}
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full p-6 rounded-xl border space-y-4 shadow-xl ${t.card}`}
          >
            <h3 className={`text-base font-semibold ${t.textMain}`}>
              Log Guest Request
            </h3>
            <input
              required
              value={newReq.room}
              onChange={(e) => setNewReq({ ...newReq, room: e.target.value })}
              placeholder="Room (e.g., V-101)"
              className={`w-full h-10 px-3 rounded-lg border text-sm focus:outline-none ${t.input}`}
            />
            <StyledSelect
              value={newReq.dept}
              onChange={(e) => setNewReq({ ...newReq, dept: e.target.value })}
              isDark={isDark}
            >
              <option>Housekeeping</option>
              <option>Front Desk</option>
              <option>F&amp;B</option>
            </StyledSelect>
            <textarea
              required
              rows={3}
              value={newReq.note}
              onChange={(e) => setNewReq({ ...newReq, note: e.target.value })}
              placeholder="Request details..."
              className={`w-full p-3 rounded-lg border text-sm focus:outline-none ${t.input}`}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReqModal(false)}
                className={`h-9 px-4 rounded-lg border text-xs font-medium cursor-pointer ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`h-9 px-4 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}