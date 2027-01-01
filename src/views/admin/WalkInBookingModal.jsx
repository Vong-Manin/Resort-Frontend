"use client";

/**
 * @file WalkInBookingModal.jsx
 * @description Two-column walk-in booking modal with real-time room availability,
 * housekeeping readiness checks, searchable room combobox, and deposit/full payment capture.
 */


import React, { useMemo, useState, useRef, useEffect } from "react";
import {
  X,
  Calendar,
  Users,
  BedDouble,
  CreditCard,
  UserCheck,
  Search,
  ChevronDown,
  Check,
  AlertTriangle,
} from "lucide-react";

const DEFAULT_ROOMS = [
  { id: "V-101", name: "Sanctuary Villa", rate: 280, maxGuests: 2 },
  { id: "V-102", name: "Ocean Breeze Villa", rate: 320, maxGuests: 3 },
  { id: "V-104", name: "Garden Pool Villa", rate: 250, maxGuests: 2 },
  { id: "S-201", name: "Coastal Suite", rate: 225, maxGuests: 2 },
  { id: "D-301", name: "Deluxe Sea View", rate: 180, maxGuests: 2 },
];

const TAX_RATE = 0.1;

import { getTodayISO, addDaysISO, openDatePicker } from "./utils/dateUtils";

function getDaysLaterISO(days) {
  return addDaysISO(getTodayISO(), days);
}

function normalizeStatus(status) {
  return String(status || "").toLowerCase().trim();
}

function isTerminalStatus(status) {
  return [
    "cancelled",
    "canceled",
    "checked-out",
    "checked out",
    "no-show",
    "no show",
  ].includes(normalizeStatus(status));
}

function isCheckedInStatus(status) {
  const s = normalizeStatus(status);
  return s === "checked-in" || s === "checked in";
}

function getUnresolvedReason(r, todayISO) {
  if (isTerminalStatus(r.status)) return "";
  if (!r.checkIn || !r.checkOut) return "Unresolved";
  if (isCheckedInStatus(r.status) && r.checkOut < todayISO) return "Overdue Out";
  if (!isCheckedInStatus(r.status) && r.checkIn < todayISO) return "Missed Check-In";
  return "";
}

function isReadyStatus(status) {
  return normalizeStatus(status) === "ready";
}

function isOutOfOrderStatus(status) {
  return normalizeStatus(status) === "out of order";
}

function getHkBadgeClass(status, isDark) {
  if (isReadyStatus(status)) {
    return isDark
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
      : "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (isOutOfOrderStatus(status)) {
    return isDark
      ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
      : "bg-rose-50 text-rose-700 border-rose-200";
  }
  return isDark
    ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
    : "bg-amber-50 text-amber-800 border-amber-200";
}

