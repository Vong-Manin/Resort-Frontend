"use client";

/**
 * Front Desk staff portal (dark SaaS layout).
 * Modules: Daily operations queue, Check-in/check-out desk, Room status board,
 * Service bookings schedule, Live guest requests, Staff schedules, and Supply log.
 * Access to Schedules and Supply Log respects Owner permission toggles.
 */

import React, { useState } from "react";
import {
  ArrowRight,
  BedDouble,
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  ClipboardList,
  ConciergeBell,
  LayoutDashboard,
  Lock,
  Menu,
  Package,
  Search,
  ShieldAlert,
  Square,
  Waves,
  X,
} from "lucide-react";
import { formatMoney, printOfficialReceipt } from "../../utils/helpers";
import {
  StatusBadge,
  StyledSelect,
} from "../../components/common/UIPrimitives";
import { LanguageAndThemeBar } from "../../components/common/LanguageAndThemeBar";

export function AdminDesk({
  rooms,
  setRooms,
  reservations,
  setReservations,
  serviceBookings,
  setServiceBookings,
  requests,
  setRequests,
  staff,
  inventory,
  setInventory,
  permissions,
  lang,
  setLang,
  isDark,
  setIsDark,
  currency,
  setCurrency,
  onLockScreen,
  onSignOut,
  onToast,
  logActivity,
}) {
  const [tab, setTab] = useState("daily");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [roomFilter, setRoomFilter] = useState("All");
  const [roomViewMode, setRoomViewMode] = useState("grid");
  const [checkSearch, setCheckSearch] = useState("");
  const [checkFilter, setCheckFilter] = useState("All");
  const [srvFilter, setSrvFilter] = useState("All");
  const [reqFilter, setReqFilter] = useState("All");
  const [reqModal, setReqModal] = useState(false);
  const [newReq, setNewReq] = useState({
    room: "V-101",
    dept: "Housekeeping",
    priority: "Normal",
    note: "",
  });
  const [tasks, setTasks] = useState([
    {
      id: "T-1",
      text: "Inspect V-101 welcome fruit & cold towels",
      due: "13:00",
      done: true,
    },
    {
      id: "T-2",
      text: "Confirm SUV airport transfer for V-101",
      due: "15:00",
      done: false,
    },
    {
      id: "T-3",
      text: "Verify S-203 housekeeping turnaround",
      due: "16:30",
      done: false,
    },
  ]);
  const [newTaskText, setNewTaskText] = useState("");
  const [usageLogs, setUsageLogs] = useState([
    {
      id: "U-1",
      time: "09:10 AM",
      item: "Organic Cotton Bath Towels",
      delta: "-4 pcs",
      note: "Restock V-102",
    },
  ]);

  const arrivals = reservations.filter((r) => r.status === "Confirmed");
  const inHouse = reservations.filter((r) => r.status === "Checked-In");
  const dirtyCount = rooms.filter((r) => r.status === "Dirty").length;
  const openReqs = requests.filter((r) => r.status !== "Resolved").length;

  const doCheckIn = (res) => {
    const rm = rooms.find((x) => x.id === res.roomId);
    if (rm && rm.status !== "Clean") {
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
      `Checked in ${res.guestName} to ${res.roomNumber}`,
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
      `Checked out ${res.guestName} from ${res.roomNumber}`,
      "ops",
    );
    onToast(`${res.roomNumber} checked out & flagged Dirty for housekeeping.`);
  };

  const navItems = [
    { id: "daily", label: "Daily Operations", icon: LayoutDashboard },
    {
      id: "checkin",
      label: "Check-In & Out",
      icon: BookOpen,
      badge: arrivals.length + inHouse.length,
    },
    { id: "room-status", label: "Room Status Board", icon: BedDouble },
    { id: "services", label: "Service Bookings", icon: ConciergeBell },
    {
      id: "requests",
      label: "Live Guest Requests",
      icon: ClipboardList,
      badge: openReqs,
    },
    {
      id: "schedules",
      label: "Staff Schedules",
      icon: CalendarDays,
      locked: !permissions.schedules,
    },
    {
      id: "inventory",
      label: "Supply Log",
      icon: Package,
      locked: !permissions.inventory,
    },
  ];

  const selectTab = (nextTab) => {
    setTab(nextTab);
    setMobileNavOpen(false);
  };

  const renderSidebarContent = (showClose = false) => (
    <>
      <div className="h-16 px-5 shrink-0 flex items-center justify-between gap-2.5 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center">
            <Waves className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-luxury text-xl font-semibold leading-none">
              Sea Breeze
            </div>
            <div className="text-[10px] font-bold tracking-[0.2em] text-teal-400 uppercase mt-0.5">
              Front Desk Portal
            </div>
          </div>
        </div>
        {showClose && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map((it) => {
          const Icon = it.icon;
          const active = tab === it.id;
          return (
            <button
              key={it.id}
              onClick={() => selectTab(it.id)}
              className={`w-full h-10 px-3 rounded-xl text-sm font-medium flex items-center justify-between cursor-pointer transition-colors ${active ? "bg-teal-600 text-white font-bold" : "text-slate-300 hover:bg-white/[0.06]"}`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" /> {it.label}
              </span>
              {it.locked ? (
                <Lock className="w-3.5 h-3.5 text-rose-400" />
              ) : it.badge > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono-code bg-white/15">
                  {it.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
      <div className="p-4 shrink-0 border-t border-white/[0.08] space-y-2.5">
        <div className="text-xs">
          <div className="font-bold text-white">Rathana Keo</div>
          <div className="text-teal-400">Morning Shift · Front Desk</div>
        </div>
        <button
          onClick={onSignOut}
          className="w-full h-9 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-[#0b1215] text-slate-100 font-sans-resort">
      {/* Fixed desktop sidebar */}
      <aside className="hidden lg:flex sticky top-0 h-screen w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#080e11]">
        {renderSidebarContent(false)}
      </aside>

      {/* Slide-over sidebar drawer for smaller viewports */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-64 h-full flex flex-col border-r border-white/[0.08] bg-[#080e11] shadow-2xl"
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-[#0b1215]/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-[#111c21] border border-white/10 hover:border-teal-400 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4 text-teal-400" />
            </button>
            <span className="px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-bold">
              Dec 15, 2026 · Shift Active
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onLockScreen}
              className="h-9 px-3 rounded-xl bg-[#111c21] border border-white/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-teal-400" /> Lock
            </button>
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

        <main className="p-6 space-y-6 dash-enter max-w-[1440px] w-full mx-auto">
          {tab === "daily" && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    l: "Expected Arrivals",
                    v: arrivals.length,
                    go: "checkin",
                    tone: "text-emerald-400",
                  },
                  {
                    l: "In-House Guests",
                    v: inHouse.length,
                    go: "checkin",
                    tone: "text-sky-400",
                  },
                  {
                    l: "Dirty Turnaround",
                    v: dirtyCount,
                    go: "room-status",
                    tone: "text-amber-400",
                  },
                  {
                    l: "Open Requests",
                    v: openReqs,
                    go: "requests",
                    tone: "text-rose-400",
                  },
                ].map((k) => (
                  <button
                    key={k.l}
                    onClick={() => setTab(k.go)}
                    className="p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] hover:border-teal-400/50 text-left group cursor-pointer transition-all"
                  >
                    <div className="flex justify-between items-center text-xs text-slate-300">
                      <span>{k.l}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div
                      className={`text-2xl font-bold font-mono-code mt-1 ${k.tone}`}
                    >
                      {k.v}
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 space-y-4">
                  <div className="p-5 rounded-2xl bg-[#111c21] border border-white/[0.08] space-y-3">
                    <h2 className="text-base font-bold">
                      Express Arrivals Queue
                    </h2>
                    {arrivals.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        All arrivals processed.
                      </p>
                    ) : (
                      arrivals.map((r) => {
                        const rm = rooms.find((x) => x.id === r.roomId);
                        const overdue = r.checkIn < "2026-12-15";
                        return (
                          <div
                            key={r.id}
                            className="p-4 rounded-xl bg-[#0b1215] border border-white/[0.08] flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold">{r.guestName}</span>
                                <span className="font-mono-code text-xs text-[#E5C17B]">
                                  #{r.id}
                                </span>
                                {overdue && (
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300">
                                    Overdue Arrival
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                                <span>
                                  {r.roomNumber} · {r.nights}n · {r.guests}{" "}
                                  guests
                                </span>
                                <StatusBadge status={r.paymentStatus} />
                                {rm && <StatusBadge status={rm.status} />}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  printOfficialReceipt(r, currency)
                                }
                                className="h-9 px-3 rounded-xl border border-white/15 text-xs font-semibold cursor-pointer"
                              >
                                Receipt
                              </button>
                              <button
                                onClick={() => doCheckIn(r)}
                                className="h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                              >
                                Check In
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="lg:col-span-4 p-5 rounded-2xl bg-[#111c21] border border-white/[0.08] space-y-4">
                  <h2 className="text-base font-bold">Shift Checklist</h2>
                  <div className="space-y-2">
                    {tasks.map((tk) => (
                      <button
                        key={tk.id}
                        onClick={() =>
                          setTasks((p) =>
                            p.map((x) =>
                              x.id === tk.id ? { ...x, done: !x.done } : x,
                            ),
                          )
                        }
                        className="w-full p-3 rounded-xl bg-[#0b1215] border border-white/[0.06] flex items-start gap-2.5 text-left cursor-pointer"
                      >
                        {tk.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div
                            className={`text-xs font-medium ${tk.done ? "line-through text-slate-500" : "text-slate-200"}`}
                          >
                            {tk.text}
                          </div>
                          <div className="text-[11px] font-mono-code text-slate-400 mt-0.5">
                            Due {tk.due}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newTaskText.trim()) return;
                      setTasks((p) => [
                        ...p,
                        {
                          id: `T-${Date.now()}`,
                          text: newTaskText.trim(),
                          due: "18:00",
                          done: false,
                        },
                      ]);
                      setNewTaskText("");
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      placeholder="+ Add shift task..."
                      className="flex-1 h-9 px-3 rounded-xl bg-[#0b1215] border border-white/10 text-xs"
                    />
                    <button
                      type="submit"
                      className="h-9 px-3 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                </div>
              </div>
            </>
          )}

          {tab === "checkin" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">
                  Check-In &amp; Check-Out Desk
                </h1>
                <input
                  value={checkSearch}
                  onChange={(e) => setCheckSearch(e.target.value)}
                  placeholder="Search guest, ID, or room..."
                  className="h-10 px-4 rounded-xl bg-[#111c21] border border-white/10 text-sm w-64"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  "All",
                  "Confirmed",
                  "Checked-In",
                  "Checked-Out",
                  "Pending Payment",
                ].map((f) => (
                  <button
                    key={f}
                    onClick={() => setCheckFilter(f)}
                    className={`h-9 px-4 rounded-xl text-xs font-bold border cursor-pointer ${checkFilter === f ? "bg-teal-600 text-white border-teal-600" : "bg-[#111c21] border-white/10 text-slate-300"}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                {reservations
                  .filter(
                    (r) =>
                      (checkFilter === "All" ||
                        (checkFilter === "Pending Payment"
                          ? r.paymentStatus === "Pending"
                          : r.status === checkFilter)) &&
                      (!checkSearch ||
                        r.guestName
                          .toLowerCase()
                          .includes(checkSearch.toLowerCase()) ||
                        r.id.toLowerCase().includes(checkSearch.toLowerCase())),
                  )
                  .map((r) => {
                    const rm = rooms.find((x) => x.id === r.roomId);
                    return (
                      <div
                        key={r.id}
                        className="p-5 rounded-2xl bg-[#111c21] border border-white/[0.08] flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-code font-bold text-[#E5C17B]">
                              #{r.id}
                            </span>
                            <span className="font-bold text-base">
                              {r.guestName}
                            </span>
                            <StatusBadge status={r.status} />
                            <StatusBadge status={r.paymentStatus} />
                          </div>
                          <div className="text-xs text-slate-300">
                            {r.roomNumber} · {r.roomName} · {r.nights} nights ·{" "}
                            {r.guests} guests {rm && `· Room: ${rm.status}`}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-code font-bold text-base mr-2">
                            {formatMoney(r.total, currency)}
                          </span>
                          {r.paymentStatus === "Pending" &&
                            permissions.payments && (
                              <button
                                onClick={() => {
                                  setReservations((p) =>
                                    p.map((x) =>
                                      x.id === r.id
                                        ? { ...x, paymentStatus: "Paid" }
                                        : x,
                                    ),
                                  );
                                  onToast(`Collected payment for #${r.id}.`);
                                }}
                                className="h-9 px-3.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold cursor-pointer"
                              >
                                Collect Payment
                              </button>
                            )}
                          <button
                            onClick={() => printOfficialReceipt(r, currency)}
                            className="h-9 px-3 rounded-xl border border-white/15 text-xs font-semibold cursor-pointer"
                          >
                            Receipt
                          </button>
                          {r.status === "Confirmed" && (
                            <button
                              onClick={() => doCheckIn(r)}
                              className="h-9 px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Confirm Check-In
                            </button>
                          )}
                          {r.status === "Checked-In" && (
                            <button
                              onClick={() => doCheckOut(r)}
                              className="h-9 px-4 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Check Out
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {tab === "room-status" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold">
                    Live Housekeeping &amp; Suite Readiness Board
                  </h1>
                  <p className="text-sm text-slate-300">
                    Grouped by Villas, Suites, and Deluxe Rooms with instant
                    status updates.
                  </p>
                </div>
                <div className="flex bg-[#111c21] p-1 rounded-xl border border-white/10">
                  {["grid", "list"].map((m) => (
                    <button
                      key={m}
                      onClick={() => setRoomViewMode(m)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${roomViewMode === m ? "bg-teal-600 text-white" : "text-slate-300"}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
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
                        className={`h-9 px-3.5 rounded-xl text-xs font-bold border cursor-pointer ${roomFilter === st ? "bg-teal-600 text-white border-teal-600" : "bg-[#111c21] border-white/10 text-slate-300"}`}
                      >
                        {st} ({cnt})
                      </button>
                    );
                  },
                )}
              </div>
              {["Villa", "Suite", "Deluxe"].map((cat) => {
                const list = rooms.filter(
                  (r) =>
                    r.category === cat &&
                    (roomFilter === "All" || r.status === roomFilter),
                );
                if (list.length === 0) return null;
                return (
                  <div key={cat} className="space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#E5C17B]">
                      {cat}s ({list.length})
                    </h2>
                    {roomViewMode === "grid" ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {list.map((rm) => {
                          const borderL =
                            rm.status === "Clean"
                              ? "border-l-emerald-400"
                              : rm.status === "Occupied"
                                ? "border-l-sky-400"
                                : rm.status === "Dirty"
                                  ? "border-l-amber-400"
                                  : "border-l-rose-400";
                          return (
                            <div
                              key={rm.id}
                              className={`p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] border-l-4 ${borderL} space-y-3`}
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-mono-code font-bold text-base">
                                  {rm.number}
                                </span>
                                <StatusBadge status={rm.status} />
                              </div>
                              <div className="text-sm font-semibold truncate">
                                {rm.name}
                              </div>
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
                                    `${rm.number} updated to ${e.target.value}.`,
                                  );
                                }}
                                isDark={true}
                              >
                                <option>Clean</option>
                                <option>Occupied</option>
                                <option>Dirty</option>
                                <option>Maintenance</option>
                              </StyledSelect>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-[#111c21] border border-white/[0.08] divide-y divide-white/[0.06]">
                        {list.map((rm) => (
                          <div
                            key={rm.id}
                            className="px-5 py-3 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div>
                              <span className="font-mono-code font-bold text-[#E5C17B] mr-2">
                                {rm.number}
                              </span>
                              <span className="font-semibold text-sm">
                                {rm.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <StatusBadge status={rm.status} />
                              <StyledSelect
                                value={rm.status}
                                onChange={(e) =>
                                  setRooms((p) =>
                                    p.map((x) =>
                                      x.id === rm.id
                                        ? { ...x, status: e.target.value }
                                        : x,
                                    ),
                                  )
                                }
                                isDark={true}
                                className="w-36"
                              >
                                <option>Clean</option>
                                <option>Occupied</option>
                                <option>Dirty</option>
                                <option>Maintenance</option>
                              </StyledSelect>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === "services" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">
                  Today&apos;s Service Bookings Schedule
                </h1>
                <div className="flex gap-2">
                  {["All", "Scheduled", "In Progress", "Completed"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setSrvFilter(f)}
                      className={`h-9 px-3.5 rounded-xl text-xs font-bold border cursor-pointer ${srvFilter === f ? "bg-teal-600 text-white border-teal-600" : "bg-[#111c21] border-white/10 text-slate-300"}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {serviceBookings
                  .filter((s) => srvFilter === "All" || s.status === srvFilter)
                  .map((sb) => (
                    <div
                      key={sb.id}
                      className="p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <span className="px-3 py-1.5 rounded-xl bg-teal-500/15 text-teal-300 font-mono-code font-bold text-sm">
                          {sb.time}
                        </span>
                        <div>
                          <div className="font-bold">{sb.service}</div>
                          <div className="text-xs text-slate-300">
                            {sb.guest} ({sb.room}) · Staff: {sb.staff} ·{" "}
                            {sb.payment}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={sb.status} />
                        {sb.status !== "Completed" && (
                          <button
                            onClick={() => {
                              setServiceBookings((p) =>
                                p.map((x) =>
                                  x.id === sb.id
                                    ? { ...x, status: "Completed" }
                                    : x,
                                ),
                              );
                              onToast("Service marked Completed.");
                            }}
                            className="h-9 px-3.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {tab === "requests" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">Live Guest Requests</h1>
                <button
                  onClick={() => setReqModal(true)}
                  className="h-10 px-4 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
                >
                  + Log Guest Request
                </button>
              </div>
              <div className="flex gap-2">
                {["All", "Open", "In Progress", "Resolved"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setReqFilter(f)}
                    className={`h-9 px-4 rounded-xl text-xs font-bold border cursor-pointer ${reqFilter === f ? "bg-teal-600 text-white border-teal-600" : "bg-[#111c21] border-white/10 text-slate-300"}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                {requests
                  .filter((q) => reqFilter === "All" || q.status === reqFilter)
                  .map((q) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-code font-bold text-[#E5C17B]">
                            {q.room}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white/10">
                            {q.dept}
                          </span>
                          <StatusBadge status={q.priority} />
                          <span
                            className={`text-xs font-mono-code ${q.overdue ? "text-rose-400 font-bold" : "text-slate-400"}`}
                          >
                            {q.elapsed}
                          </span>
                        </div>
                        <div className="text-sm font-semibold">{q.note}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={q.status} />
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
                            className="h-9 px-3 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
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
                              onToast("Guest request resolved.");
                            }}
                            className="h-9 px-3.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {tab === "schedules" &&
            (!permissions.schedules ? (
              <div className="p-12 rounded-3xl bg-[#111c21] border border-rose-500/30 text-center space-y-3">
                <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto" />
                <h2 className="text-xl font-bold">
                  403 — Access Restricted by Owner
                </h2>
                <p className="text-sm text-slate-400">
                  The Managing Owner has restricted Staff Schedules for your
                  account.
                </p>
                <button
                  onClick={() => setTab("daily")}
                  className="h-10 px-5 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
                >
                  Return to Daily Operations
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold">
                  Today&apos;s Staff Shift Roster
                </h1>
                <div className="rounded-2xl bg-[#111c21] border border-white/[0.08] overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#0b1215] text-xs text-slate-400 uppercase">
                      <tr>
                        <th className="text-left px-5 py-3">Staff</th>
                        <th className="text-left px-5 py-3">Dept</th>
                        <th className="text-left px-5 py-3">Shift</th>
                        <th className="text-left px-5 py-3">Attendance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {staff.map((s) => (
                        <tr key={s.id}>
                          <td className="px-5 py-3.5 font-semibold">
                            {s.name}
                          </td>
                          <td className="px-5 py-3.5 text-slate-300">
                            {s.dept}
                          </td>
                          <td className="px-5 py-3.5 text-sky-300">
                            {s.shift} · {s.hours}
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={s.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

          {tab === "inventory" &&
            (!permissions.inventory ? (
              <div className="p-12 rounded-3xl bg-[#111c21] border border-rose-500/30 text-center space-y-3">
                <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto" />
                <h2 className="text-xl font-bold">
                  403 — Access Restricted by Owner
                </h2>
                <p className="text-sm text-slate-400">
                  Supply Log access is currently disabled in Owner Staff
                  Permissions.
                </p>
                <button
                  onClick={() => setTab("daily")}
                  className="h-10 px-5 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
                >
                  Return to Daily Operations
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <h1 className="text-2xl font-bold">
                  Front-Desk Supply Usage Log
                </h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {inventory.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-mono-code text-slate-400">
                          {inv.code} · {inv.category}
                        </div>
                        <div className="font-bold">{inv.name}</div>
                        <div
                          className={`text-sm font-mono-code font-bold mt-1 ${inv.qty <= inv.threshold ? "text-rose-400" : "text-emerald-400"}`}
                        >
                          {inv.qty} {inv.unit}{" "}
                          {inv.qty <= inv.threshold && "(Low Stock)"}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setInventory((p) =>
                            p.map((x) =>
                              x.id === inv.id
                                ? { ...x, qty: Math.max(0, x.qty - 1) }
                                : x,
                            ),
                          );
                          setUsageLogs((u) => [
                            {
                              id: `U-${Date.now()}`,
                              time: "Just now",
                              item: inv.name,
                              delta: `-1 ${inv.unit}`,
                              note: "Front Desk Usage",
                            },
                            ...u,
                          ]);
                        }}
                        className="h-9 px-3.5 rounded-xl bg-amber-500/15 text-amber-300 text-xs font-bold cursor-pointer"
                      >
                        Log Usage (-1)
                      </button>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] space-y-2">
                  <div className="text-xs font-bold uppercase text-slate-400">
                    Recent Usage History
                  </div>
                  {usageLogs.map((u) => (
                    <div
                      key={u.id}
                      className="text-xs flex justify-between text-slate-300"
                    >
                      <span>
                        {u.item} ({u.note})
                      </span>
                      <span className="font-mono-code text-amber-300">
                        {u.delta} · {u.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </main>
      </div>

      {reqModal && (
        <div
          onClick={() => setReqModal(false)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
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
            className="max-w-md w-full p-6 rounded-2xl bg-[#111c21] border border-white/15 space-y-4"
          >
            <h3 className="text-lg font-bold">Log New Guest Request</h3>
            <input
              required
              value={newReq.room}
              onChange={(e) => setNewReq({ ...newReq, room: e.target.value })}
              placeholder="Room (e.g., V-101)"
              className="w-full h-11 px-4 rounded-xl bg-[#0b1215] border border-white/15 text-sm"
            />
            <StyledSelect
              value={newReq.dept}
              onChange={(e) => setNewReq({ ...newReq, dept: e.target.value })}
              isDark={true}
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
              placeholder="Guest request details..."
              className="w-full p-3 rounded-xl bg-[#0b1215] border border-white/15 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReqModal(false)}
                className="flex-1 h-10 rounded-xl border border-white/15 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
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
