"use client";

/**
 * @file sections/bookingManagement/ReservationsView.jsx
 * @description Unified Booking Management view combining Room reservations and
 * Resort Services (Activities, Dining, Spa) with status tabs, date presets, and inline actions.
 */


import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  LogIn,
  LogOut,
  Play,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { getGuestTier, getStayAlert, getTodayISO } from "../../frontDeskData";
import {
  ALL_STATUSES,
  BASE_SERVICE_TABS,
  DATE_PRESETS,
  PRIMARY_STATUSES_ALL,
  PRIMARY_STATUSES_ROOMS,
  PRIMARY_STATUSES_SERVICES,
  SECONDARY_STATUSES,
  getStatusDotClass,
  getStatusPillClass,
  normalizeBookings,
} from "./bookingUtils";
import BookingManagerModal from "./BookingManagerModal";
import ServicePaymentModal from "./ServicePaymentModal";

export default function ReservationsView({
  bookingsData = null,
  reservations = [],
  activities = [],
  folios = {},
  resFilter = "All",
  setResFilter,
  matchesSearch = () => true,
  onApproveBooking,
  onDeclineBooking,
  onCancelBooking,
  onMarkNoShowBooking,
  onModifyBooking,
  onTransitionServiceStatus,
  onCheckIn,
  onCheckOut,
  onOpenGuestHistory,
  onResolveBooking,
  onGoToBilling,
  staffName = "Front Desk",
  isDark = false,
  t = {},
}) {
  const todayISO = getTodayISO();
  const [serviceTab, setServiceTab] = useState("All");
  const [statusFilter, setStatusFilter] = useState(
    ALL_STATUSES.includes(resFilter) ? resFilter : "All"
  );
  const [datePreset, setDatePreset] = useState("all");
  const [specificDate, setSpecificDate] = useState("");
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [activeBookingUid, setActiveBookingUid] = useState(null);
  const [initialModalMode, setInitialModalMode] = useState("details");
  const [paymentBookingUid, setPaymentBookingUid] = useState(null);

  const [localPatches, setLocalPatches] = useState({});
  const [localHistory, setLocalHistory] = useState({});

  useEffect(() => {
    if (ALL_STATUSES.includes(resFilter)) {
      setStatusFilter(resFilter);
    }
  }, [resFilter]);

  const allBookings = useMemo(() => {
    const normalized = normalizeBookings({
      bookingsData,
      reservations,
      activities,
      folios,
    });
    return normalized.map((item) => {
      const patch = localPatches[item.uid];
      const extraHistory = localHistory[item.uid] || [];
      const merged = patch ? { ...item, ...patch } : item;
      return {
        ...merged,
        history: [...extraHistory, ...merged.history],
      };
    });
  }, [bookingsData, reservations, activities, folios, localPatches, localHistory]);

  const serviceTabs = useMemo(() => {
    const hasOther = allBookings.some((b) => b.category === "Other");
    return hasOther ? [...BASE_SERVICE_TABS, "Other"] : BASE_SERVICE_TABS;
  }, [allBookings]);

  const primaryStatuses = useMemo(() => {
    if (serviceTab === "Rooms") return PRIMARY_STATUSES_ROOMS;
    if (serviceTab !== "All") return PRIMARY_STATUSES_SERVICES;
    return PRIMARY_STATUSES_ALL;
  }, [serviceTab]);

  const visibleStatuses = useMemo(
    () => [...primaryStatuses, ...SECONDARY_STATUSES],
    [primaryStatuses]
  );

  useEffect(() => {
    if (!visibleStatuses.includes(statusFilter)) {
      setStatusFilter("All");
      if (setResFilter) setResFilter("All");
    }
  }, [visibleStatuses, statusFilter, setResFilter]);

  const tabCounts = useMemo(() => {
    const counts = { All: allBookings.length, Rooms: 0, Activities: 0, Dining: 0, Spa: 0, Other: 0 };
    allBookings.forEach((b) => {
      if (counts[b.category] !== undefined) counts[b.category] += 1;
    });
    return counts;
  }, [allBookings]);

  const statusCounts = useMemo(() => {
    const scoped =
      serviceTab === "All"
        ? allBookings
        : allBookings.filter((b) => b.category === serviceTab);
    const counts = { All: scoped.length };
    ALL_STATUSES.forEach((st) => {
      if (st !== "All") counts[st] = 0;
    });
    scoped.forEach((b) => {
      if (counts[b.status] !== undefined) counts[b.status] += 1;
    });
    return counts;
  }, [allBookings, serviceTab]);

  const secondaryCount = useMemo(
    () => SECONDARY_STATUSES.reduce((sum, st) => sum + (statusCounts[st] || 0), 0),
    [statusCounts]
  );
  const isSecondaryActive = SECONDARY_STATUSES.includes(statusFilter);

  const filteredBookings = useMemo(() => {
    const statusOrder = {
      Pending: 0,
      "Checked-In": 1,
      "In Progress": 1,
      Approved: 2,
      Completed: 3,
      "No-show": 4,
      Declined: 5,
      Cancelled: 6,
      Unknown: 7,
    };

    return allBookings
      .filter((b) => serviceTab === "All" || b.category === serviceTab)
      .filter((b) => statusFilter === "All" || b.status === statusFilter)
      .filter((b) => {
        if (specificDate) {
          if (b.sourceType === "room" && b.date && b.endDate) {
            return b.date <= specificDate && b.endDate >= specificDate;
          }
          return b.date === specificDate;
        }
        if (datePreset === "today") {
          if (b.sourceType === "room" && b.date && b.endDate) {
            return b.date <= todayISO && b.endDate >= todayISO;
          }
          return b.date === todayISO;
        }
        if (datePreset === "upcoming") {
          if (b.sourceType === "room") return (b.endDate || b.date) >= todayISO;
          return b.date >= todayISO;
        }
        return true;
      })
      .filter((b) =>
        matchesSearch(
          `${b.id} ${b.guest} ${b.email} ${b.phone} ${b.room} ${b.itemTitle} ${b.category} ${b.status} ${b.payment}`
        )
      )
      .sort((a, b) => {
        const stDiff = (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
        if (stDiff !== 0) return stDiff;
        return String(b.date || "").localeCompare(String(a.date || ""));
      });
  }, [allBookings, serviceTab, statusFilter, datePreset, specificDate, todayISO, matchesSearch]);

  const activeBooking = useMemo(
    () => allBookings.find((b) => b.uid === activeBookingUid) || null,
    [allBookings, activeBookingUid]
  );

  const paymentBooking = useMemo(
    () => allBookings.find((b) => b.uid === paymentBookingUid) || null,
    [allBookings, paymentBookingUid]
  );

  const appendHistory = (booking, action, nextStatus, reason = "") => {
    const stamp = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setLocalHistory((prev) => ({
      ...prev,
      [booking.uid]: [
        {
          id: `${booking.uid}-${Date.now()}`,
          old_status: booking.status,
          new_status: nextStatus,
          action,
          changed_by: staffName,
          reason,
          created_at: `${todayISO} · ${stamp}`,
        },
        ...(prev[booking.uid] || []),
      ],
    }));
  };

  const handleApprove = (booking) => {
    if (booking.status !== "Pending") return;
    appendHistory(booking, "Booking approved", "Approved", "Confirmed by Front Desk");
    if (onApproveBooking) onApproveBooking(booking);
    else {
      setLocalPatches((prev) => ({
        ...prev,
        [booking.uid]: { ...(prev[booking.uid] || {}), status: "Approved", rawStatus: "Approved" },
      }));
    }
  };

  const handleDecline = (booking, reason) => {
    if (booking.status !== "Pending") return;
    appendHistory(booking, "Booking declined", "Declined", reason || "Declined by Front Desk");
    if (onDeclineBooking) onDeclineBooking(booking, reason);
    else {
      setLocalPatches((prev) => ({
        ...prev,
        [booking.uid]: {
          ...(prev[booking.uid] || {}),
          status: "Declined",
          rawStatus: "Declined",
          balance: 0,
          rejectedReason: reason,
        },
      }));
    }
  };

  const handleCancel = (booking, reason) => {
    if (booking.status !== "Pending" && booking.status !== "Approved") return;
    appendHistory(booking, "Booking cancelled", "Cancelled", reason || "Customer cancellation processed");
    if (onCancelBooking) onCancelBooking(booking, reason);
    else {
      setLocalPatches((prev) => ({
        ...prev,
        [booking.uid]: {
          ...(prev[booking.uid] || {}),
          status: "Cancelled",
          rawStatus: "Cancelled",
          balance: 0,
        },
      }));
    }
  };

  const handleMarkNoShow = (booking, reason) => {
    if (booking.status !== "Approved") return;
    appendHistory(booking, "Marked as No-show", "No-show", reason || "Guest did not arrive");
    if (onMarkNoShowBooking) onMarkNoShowBooking(booking, reason);
    else {
      setLocalPatches((prev) => ({
        ...prev,
        [booking.uid]: {
          ...(prev[booking.uid] || {}),
          status: "No-show",
          rawStatus: "No-Show",
        },
      }));
    }
  };

  const handleServiceTransition = (booking, nextStatus) => {
    if (booking.sourceType !== "service") return;

    if (
      nextStatus === "In Progress" &&
      booking.payment === "Pay on arrival" &&
      booking.balance > 0
    ) {
      setActiveBookingUid(null);
      setPaymentBookingUid(booking.uid);
      return;
    }

    const label = nextStatus === "In Progress" ? "Service started" : "Service completed";
    appendHistory(booking, label, nextStatus, `${booking.category} delivery updated`);
    if (onTransitionServiceStatus) onTransitionServiceStatus(booking, nextStatus);
    else {
      setLocalPatches((prev) => ({
        ...prev,
        [booking.uid]: { ...(prev[booking.uid] || {}), status: nextStatus, rawStatus: nextStatus },
      }));
    }
  };

  const handleCollectAndStart = (booking, method) => {
    const isChargeToRoom = method === "Charge to Room";
    const nextPayment = isChargeToRoom ? "Charge to Room" : "Paid";
    const nextPaid = isChargeToRoom ? 0 : booking.total;
    const nextBalance = isChargeToRoom ? booking.total : 0;

    appendHistory(
      booking,
      isChargeToRoom ? "Charged to room & started" : `Paid (${method}) & started`,
      "In Progress",
      isChargeToRoom
        ? `$${booking.total.toLocaleString()} added to room folio`
        : `$${booking.total.toLocaleString()} collected at counter`
    );

    if (onTransitionServiceStatus) {
      onTransitionServiceStatus(booking, "In Progress", {
        payment: nextPayment,
        paid: nextPaid,
        method,
      });
    } else {
      setLocalPatches((prev) => ({
        ...prev,
        [booking.uid]: {
          ...(prev[booking.uid] || {}),
          payment: nextPayment,
          paid: nextPaid,
          balance: nextBalance,
          status: "In Progress",
          rawStatus: "In Progress",
        },
      }));
    }
  };

  const handleModify = (booking, updates) => {
    if (booking.status !== "Pending" && booking.status !== "Approved") return;
    const summary =
      booking.sourceType === "room"
        ? `Dates ${updates.date} → ${updates.endDate}, ${updates.guestsCount} guest(s)`
        : `Scheduled ${updates.date} at ${updates.time}, ${updates.guestsCount} guest(s)`;

    appendHistory(booking, "Booking modified", booking.status, summary);
    if (onModifyBooking) onModifyBooking(booking, updates);
    else {
      setLocalPatches((prev) => ({
        ...prev,
        [booking.uid]: { ...(prev[booking.uid] || {}), ...updates },
      }));
    }
  };

  const handleStatusChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setMoreMenuOpen(false);
    if (setResFilter) setResFilter(nextStatus);
  };

  const openModal = (booking, mode = "details") => {
    setInitialModalMode(mode);
    setActiveBookingUid(booking.uid);
  };

  const renderInlineActions = (item, stayAlert, compact = true) => {
    const isRoom = item.sourceType === "room";
    const btnHeight = compact ? "h-7" : "h-9";
    const btnPad = compact ? "px-2.5" : "px-3";
    const buttons = [];

    if (item.status === "Pending") {
      buttons.push(
        <button
          key="approve"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleApprove(item);
          }}
          title="Approve booking"
          className={`${btnHeight} ${btnPad} rounded-lg text-[11px] sm:text-xs inline-flex items-center justify-center gap-1 cursor-pointer ${t.primaryBtn}`}
        >
          <Check className="w-3 h-3" />
          Approve
        </button>,
        <button
          key="decline"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openModal(item, "decline");
          }}
          title="Decline booking"
          className={`${btnHeight} ${
            compact ? "w-7" : "px-3 gap-1"
          } rounded-lg border inline-flex items-center justify-center text-xs font-semibold transition-colors cursor-pointer ${
            isDark
              ? "border-rose-400/35 text-rose-300 hover:bg-rose-500/15"
              : "border-rose-200 text-rose-600 hover:bg-rose-50"
          }`}
        >
          <X className="w-3 h-3" />
          {!compact && <span>Decline</span>}
        </button>
      );
    }

    if (isRoom && item.status === "Approved" && onCheckIn && !stayAlert) {
      buttons.push(
        <button
          key="checkin"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCheckIn(item.raw);
          }}
          className={`${btnHeight} ${btnPad} rounded-lg text-[11px] sm:text-xs inline-flex items-center justify-center gap-1 cursor-pointer ${t.primaryBtn}`}
        >
          <LogIn className="w-3 h-3" />
          Check in
        </button>
      );
    }

    if (isRoom && item.status === "Checked-In" && onCheckOut && !stayAlert) {
      buttons.push(
        <button
          key="checkout"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCheckOut(item.id);
          }}
          className={`${btnHeight} ${btnPad} rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
            isDark
              ? "bg-white/15 hover:bg-white/25 text-white"
              : "bg-[#102A34] hover:bg-[#193C49] text-white"
          }`}
        >
          <LogOut className="w-3 h-3" />
          Check out
        </button>
      );
    }

    if (!isRoom && item.status === "Approved") {
      buttons.push(
        <button
          key="start"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleServiceTransition(item, "In Progress");
          }}
          className={`${btnHeight} ${btnPad} rounded-lg border text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${t.outlineBtn}`}
        >
          <Play className="w-3 h-3" />
          Start
        </button>
      );
    }

    if (!isRoom && item.status === "In Progress") {
      buttons.push(
        <button
          key="complete"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleServiceTransition(item, "Completed");
          }}
          className={`${btnHeight} ${btnPad} rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
            isDark
              ? "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-400/30"
              : "bg-emerald-600 hover:bg-emerald-700 text-white"
          }`}
        >
          <Check className="w-3 h-3" />
          Complete
        </button>
      );
    }

    if (stayAlert && onResolveBooking) {
      buttons.push(
        <button
          key="resolve"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onResolveBooking(item.raw);
          }}
          className={`${btnHeight} ${btnPad} rounded-lg border text-[11px] sm:text-xs font-semibold cursor-pointer ${
            isDark
              ? "border-rose-400/40 text-rose-300 hover:bg-rose-500/15"
              : "border-rose-200 text-rose-700 hover:bg-rose-50"
          }`}
        >
          Resolve
        </button>
      );
    }

    return buttons;
  };

  return (
    <section className="space-y-4 sm:space-y-5">
      {/* Row 1: Service Tabs + Date Filter */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="w-full xl:w-auto overflow-x-auto pb-1 xl:pb-0">
          <div
            role="tablist"
            aria-label="Booking type tabs"
            className={`inline-flex items-center gap-1 min-w-max min-h-11 p-1 rounded-2xl border ${
              isDark ? "bg-[#111c21] border-white/10" : "bg-[#EFEBE2] border-[#DFD8C9]"
            }`}
          >
            {serviceTabs.map((tab) => {
              const active = serviceTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setServiceTab(tab)}
                  className={`inline-flex items-center gap-2 h-9 px-3 sm:px-3.5 rounded-xl text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                    active
                      ? isDark
                        ? "bg-[#1C2C33] text-[#E5C17B] font-semibold shadow-sm ring-1 ring-[#C89B4B]/40"
                        : "bg-white text-[#102A34] font-semibold shadow-sm ring-1 ring-[#DCD5C9]"
                      : isDark
                      ? "text-slate-400 hover:text-slate-100 hover:bg-white/5 font-medium"
                      : "text-slate-600 hover:text-[#102A34] hover:bg-white/50 font-medium"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      active
                        ? isDark
                          ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                          : "bg-[#F3EFE6] text-[#102A34]"
                        : isDark
                        ? "bg-white/5 text-slate-400"
                        : "bg-[#E4DEC9]/70 text-slate-600"
                    }`}
                  >
                    {tabCounts[tab] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full xl:w-auto">
          <div
            className={`grid grid-cols-3 sm:inline-flex items-center p-1 rounded-xl border text-xs ${
              isDark ? "bg-[#111c21] border-white/10" : "bg-white border-[#DCD5C9]"
            }`}
          >
            {DATE_PRESETS.map((preset) => {
              const active = !specificDate && datePreset === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => {
                    setSpecificDate("");
                    setDatePreset(preset.key);
                  }}
                  className={`h-8 px-2.5 sm:px-3 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap text-center ${
                    active
                      ? isDark
                        ? "bg-[#C89B4B]/20 text-[#E5C17B] font-semibold"
                        : "bg-[#F5F1E8] text-[#102A34] font-semibold"
                      : t.muted
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="relative flex items-center gap-1.5 flex-1 sm:flex-initial">
            <Calendar className={`w-3.5 h-3.5 absolute left-3 pointer-events-none ${t.muted}`} />
            <input
              type="date"
              value={specificDate}
              onChange={(e) => setSpecificDate(e.target.value)}
              aria-label="Filter bookings by date"
              className={`w-full sm:w-auto h-10 pl-8 pr-3 rounded-xl border text-xs outline-none ${t.input}`}
            />
            {specificDate && (
              <button
                type="button"
                onClick={() => setSpecificDate("")}
                title="Clear date filter"
                className={`h-10 w-10 shrink-0 rounded-xl border flex items-center justify-center cursor-pointer ${t.outlineBtn}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className={`border rounded-2xl transition-colors ${t.card}`}>
        {/* Mobile Status Bar */}
        <div
          className={`md:hidden flex items-center justify-between gap-3 px-4 py-3 border-b ${t.border}`}
        >
          <div className="relative flex items-center gap-2 flex-1 min-w-0">
            <SlidersHorizontal className={`w-3.5 h-3.5 shrink-0 ${t.muted}`} />
            <select
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              aria-label="Filter bookings by status"
              className={`w-full h-9 pl-2.5 pr-8 rounded-xl border text-xs font-semibold outline-none appearance-none cursor-pointer ${t.input}`}
            >
              {visibleStatuses.map((st) => (
                <option key={st} value={st}>
                  {st} ({statusCounts[st] || 0})
                </option>
              ))}
            </select>
            <ChevronDown className={`w-3.5 h-3.5 absolute right-2.5 pointer-events-none ${t.muted}`} />
          </div>
          <span className={`text-xs whitespace-nowrap shrink-0 ${t.muted}`}>
            <strong className={t.heading}>{filteredBookings.length}</strong> found
          </span>
        </div>

        {/* Desktop Status Bar */}
        <div
          className={`hidden md:flex items-center justify-between gap-3 px-4 lg:px-5 border-b ${t.border}`}
        >
          <div className="flex items-center min-w-0 flex-1">
            <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
              {primaryStatuses.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(st)}
                    className={`relative shrink-0 inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-3.5 text-xs transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? isDark
                          ? "text-[#E5C17B] font-semibold"
                          : "text-[#102A34] font-semibold"
                        : isDark
                        ? "text-slate-400 hover:text-slate-100 font-medium"
                        : "text-slate-500 hover:text-[#102A34] font-medium"
                    }`}
                  >
                    {st !== "All" && (
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getStatusDotClass(st)}`} />
                    )}
                    <span>{st}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        active ? (isDark ? "text-[#E5C17B]/90" : "text-[#9A6D1D]") : "opacity-65"
                      }`}
                    >
                      {statusCounts[st] || 0}
                    </span>
                    {active && (
                      <span
                        className={`absolute left-2 right-2 bottom-0 h-[2px] rounded-full ${
                          isDark ? "bg-[#E5C17B]" : "bg-[#102A34]"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative shrink-0 ml-1">
              <button
                type="button"
                aria-expanded={moreMenuOpen}
                onClick={() => setMoreMenuOpen((v) => !v)}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-3.5 text-xs transition-colors whitespace-nowrap cursor-pointer ${
                  isSecondaryActive
                    ? isDark
                      ? "text-[#E5C17B] font-semibold"
                      : "text-[#102A34] font-semibold"
                    : isDark
                    ? "text-slate-400 hover:text-slate-100 font-medium"
                    : "text-slate-500 hover:text-[#102A34] font-medium"
                }`}
              >
                {isSecondaryActive && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${getStatusDotClass(statusFilter)}`}
                  />
                )}
                <span>{isSecondaryActive ? statusFilter : "More"}</span>
                <span className="text-[11px] tabular-nums opacity-70">
                  {isSecondaryActive ? statusCounts[statusFilter] || 0 : secondaryCount}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${moreMenuOpen ? "rotate-180" : ""}`}
                />
                {isSecondaryActive && (
                  <span
                    className={`absolute left-2 right-2 bottom-0 h-[2px] rounded-full ${
                      isDark ? "bg-[#E5C17B]" : "bg-[#102A34]"
                    }`}
                  />
                )}
              </button>

              {moreMenuOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setMoreMenuOpen(false)} />
                  <div
                    className={`absolute right-0 lg:left-0 top-full mt-1.5 w-48 rounded-xl border p-1.5 z-30 ${t.popover}`}
                  >
                    <p
                      className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${t.muted}`}
                    >
                      Other outcomes
                    </p>
                    {SECONDARY_STATUSES.map((st) => {
                      const active = statusFilter === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStatusChange(st)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            active
                              ? isDark
                                ? "bg-[#C89B4B]/15 text-[#E5C17B] font-semibold"
                                : "bg-[#F5F1E8] text-[#102A34] font-semibold"
                              : `${t.bodyText} ${t.popoverItemHover}`
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${getStatusDotClass(st)}`} />
                            {st}
                          </span>
                          <span className={`font-mono-code text-[11px] ${t.muted}`}>
                            {statusCounts[st] || 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          <p className={`hidden lg:block text-xs whitespace-nowrap shrink-0 ${t.muted}`}>
            Showing <strong className={t.heading}>{filteredBookings.length}</strong> booking
            {filteredBookings.length === 1 ? "" : "s"}
          </p>
        </div>

        {/* Mobile & Tablet Cards */}
        <div className="lg:hidden p-4">
          {filteredBookings.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <div
                className={`w-11 h-11 rounded-full mx-auto mb-3 flex items-center justify-center ${
                  isDark ? "bg-white/5 text-slate-400" : "bg-[#F5F1E8] text-[#8B7D65]"
                }`}
              >
                <CheckCircle2 className="w-5 h-5 stroke-[1.7]" />
              </div>
              <p className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                No bookings match
              </p>
              <p className={`text-xs mt-1 ${t.muted}`}>
                Try changing the service tab, status filter, or date filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredBookings.map((item) => {
                const isRoom = item.sourceType === "room";
                const stayAlert = isRoom ? getStayAlert(item.raw) : null;
                const tier =
                  isRoom && reservations.length > 0
                    ? getGuestTier(reservations, item.raw)
                    : null;
                const isVoid =
                  item.status === "Cancelled" ||
                  item.status === "Declined" ||
                  item.status === "No-show";
                const actionButtons = renderInlineActions(item, stayAlert, false);

                return (
                  <article
                    key={`card-${item.uid}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => openModal(item, "details")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openModal(item, "details");
                      }
                    }}
                    className={`group border rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition-all cursor-pointer ${
                      t.cardInset
                    } ${
                      isDark
                        ? "hover:border-[#C89B4B]/50"
                        : "hover:border-[#C89B4B]/60 hover:bg-white hover:shadow-sm"
                    } ${isVoid ? "opacity-75 hover:opacity-100" : ""}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-mono-code text-xs font-semibold ${t.heading}`}>
                          {item.id}
                        </span>
                        <span
                          className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusPillClass(
                            item.status,
                            isDark
                          )}`}
                        >
                          ● {item.status}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-sm font-semibold truncate ${t.heading}`}>
                            {item.guest}
                          </span>
                          {tier?.label === "VIP" && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C89B4B]/20 text-[#9A6D1D] dark:text-[#E5C17B] shrink-0">
                              VIP
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5">
                          <p className={`text-sm font-medium truncate ${t.bodyText}`}>
                            {item.itemTitle}
                          </p>
                          <p className={`text-xs truncate ${t.muted}`}>{item.itemSub}</p>
                        </div>
                        {stayAlert && (
                          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                            <AlertTriangle className="w-3 h-3" />
                            {stayAlert.label}
                          </span>
                        )}
                      </div>

                      <div
                        className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                          isDark ? "bg-[#111c21] border-white/10" : "bg-white border-[#EAE4D9]"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className={`text-[10px] font-semibold uppercase tracking-wider ${t.muted}`}>
                            Schedule
                          </p>
                          {isRoom ? (
                            <p className={`font-mono-code text-xs font-semibold mt-0.5 truncate ${t.bodyText}`}>
                              {item.date} → {item.endDate}
                            </p>
                          ) : (
                            <p className={`font-mono-code text-xs font-semibold mt-0.5 ${t.bodyText}`}>
                              {item.date || "Today"} ·{" "}
                              <span className={t.accentText}>{item.time || "--:--"}</span>
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <p className={`text-[10px] font-semibold uppercase tracking-wider ${t.muted}`}>
                            Amount
                          </p>
                          <p className={`font-mono-code text-sm font-bold mt-0.5 tabular-nums ${t.heading}`}>
                            ${item.total.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {actionButtons.length > 0 && (
                      <div className={`flex flex-wrap items-center justify-end gap-2 pt-3 border-t ${t.border}`}>
                        {actionButtons}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto rounded-b-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-semibold uppercase tracking-[0.1em] ${t.border} ${t.muted}`}>
                <th className="py-3 pl-4 pr-2 whitespace-nowrap">Booking</th>
                <th className="py-3 px-2 whitespace-nowrap">Guest</th>
                <th className="py-3 px-2">Reservation</th>
                <th className="py-3 px-2 whitespace-nowrap">Schedule</th>
                <th className="py-3 px-2 text-right whitespace-nowrap">Amount</th>
                <th className="py-3 px-2 whitespace-nowrap">Status</th>
                <th className="py-3 pl-2 pr-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${t.divider}`}>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 px-6 text-center">
                    <div
                      className={`w-11 h-11 rounded-full mx-auto mb-3 flex items-center justify-center ${
                        isDark ? "bg-white/5 text-slate-400" : "bg-[#F5F1E8] text-[#8B7D65]"
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5 stroke-[1.7]" />
                    </div>
                    <p className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                      No bookings match
                    </p>
                    <p className={`text-xs mt-1 ${t.muted}`}>
                      Try changing the service tab, status filter, or date filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((item) => {
                  const isRoom = item.sourceType === "room";
                  const stayAlert = isRoom ? getStayAlert(item.raw) : null;
                  const tier =
                    isRoom && reservations.length > 0
                      ? getGuestTier(reservations, item.raw)
                      : null;
                  const isVoid =
                    item.status === "Cancelled" ||
                    item.status === "Declined" ||
                    item.status === "No-show";
                  const actionButtons = renderInlineActions(item, stayAlert, true);

                  return (
                    <tr
                      key={item.uid}
                      tabIndex={0}
                      onClick={() => openModal(item, "details")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openModal(item, "details");
                        }
                      }}
                      className={`group transition-colors cursor-pointer ${t.rowHover} ${
                        isVoid ? "opacity-70 hover:opacity-100" : ""
                      }`}
                    >
                      <td className="py-3.5 pl-4 pr-2 align-middle whitespace-nowrap">
                        <span className={`font-mono-code text-xs font-semibold group-hover:underline ${t.heading}`}>
                          {item.id}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 align-middle whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs font-semibold ${t.heading}`}>{item.guest}</span>
                          {tier?.label === "VIP" && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#C89B4B]/20 text-[#9A6D1D] dark:text-[#E5C17B] shrink-0">
                              VIP
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-2 align-middle max-w-[180px]">
                        <p className={`text-xs font-medium truncate ${t.bodyText}`}>{item.itemTitle}</p>
                        <p className={`text-[11px] truncate mt-0.5 ${t.muted}`}>{item.itemSub}</p>
                        {stayAlert && (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-rose-600 dark:text-rose-300">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            {stayAlert.label}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-2 align-middle whitespace-nowrap">
                        {isRoom ? (
                          <div>
                            <p className={`font-mono-code text-[11px] font-medium ${t.bodyText}`}>
                              {item.date} → {item.endDate}
                            </p>
                            <p className={`text-[10px] mt-0.5 ${t.muted}`}>
                              {item.nights} night{item.nights === 1 ? "" : "s"}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className={`font-mono-code text-[11px] font-medium ${t.bodyText}`}>
                              {item.date || "Today"}
                            </p>
                            <p className={`font-mono-code text-[10px] mt-0.5 ${t.accentText}`}>
                              {item.time || "--:--"}
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-2 align-middle text-right whitespace-nowrap">
                        <span className={`font-mono-code text-xs font-semibold tabular-nums ${t.heading}`}>
                          ${item.total.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 align-middle whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusPillClass(
                            item.status,
                            isDark
                          )}`}
                        >
                          ● {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-2 pr-4 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          {actionButtons}
                          <ChevronRight
                            className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 ${
                              t.subtle || t.muted
                            }`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Details / Modify / Cancel / No-show / History Modal */}
      {activeBooking && (
        <BookingManagerModal
          key={activeBooking.uid}
          booking={activeBooking}
          initialMode={initialModalMode}
          onClose={() => setActiveBookingUid(null)}
          onApprove={handleApprove}
          onDecline={handleDecline}
          onCancel={handleCancel}
          onMarkNoShow={handleMarkNoShow}
          onModify={handleModify}
          onServiceTransition={handleServiceTransition}
          onCheckIn={onCheckIn}
          onCheckOut={onCheckOut}
          onOpenGuestHistory={onOpenGuestHistory}
          onGoToBilling={onGoToBilling}
          isDark={isDark}
          t={t}
        />
      )}

      {/* Standalone Service Payment Box Modal */}
      {paymentBooking && (
        <ServicePaymentModal
          booking={paymentBooking}
          onClose={() => setPaymentBookingUid(null)}
          onConfirm={handleCollectAndStart}
          onPayNow={onGoToBilling}
          t={t}
        />
      )}
    </section>
  );
}