export default function WalkInBookingModal({
  isOpen,
  onClose,
  onSave,
  initialGuest = null,
  availableRooms = DEFAULT_ROOMS,
  reservations = [],
  housekeeping = [],
  isDark = false,
  t = {},
}) {
  const [guest, setGuest] = useState("");
  const [phone, setPhone] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [checkIn, setCheckIn] = useState(getTodayISO);
  const [checkOut, setCheckOut] = useState(() => getDaysLaterISO(2));
  const [roomId, setRoomId] = useState(availableRooms[0]?.id || "");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [notes, setNotes] = useState("");

  // Searchable room dropdown state
  const [isRoomOpen, setIsRoomOpen] = useState(false);
  const [roomQuery, setRoomQuery] = useState("");
  const formRef = useRef(null);
  const roomDropdownRef = useRef(null);
  const roomSearchInputRef = useRef(null);

  // Payment state
  const [paymentOption, setPaymentOption] = useState("full"); // "full" | "deposit" | "pending"
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [depositAmount, setDepositAmount] = useState("");

  const todayISO = getTodayISO();
  const hasHousekeepingData = housekeeping.length > 0;
  const isCheckingInToday = checkIn === todayISO;

  // Reset form fields and pre-fill guest info whenever the modal opens
  useEffect(() => {
    if (!isOpen) return;
    const freshToday = getTodayISO();
    setGuest(initialGuest?.guest || "");
    setPhone(initialGuest?.phone || "");
    setIdNumber("");
    setCheckIn(freshToday);
    setCheckOut(addDaysISO(freshToday, 2));
    setAdults(2);
    setChildren(0);
    setNotes("");
    setPaymentOption("full");
    setPaymentMethod("Cash");
    setDepositAmount("");
    setIsRoomOpen(false);
    setRoomQuery("");
  }, [isOpen, initialGuest]);

  // Close room dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (roomDropdownRef.current && !roomDropdownRef.current.contains(event.target)) {
        setIsRoomOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-focus search input when room dropdown opens
  useEffect(() => {
    if (isRoomOpen && roomSearchInputRef.current) {
      roomSearchInputRef.current.focus();
    }
  }, [isRoomOpen]);

  // Close dropdown first, then modal, on Escape
  useEffect(() => {
    if (!isOpen) return;
    function handleEsc(e) {
      if (e.key !== "Escape") return;
      if (isRoomOpen) {
        setIsRoomOpen(false);
      } else {
        onClose?.();
      }
    }
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, isRoomOpen, onClose]);

  const minCheckOutISO = addDaysISO(
    checkIn && checkIn >= todayISO ? checkIn : todayISO,
    1
  );

  const checkInError = !checkIn
    ? "Check-in date is required."
    : checkIn < todayISO
    ? "Check-in cannot be before today."
    : "";

  const checkOutError = !checkOut
    ? "Check-out date is required."
    : checkIn && checkOut <= checkIn
    ? "Check-out must be after check-in."
    : "";

  const hasDateError = Boolean(checkInError || checkOutError);

  const handleCheckInChange = (value) => {
    setCheckIn(value);
    if (value && value >= todayISO && (!checkOut || checkOut <= value)) {
      setCheckOut(addDaysISO(value, 1));
    }
  };

  // Map room ID -> latest Housekeeping status
  const hkStatusByRoom = useMemo(() => {
    const map = new Map();
    housekeeping.forEach((h) => {
      const key = h.room || h.id;
      if (key && h.status) {
        map.set(key, h.status);
      }
    });
    return map;
  }, [housekeeping]);

  // 1. Rooms held by unresolved overdue reservations (blocked silently until resolved)
  const unresolvedByRoom = useMemo(() => {
    const map = new Map();
    reservations.forEach((r) => {
      const reason = getUnresolvedReason(r, todayISO);
      if (reason && r.room && !map.has(r.room)) {
        map.set(r.room, { bookingId: r.id, reason });
      }
    });
    return map;
  }, [reservations, todayISO]);

  // 2. Full blocked set = unresolved overdue + date-overlapping + in-house due-out today
  const blockedRoomIds = useMemo(() => {
    const blocked = new Set(unresolvedByRoom.keys());
    if (!checkIn || !checkOut || checkOut <= checkIn) return blocked;

    reservations.forEach((r) => {
      if (isTerminalStatus(r.status) || !r.room) return;
      if (!r.checkIn || !r.checkOut) {
        blocked.add(r.room);
        return;
      }
      // Overlap with any active booking
      if (r.checkIn < checkOut && r.checkOut > checkIn) {
        blocked.add(r.room);
        return;
      }
      // Hold in-house rooms until the current guest checks out
      if (isCheckedInStatus(r.status) && checkIn <= r.checkOut) {
        blocked.add(r.room);
      }
    });

    return blocked;
  }, [reservations, unresolvedByRoom, checkIn, checkOut]);

  // Exclude blocked and "Out of order" rooms; sort Ready rooms first for today
  const trulyAvailableRooms = useMemo(() => {
    const list = availableRooms
      .filter((r) => {
        if (blockedRoomIds.has(r.id)) return false;
        if (isOutOfOrderStatus(hkStatusByRoom.get(r.id))) return false;
        return true;
      })
      .map((r) => ({
        ...r,
        hkStatus: hkStatusByRoom.get(r.id) || "Ready",
      }));

    if (!isCheckingInToday || !hasHousekeepingData) return list;

    return [...list].sort((a, b) => {
      const aRank = isReadyStatus(a.hkStatus) ? 0 : 1;
      const bRank = isReadyStatus(b.hkStatus) ? 0 : 1;
      return aRank - bRank;
    });
  }, [availableRooms, blockedRoomIds, hkStatusByRoom, isCheckingInToday, hasHousekeepingData]);

  const readyRoomCount = useMemo(
    () => trulyAvailableRooms.filter((r) => isReadyStatus(r.hkStatus)).length,
    [trulyAvailableRooms]
  );

  // Apply search query on top of available rooms
  const filteredRooms = useMemo(() => {
    const q = roomQuery.toLowerCase().trim();
    if (!q) return trulyAvailableRooms;
    return trulyAvailableRooms.filter(
      (r) =>
        r.id?.toLowerCase().includes(q) ||
        r.name?.toLowerCase().includes(q) ||
        r.hkStatus?.toLowerCase().includes(q) ||
        String(r.rate).includes(q)
    );
  }, [trulyAvailableRooms, roomQuery]);

  const selectedRoom = useMemo(
    () =>
      trulyAvailableRooms.find((r) => r.id === roomId) ||
      trulyAvailableRooms[0] ||
      null,
    [trulyAvailableRooms, roomId]
  );

  // Auto-switch room selection if selected room becomes blocked
  useEffect(() => {
    if (selectedRoom && selectedRoom.id !== roomId) {
      setRoomId(selectedRoom.id);
    } else if (!selectedRoom && roomId !== "") {
      setRoomId("");
    }
  }, [selectedRoom, roomId]);

  const selectedNotReadyToday = Boolean(
    isCheckingInToday &&
      selectedRoom &&
      hasHousekeepingData &&
      !isReadyStatus(selectedRoom.hkStatus)
  );

  // Calculate nights (minimum 1) using local dates
  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 1;
    const [y1, m1, d1] = checkIn.split("-").map(Number);
    const [y2, m2, d2] = checkOut.split("-").map(Number);
    const start = new Date(y1, m1 - 1, d1);
    const end = new Date(y2, m2 - 1, d2);
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }, [checkIn, checkOut]);

  const subtotal = (selectedRoom?.rate || 0) * nights;
  const tax = Math.round(subtotal * TAX_RATE);
  const grandTotal = subtotal + tax;

  const paidAmount =
    paymentOption === "full"
      ? grandTotal
      : paymentOption === "deposit"
      ? Math.min(grandTotal, Math.max(0, Number(depositAmount) || 0))
      : 0;

  const balanceDue = Math.max(0, grandTotal - paidAmount);

  if (!isOpen) return null;

  const handleSubmit = (checkInNow) => {
    if (!formRef.current?.reportValidity()) return;
    if (
      !guest.trim() ||
      !selectedRoom ||
      blockedRoomIds.has(selectedRoom.id) ||
      unresolvedByRoom.has(selectedRoom.id) ||
      hasDateError ||
      (checkInNow && selectedNotReadyToday)
    ) {
      return;
    }

    const bookingPayload = {
      id: `SBR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      guest: guest.trim(),
      phone: phone.trim(),
      idNumber: idNumber.trim(),
      room: selectedRoom.id,
      roomName: selectedRoom.name,
      rate: selectedRoom.rate,
      checkIn,
      checkOut,
      nights,
      adults,
      children,
      notes: notes.trim(),
      status: checkInNow ? "Checked-In" : "Confirmed",
      subtotal,
      tax,
      total: grandTotal,
      paid: paidAmount,
      balance: balanceDue,
      paymentStatus:
        balanceDue === 0 ? "Paid" : paidAmount > 0 ? "Partial" : "Pending",
      paymentMethod: paidAmount > 0 ? paymentMethod : null,
    };

    onSave?.(bookingPayload);
    onClose?.();
  };

  const inputClass = `w-full h-10 rounded-xl border px-3 text-sm outline-none transition ${
    t.input ||
    (isDark
      ? "bg-slate-800 border-slate-700 text-white placeholder-slate-400 focus:border-[#C89B4B]"
      : "bg-white border-[#d6cfc2] text-[#1e2d2b] placeholder-[#9aa19f] focus:border-[#C89B4B]")
  }`;

  const dateInputClass = `${inputClass} cursor-pointer [&::-webkit-calendar-picker-indicator]:cursor-pointer`;

  const labelClass = `block text-xs font-medium mb-1 ${
    t.muted || (isDark ? "text-slate-300" : "text-[#5c6664]")
  }`;

  const chevronColor = t.muted || (isDark ? "text-slate-400" : "text-[#5c6664]");

  const availabilityLabel =
    isCheckingInToday &&
    hasHousekeepingData &&
    readyRoomCount < trulyAvailableRooms.length
      ? `${trulyAvailableRooms.length} free · ${readyRoomCount} ready`
      : `${trulyAvailableRooms.length} free`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="walkin-modal-title"
        className={`w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border shadow-2xl ${
          t.card ||
          (isDark
            ? "bg-slate-900 border-slate-700 text-white"
            : "bg-white border-[#e3ddd2] text-[#1e2d2b]")
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            t.border || (isDark ? "border-slate-700" : "border-[#ece7de]")
          }`}
        >
          <h2 id="walkin-modal-title" className="font-luxury text-2xl font-semibold">
            New Booking
          </h2>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-full p-2 transition cursor-pointer ${
              isDark ? "hover:bg-slate-800 text-slate-300" : "hover:bg-[#f4f1ea] text-[#5c6664]"
            }`}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: 2-Column Layout */}
        <form
          ref={formRef}
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(true);
          }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6"
        >
          {/* Left Column (2/3 width): Guest & Stay Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* 1. Guest Information */}
            <div>
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C89B4B] mb-3">
                <Users className="w-4 h-4" />
                Guest Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={guest}
                    onChange={(e) => setGuest(e.target.value)}
                    placeholder="e.g. Dara Meas"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Phone / Telegram</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 012 345 678"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ID / Passport No.</label>
                  <input
                    type="text"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder="Optional for check-in"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* 2. Stay & Room Selection */}
            <div>
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C89B4B] mb-3">
                <Calendar className="w-4 h-4" />
                Stay &amp; Room Selection
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelClass}>Check-in Date</label>
                  <input
                    type="date"
                    required
                    min={todayISO}
                    value={checkIn}
                    onClick={(e) => openDatePicker(e.currentTarget)}
                    onChange={(e) => handleCheckInChange(e.target.value)}
                    className={`${dateInputClass} ${
                      checkInError ? "border-rose-400 focus:border-rose-500" : ""
                    }`}
                  />
                  {checkInError && (
                    <p className="text-[11px] text-rose-500 mt-1">{checkInError}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>
                    Check-out Date ({nights} {nights === 1 ? "night" : "nights"})
                  </label>
                  <input
                    type="date"
                    required
                    min={minCheckOutISO}
                    value={checkOut}
                    onClick={(e) => openDatePicker(e.currentTarget)}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className={`${dateInputClass} ${
                      checkOutError ? "border-rose-400 focus:border-rose-500" : ""
                    }`}
                  />
                  {checkOutError && (
                    <p className="text-[11px] text-rose-500 mt-1">{checkOutError}</p>
                  )}
                </div>

                {/* Searchable Available Room Combobox */}
                <div className="sm:col-span-2" ref={roomDropdownRef}>
                  <label className={labelClass}>
                    Available Room * ({availabilityLabel})
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsRoomOpen((prev) => !prev)}
                      className={`${inputClass} flex items-center justify-between text-left pl-9 pr-3.5 cursor-pointer`}
                    >
                      <BedDouble className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8c7a5b]" />
                      <span className="flex items-center gap-2 min-w-0 truncate">
                        <span className="truncate">
                          {selectedRoom
                            ? `${selectedRoom.id} · ${selectedRoom.name}`
                            : "No rooms available for these dates"}
                        </span>
                        {selectedRoom && hasHousekeepingData && (
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getHkBadgeClass(
                              selectedRoom.hkStatus,
                              isDark
                            )}`}
                          >
                            {selectedRoom.hkStatus}
                          </span>
                        )}
                      </span>
                      <ChevronDown
                        className={`ml-2 w-4 h-4 shrink-0 transition-transform ${chevronColor} ${
                          isRoomOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isRoomOpen && (
                      <div
                        className={`absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border shadow-lg ${
                          isDark
                            ? "bg-slate-900 border-slate-700"
                            : "bg-white border-[#e3ddd2]"
                        }`}
                      >
                        {/* Search Input */}
                        <div
                          className={`flex items-center border-b px-3 py-2.5 ${
                            isDark ? "border-slate-700" : "border-[#ece7de]"
                          }`}
                        >
                          <Search className="mr-2 w-4 h-4 shrink-0 text-[#7d8583]" />
                          <input
                            ref={roomSearchInputRef}
                            type="text"
                            value={roomQuery}
                            onChange={(e) => setRoomQuery(e.target.value)}
                            placeholder="Search room, name, status, or price..."
                            className={`w-full bg-transparent text-sm outline-none ${
                              isDark
                                ? "text-white placeholder-slate-400"
                                : "text-[#1e2d2b] placeholder-[#9aa19f]"
                            }`}
                          />
                          {roomQuery && (
                            <button
                              type="button"
                              onClick={() => setRoomQuery("")}
                              className={`ml-1 rounded-full p-0.5 cursor-pointer ${
                                isDark
                                  ? "text-slate-400 hover:bg-slate-800 hover:text-white"
                                  : "text-[#7d8583] hover:bg-[#f4f1ea] hover:text-[#1e2d2b]"
                              }`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Room Options */}
                        <ul className="max-h-56 overflow-y-auto py-1.5">
                          {filteredRooms.length === 0 ? (
                            <li className="px-4 py-5 text-center text-sm text-[#7d8583]">
                              {trulyAvailableRooms.length === 0
                                ? "No free rooms — resolve overdue bookings or pick other dates."
                                : `No rooms found for "${roomQuery}"`}
                            </li>
                          ) : (
                            filteredRooms.map((r) => {
                              const isSelected = r.id === selectedRoom?.id;
                              return (
                                <li key={r.id}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRoomId(r.id);
                                      setRoomQuery("");
                                      setIsRoomOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition cursor-pointer ${
                                      isSelected
                                        ? isDark
                                          ? "bg-[#C89B4B]/20 text-white"
                                          : "bg-[#f5efe2] text-[#1e2d2b]"
                                        : isDark
                                        ? "hover:bg-slate-800 text-slate-200"
                                        : "hover:bg-[#faf8f4] text-[#1e2d2b]"
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2 text-sm font-medium">
                                        <span className="truncate">
                                          {r.id} · {r.name}
                                        </span>
                                        {hasHousekeepingData && (
                                          <span
                                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getHkBadgeClass(
                                              r.hkStatus,
                                              isDark
                                            )}`}
                                          >
                                            {r.hkStatus}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-xs text-[#8c7a5b]">
                                        ${r.rate}/night · up to {r.maxGuests} guests
                                      </div>
                                    </div>
                                    {isSelected && (
                                      <Check className="w-4 h-4 shrink-0 text-[#C89B4B]" />
                                    )}
                                  </button>
                                </li>
                              );
                            })
                          )}
                        </ul>
                      </div>
                    )}
                  </div>

                  {selectedNotReadyToday && (
                    <p
                      className={`mt-2 flex items-center gap-1.5 text-[11px] font-medium ${
                        isDark ? "text-amber-300" : "text-amber-700"
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Room {selectedRoom.id} is &quot;{selectedRoom.hkStatus}&quot; — wait until Housekeeping marks it Ready to check in.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Adults</label>
                  <input
                    type="number"
                    min={1}
                    max={selectedRoom?.maxGuests || 6}
                    value={adults}
                    onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Children</label>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={children}
                    onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Special Requests / Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Early check-in, extra pillow, airport pickup"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (1/3 width): Folio Summary & Payment */}
          <div
            className={`flex flex-col justify-between rounded-2xl border p-5 space-y-5 ${
              isDark
                ? "bg-slate-800/60 border-slate-700"
                : "bg-[#faf8f4] border-[#ece7de]"
            }`}
          >
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C89B4B]">
                <CreditCard className="w-4 h-4" />
                Payment &amp; Summary
              </h3>

              {/* Price Breakdown */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className={t.muted || "text-[#6b7572]"}>
                    {selectedRoom
                      ? `${selectedRoom.id} (${nights} × $${selectedRoom.rate})`
                      : "No room selected"}
                  </span>
                  <span className="font-mono-code">${subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className={t.muted || "text-[#6b7572]"}>Tax &amp; service (10%)</span>
                  <span className="font-mono-code">${tax.toLocaleString()}</span>
                </div>
                <div
                  className={`flex justify-between pt-2 border-t font-semibold text-base ${
                    t.border || (isDark ? "border-slate-700" : "border-[#e3ddd2]")
                  }`}
                >
                  <span>Total due</span>
                  <span className="font-mono-code text-[#C89B4B]">
                    ${grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Payment Status Tabs */}
              <div>
                <label className={labelClass}>Payment</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { key: "full", label: "Pay now" },
                    { key: "deposit", label: "Deposit" },
                    { key: "pending", label: "Later" },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setPaymentOption(opt.key)}
                      className={`py-2 px-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                        paymentOption === opt.key
                          ? "bg-[#C89B4B] text-white border-[#C89B4B]"
                          : isDark
                          ? "bg-slate-800 border-slate-700 text-slate-300"
                          : "bg-white border-[#d6cfc2] text-[#5c6664] hover:bg-[#f4f1ea]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Method + Deposit Amount */}
              {paymentOption !== "pending" && (
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>Method</label>
                    <div className="relative">
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className={`${inputClass} appearance-none pr-10 cursor-pointer`}
                      >
                        <option value="Cash">Cash</option>
                        <option value="Credit card">Credit card</option>
                        <option value="Bank transfer">Bank transfer</option>
                      </select>
                      <ChevronDown
                        className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${chevronColor}`}
                      />
                    </div>
                  </div>

                  {paymentOption === "deposit" && (
                    <div>
                      <label className={labelClass}>Deposit Amount ($)</label>
                      <input
                        type="number"
                        min={1}
                        max={grandTotal}
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        placeholder={`e.g. ${Math.round(grandTotal / 2)}`}
                        className={`${inputClass} font-mono-code`}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Remaining Balance */}
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs flex justify-between items-center border ${
                  balanceDue === 0
                    ? isDark
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : isDark
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-200"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                <span>Remaining balance</span>
                <span className="font-mono-code font-semibold text-sm">
                  ${balanceDue.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={!selectedRoom || hasDateError || selectedNotReadyToday}
                className="w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#b5893e] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                Save &amp; Check In
              </button>
              <button
                type="button"
                disabled={!selectedRoom || hasDateError}
                onClick={() => handleSubmit(false)}
                className={`w-full h-10 rounded-xl border text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer ${
                  isDark
                    ? "border-slate-600 text-slate-200 hover:bg-slate-800"
                    : "border-[#d6cfc2] bg-white text-[#1e2d2b] hover:bg-[#f4f1ea]"
                }`}
              >
                Save booking only
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}