"use client";

/**
 * @file sections/GuestsView.jsx
 * @description Guests Management directory with unified guest profiles, VIP loyalty tracking, masked ID verification, preferences/notes, and guest requests.
 */


import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Mail,
  MessageSquare,
  Pencil,
  Phone,
  ShieldCheck,
  StickyNote,
  UserCheck,
  X,
} from "lucide-react";
import { FilterBar, KpiCard, PortalBadge } from "../FrontDeskUI";
import { getGuestKey, getGuestTier } from "../frontDeskData";

const VIP_MIN_STAYS = 3;
const VIP_MIN_SPENT = 2000;

const ID_TYPE_LABELS = {
  national_id: "National ID",
  passport: "Passport",
  driver_license: "Driver's License",
};

const pad2 = (n) => String(n).padStart(2, "0");

const maskLast4 = (value, maxDots = 5) => {
  const clean = String(value || "").replace(/\s+/g, "");
  if (clean.length <= 4) return clean;
  return `${"•".repeat(Math.min(maxDots, clean.length - 4))}${clean.slice(-4)}`;
};

const formatCheckInTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function GuestsView({
  reservations,
  requests = [],
  guestFilter,
  setGuestFilter,
  selectedGuestProfile,
  setSelectedGuestId,
  guestSavedMsg,
  setGuestSavedMsg,
  handleUpdateGuestField,
  matchesSearch,
  initialOpenGuestKey = null,
  onAutoOpenHandled = null,
  onViewFolio = null,
  isDark,
  t,
}) {
  const [expandedGuestKey, setExpandedGuestKey] = useState(null);
  const [showGuestPanel, setShowGuestPanel] = useState(false);
  const [showIdNumber, setShowIdNumber] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [draftPrefs, setDraftPrefs] = useState("");
  const [draftNotes, setDraftNotes] = useState("");

  // Group reservations into one unified profile per unique guest
  const guestGroups = useMemo(() => {
    const map = new Map();

    reservations.forEach((r) => {
      const key = getGuestKey(r);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(r);
    });

    return Array.from(map.entries())
      .map(([key, rawStays]) => {
        const stays = [...rawStays].sort((a, b) =>
          String(b.checkIn || "").localeCompare(String(a.checkIn || ""))
        );

        const editableStay =
          stays.find((s) => s.id === selectedGuestProfile?.id) || stays[0];

        const latestEmail =
          editableStay.email || stays.find((s) => s.email)?.email || "";
        const latestPhone =
          editableStay.phone || stays.find((s) => s.phone)?.phone || "";

        const verifiedStay =
          stays.find((s) => String(s.checkInDetails?.idNumber || "").trim()) || null;
        const onFileStay =
          verifiedStay ||
          stays.find((s) => String(s.idNumber || "").trim()) ||
          null;

        const checkInDetails = verifiedStay?.checkInDetails || {};
        const idTypeKey = checkInDetails.idType || onFileStay?.idType || "";
        const idNumber = String(
          checkInDetails.idNumber || onFileStay?.idNumber || ""
        ).trim();
        const isIdVerified = Boolean(verifiedStay);

        const activeStays = stays.filter(
          (s) => s.status !== "Cancelled" && s.status !== "No-Show"
        );
        const completedStays = stays.filter((s) => s.status === "Checked-Out");
        const inHouseStays = stays.filter((s) => s.status === "Checked-In");
        const upcomingStays = stays.filter((s) => s.status === "Confirmed");
        const cancelledStays = stays.filter(
          (s) => s.status === "Cancelled" || s.status === "No-Show"
        );

        const totalSpent = activeStays.reduce(
          (sum, s) => sum + Number(s.total || 0),
          0
        );

        const isCancelledOnly =
          activeStays.length === 0 && cancelledStays.length > 0;
        const tier = getGuestTier(reservations, editableStay);
        const isVip =
          !isCancelledOnly &&
          (tier?.label === "VIP" ||
            activeStays.length >= VIP_MIN_STAYS ||
            totalSpent >= VIP_MIN_SPENT);
        const isReturning =
          !isVip && !isCancelledOnly && activeStays.length >= 2;

        const vipReason =
          activeStays.length >= VIP_MIN_STAYS
            ? "3rd stay reached"
            : `$${VIP_MIN_SPENT.toLocaleString()}+ spent ($${totalSpent.toLocaleString()})`;

        const staysLeft = Math.max(0, VIP_MIN_STAYS - activeStays.length);
        const spentLeft = Math.max(0, VIP_MIN_SPENT - totalSpent);
        const isAlmostVip =
          !isVip && !isCancelledOnly && (staysLeft === 1 || spentLeft <= 500);

        const stayProgress = Math.min(
          100,
          Math.round((activeStays.length / VIP_MIN_STAYS) * 100)
        );
        const spentProgress = Math.min(
          100,
          Math.round((totalSpent / VIP_MIN_SPENT) * 100)
        );
        const progressPct = Math.max(stayProgress, spentProgress);

        // Match customer requests by guest name or room number
        const guestRooms = new Set(stays.map((s) => s.room));
        const guestRequests = requests.filter(
          (req) =>
            String(req.guest || "").trim().toLowerCase() ===
              String(editableStay.guest || "").trim().toLowerCase() ||
            guestRooms.has(req.room)
        );

        return {
          key,
          primaryId: editableStay.id,
          editableStay,
          guest: editableStay.guest || stays[0].guest,
          email: latestEmail,
          phone: latestPhone,
          preferences: editableStay.preferences ?? "",
          notes: editableStay.notes ?? "",
          idTypeKey,
          idTypeLabel: ID_TYPE_LABELS[idTypeKey] || "ID / Passport",
          idNumber,
          isIdVerified,
          checkedInBy: checkInDetails.checkedInBy || "",
          checkedInAt: formatCheckInTime(checkInDetails.checkedInAt),
          stays,
          requests: guestRequests,
          activeStayCount: activeStays.length,
          completedCount: completedStays.length,
          inHouseCount: inHouseStays.length,
          upcomingCount: upcomingStays.length,
          cancelledCount: cancelledStays.length,
          totalBookings: stays.length,
          totalSpent,
          isVip,
          isReturning,
          isCancelledOnly,
          isAlmostVip,
          vipReason,
          staysLeft,
          spentLeft,
          progressPct,
        };
      })
      .sort((a, b) => {
        if (a.isVip !== b.isVip) return a.isVip ? -1 : 1;
        if (b.activeStayCount !== a.activeStayCount) {
          return b.activeStayCount - a.activeStayCount;
        }
        return b.totalSpent - a.totalSpent;
      });
  }, [reservations, requests, selectedGuestProfile?.id]);

  // Auto-open a specific guest drawer when arriving from Reservations or Booking Details
  useEffect(() => {
    if (!initialOpenGuestKey) return;
    const match = guestGroups.find((g) => g.key === initialOpenGuestKey);
    if (match) {
      setGuestFilter("All guests");
      setSelectedGuestId(match.primaryId);
      setShowGuestPanel(true);
      setShowIdNumber(false);
      setIsEditingNotes(false);
      setGuestSavedMsg("");
    }
    onAutoOpenHandled?.();
  }, [
    initialOpenGuestKey,
    guestGroups,
    setGuestFilter,
    setSelectedGuestId,
    setGuestSavedMsg,
    onAutoOpenHandled,
  ]);

  const kpis = useMemo(() => {
    const activeGuests = guestGroups.filter((g) => g.activeStayCount >= 1).length;
    const vipCount = guestGroups.filter((g) => g.isVip).length;
    const almostVipCount = guestGroups.filter((g) => g.isAlmostVip).length;
    const totalCompleted = guestGroups.reduce(
      (sum, g) => sum + g.completedCount,
      0
    );
    return { activeGuests, vipCount, almostVipCount, totalCompleted };
  }, [guestGroups]);

  const visibleGroups = useMemo(() => {
    return guestGroups
      .filter((g) => {
        if (guestFilter === "In-house") return g.inHouseCount > 0;
        if (guestFilter === "Upcoming") return g.upcomingCount > 0;
        if (guestFilter === "Past") return g.completedCount > 0;
        if (guestFilter === "VIP · 5%") return g.isVip;
        if (guestFilter === "Cancelled") return g.cancelledCount > 0;
        return true;
      })
      .filter((g) => {
        const hay = [
          g.guest,
          g.email,
          g.phone,
          g.idNumber,
          ...g.stays.map((s) => `${s.id} ${s.room}`),
        ].join(" ");
        return matchesSearch(hay);
      });
  }, [guestGroups, guestFilter, matchesSearch]);

  const selectedKey = selectedGuestProfile
    ? getGuestKey(selectedGuestProfile)
    : null;

  const activeGroup = showGuestPanel
    ? visibleGroups.find((g) => g.key === selectedKey) || null
    : null;

  const isPanelVisible = Boolean(activeGroup);

  // Auto-hide revealed ID/passport and exit edit mode when switching guests
  useEffect(() => {
    setShowIdNumber(false);
    setIsEditingNotes(false);
  }, [activeGroup?.key]);

  // Press Escape to cancel editing or close the profile drawer
  useEffect(() => {
    if (!isPanelVisible) return;
    const handleEsc = (e) => {
      if (e.key !== "Escape") return;
      if (isEditingNotes) setIsEditingNotes(false);
      else setShowGuestPanel(false);
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isPanelVisible, isEditingNotes]);

  const handleFilterChange = (nextFilter) => {
    setGuestFilter(nextFilter);
    setExpandedGuestKey(null);
    setShowGuestPanel(false);
    setShowIdNumber(false);
    setIsEditingNotes(false);
    setGuestSavedMsg("");
  };

  const openProfileDrawer = (group) => {
    setSelectedGuestId(group.primaryId);
    setShowGuestPanel(true);
    setShowIdNumber(false);
    setIsEditingNotes(false);
    setGuestSavedMsg("");
  };

  const handleClosePanel = () => {
    setShowGuestPanel(false);
    setShowIdNumber(false);
    setIsEditingNotes(false);
    setGuestSavedMsg("");
  };

  const handleToggleExpand = (groupKey) => {
    setExpandedGuestKey((prev) => (prev === groupKey ? null : groupKey));
  };

  const handleStartEdit = () => {
    if (!activeGroup) return;
    setDraftPrefs(activeGroup.preferences);
    setDraftNotes(activeGroup.notes);
    setGuestSavedMsg("");
    setIsEditingNotes(true);
  };

  const handleSaveNotes = () => {
    handleUpdateGuestField("preferences", draftPrefs.trim());
    handleUpdateGuestField("notes", draftNotes.trim());
    setIsEditingNotes(false);
    setGuestSavedMsg("Updated");
  };

  const renderTierBadge = (group, compact = false) => {
    const pad = compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]";
    const iconSize = compact ? "w-2.5 h-2.5" : "w-3 h-3";

    if (group.isVip) {
      return (
        <span
          className={`inline-flex items-center gap-1 rounded-full font-semibold border whitespace-nowrap ${pad} ${
            isDark
              ? "bg-[#C89B4B]/20 text-[#E5C17B] border-[#C89B4B]/45"
              : "bg-[#C89B4B]/15 text-[#9A6F26] border-[#C89B4B]/45"
          }`}
        >
          <Award className={iconSize} />
          {compact ? "VIP" : "VIP · 5% Off"}
        </span>
      );
    }

    if (group.isReturning) {
      return (
        <span
          className={`inline-flex items-center gap-1 rounded-full font-semibold border whitespace-nowrap ${pad} ${
            isDark
              ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
              : "bg-sky-50 text-sky-700 border-sky-200"
          }`}
        >
          <UserCheck className={iconSize} />
          Returning
        </span>
      );
    }

    if (group.isCancelledOnly) {
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium border whitespace-nowrap ${pad} ${
            isDark
              ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          Cancelled
        </span>
      );
    }

    return null;
  };

  const renderStatusPill = (status) => {
    if (status === "No-Show") {
      return (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border whitespace-nowrap ${
            isDark
              ? "bg-slate-500/20 text-slate-300 border-slate-400/30"
              : "bg-slate-100 text-slate-700 border-slate-300"
          }`}
        >
          ● No-Show
        </span>
      );
    }
    return <PortalBadge status={status} isDark={isDark} />;
  };

  return (
    <section className="space-y-5">
      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Active & VIP guests"
          value={pad2(kpis.activeGuests)}
          t={t}
        />
        <KpiCard
          label="VIP (5% discount)"
          value={pad2(kpis.vipCount)}
          t={t}
        />
        <KpiCard
          label="Almost VIP"
          value={pad2(kpis.almostVipCount)}
          t={t}
        />
        <KpiCard
          label="Total completed stays"
          value={pad2(kpis.totalCompleted)}
          t={t}
        />
      </div>

      {/* Combined Filter Bar + VIP Rule Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterBar
          options={[
            "All guests",
            "In-house",
            "Upcoming",
            "Past",
            "VIP · 5%",
            "Cancelled",
          ]}
          active={guestFilter}
          onChange={handleFilterChange}
          isDark={isDark}
        />

        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium whitespace-nowrap ${
            isDark
              ? "bg-[#C89B4B]/12 border-[#C89B4B]/35 text-[#F3DFB4]"
              : "bg-[#C89B4B]/10 border-[#C89B4B]/35 text-[#6F4E12]"
          }`}
        >
          <Award className="w-3.5 h-3.5 shrink-0" />
          VIP Rule: <strong>3rd stay</strong> or{" "}
          <strong>${VIP_MIN_SPENT.toLocaleString()}+ spent</strong> →{" "}
          <strong>5% Discount</strong>
        </span>
      </div>

      {/* Main Content: 4-column Directory table (full-width or 2/3 with profile drawer) */}
      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          isPanelVisible ? "lg:grid-cols-3" : ""
        }`}
      >
        <div
          className={`${
            isPanelVisible ? "lg:col-span-2" : ""
          } border rounded-2xl p-6 overflow-x-auto transition-colors ${t.card}`}
        >
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className={`border-b text-xs ${t.border} ${t.muted}`}>
                <th className="pb-3 font-medium">Guest</th>
                <th className="pb-3 font-medium">Contact</th>
                <th className="pb-3 font-medium">ID on file</th>
                <th className="pb-3 font-medium text-right">Stays</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${t.divider}`}>
              {visibleGroups.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className={`py-10 text-center text-sm ${t.muted}`}
                  >
                    No guests match this filter or search.
                  </td>
                </tr>
              ) : (
                visibleGroups.map((group) => {
                  const isSelected =
                    isPanelVisible && activeGroup?.key === group.key;
                  const isExpanded = expandedGuestKey === group.key;

                  const stayStatusParts = [];
                  if (group.completedCount > 0) {
                    stayStatusParts.push(`${group.completedCount} checked-out`);
                  }
                  if (group.inHouseCount > 0) {
                    stayStatusParts.push(`${group.inHouseCount} in-house`);
                  }
                  if (group.upcomingCount > 0) {
                    stayStatusParts.push(`${group.upcomingCount} upcoming`);
                  }
                  if (group.cancelledCount > 0) {
                    stayStatusParts.push(`${group.cancelledCount} cancelled`);
                  }

                  return (
                    <React.Fragment key={group.key}>
                      <tr
                        onClick={() => openProfileDrawer(group)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? t.rowSelected : t.rowHover
                        }`}
                      >
                        {/* Guest */}
                        <td className="py-4 pr-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`font-semibold ${t.heading}`}>
                              {group.guest}
                            </span>
                            {renderTierBadge(group, true)}
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="py-4 pr-3">
                          <p
                            className={`text-xs ${
                              group.email ? t.subText : t.muted
                            }`}
                          >
                            {group.email || "No email provided"}
                          </p>
                          {group.phone && (
                            <p
                              className={`font-mono-code text-[11px] mt-0.5 ${t.muted}`}
                            >
                              {group.phone}
                            </p>
                          )}
                        </td>

                        {/* ID on file */}
                        <td className="py-4 pr-3 whitespace-nowrap">
                          {group.idNumber ? (
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border ${
                                group.isIdVerified
                                  ? isDark
                                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : isDark
                                  ? "bg-[#C89B4B]/15 text-[#F3DFB4] border-[#C89B4B]/35"
                                  : "bg-[#C89B4B]/10 text-[#8A6116] border-[#C89B4B]/35"
                              }`}
                            >
                              <ShieldCheck className="w-3 h-3 shrink-0" />
                              <span className="font-mono-code">
                                {group.isIdVerified
                                  ? "Verified · "
                                  : "On file · "}
                                {maskLast4(group.idNumber)}
                              </span>
                            </span>
                          ) : (
                            <span className={`text-xs ${t.muted}`}>
                              Not verified
                            </span>
                          )}
                        </td>

                        {/* Stays (expandable booking history) */}
                        <td className="py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            title={`Show ${group.totalBookings} booking${
                              group.totalBookings === 1 ? "" : "s"
                            } & VIP progress`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleExpand(group.key);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-mono-code text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                              isExpanded ? t.accentOutlineBtn : t.outlineBtn
                            }`}
                          >
                            {group.activeStayCount}x
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {group.cancelledCount > 0 && (
                            <p className={`text-[10px] mt-1 ${t.muted}`}>
                              {group.cancelledCount} cancelled
                            </p>
                          )}
                        </td>
                      </tr>

                      {/* Expandable Bookings, Total Spent & VIP Status Row */}
                      {isExpanded && (
                        <tr
                          className={
                            isDark ? "bg-white/[0.02]" : "bg-[#FAF8F4]"
                          }
                        >
                          <td colSpan={4} className="px-4 py-4">
                            <div className="space-y-3.5">
                              {/* Spend & VIP Summary Strip */}
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="space-y-1">
                                  <p className={`text-xs font-semibold ${t.heading}`}>
                                    {group.guest} ·{" "}
                                    <span
                                      className={`font-mono-code ${t.accentText}`}
                                    >
                                      ${group.totalSpent.toLocaleString()} total
                                    </span>
                                    {stayStatusParts.length > 0 && (
                                      <span
                                        className={`font-normal ml-1.5 ${t.muted}`}
                                      >
                                        ({stayStatusParts.join(" · ")})
                                      </span>
                                    )}
                                  </p>

                                  {group.isVip ? (
                                    <p
                                      className={`text-[11px] font-medium inline-flex items-center gap-1 ${t.emeraldText}`}
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                      5% VIP Discount Unlocked ({group.vipReason})
                                    </p>
                                  ) : group.isCancelledOnly ? (
                                    <p className={`text-[11px] ${t.muted}`}>
                                      Cancelled stays only — no active spend.
                                    </p>
                                  ) : (
                                    <div className="flex flex-wrap items-center gap-2.5">
                                      <span className={`text-[11px] ${t.subText}`}>
                                        {group.staysLeft}{" "}
                                        {group.staysLeft === 1
                                          ? "more stay"
                                          : "more stays"}{" "}
                                        or{" "}
                                        <span className="font-mono-code">
                                          ${group.spentLeft.toLocaleString()}
                                        </span>{" "}
                                        to unlock VIP 5% off
                                      </span>
                                      <div
                                        className={`h-1.5 w-28 rounded-full overflow-hidden ${
                                          isDark ? "bg-white/10" : "bg-[#E9E3D7]"
                                        }`}
                                      >
                                        <div
                                          className="h-full rounded-full bg-[#C89B4B] transition-all duration-300"
                                          style={{
                                            width: `${group.progressPct}%`,
                                          }}
                                        />
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openProfileDrawer(group)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${t.outlineBtn}`}
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    Profile &amp; ID
                                  </button>
                                </div>
                              </div>

                              {/* Booking History Cards (read-only) */}
                              <div
                                className={`grid grid-cols-1 gap-2.5 ${
                                  isPanelVisible ? "" : "md:grid-cols-2"
                                }`}
                              >
                                {group.stays.map((stay) => {
                                  const isInactive =
                                    stay.status === "Cancelled" ||
                                    stay.status === "No-Show";

                                  return (
                                    <div
                                      key={stay.id}
                                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${t.card}`}
                                    >
                                      <div className="min-w-0">
                                        <p
                                          className={`font-medium truncate ${t.heading}`}
                                        >
                                          <span className="font-mono-code">
                                            {stay.room}
                                          </span>{" "}
                                          ·{" "}
                                          <span
                                            className={`font-mono-code ${t.accentText}`}
                                          >
                                            {stay.id}
                                          </span>
                                        </p>
                                        <p
                                          className={`font-mono-code text-[11px] mt-0.5 ${t.muted}`}
                                        >
                                          {stay.checkIn} → {stay.checkOut}
                                        </p>
                                      </div>

                                      <div className="flex items-center gap-2 shrink-0">
                                        {renderStatusPill(stay.status)}
                                        <span
                                          className={`font-mono-code font-semibold tabular-nums ${
                                            isInactive
                                              ? "line-through text-slate-400"
                                              : t.heading
                                          }`}
                                        >
                                          $
                                          {Number(
                                            stay.total || 0
                                          ).toLocaleString()}
                                        </span>
                                        {!isInactive && onViewFolio && (
                                          <button
                                            type="button"
                                            onClick={() => onViewFolio(stay)}
                                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${t.outlineBtn}`}
                                          >
                                            Folio
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* RIGHT: PROFILE, ID, PREFERENCES, NOTES & REQUESTS DRAWER */}
        {isPanelVisible && activeGroup && (
          <div
            className={`border rounded-2xl p-6 space-y-4 transition-colors ${t.card}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={`font-luxury font-semibold text-2xl ${t.heading}`}
                  >
                    {activeGroup.guest}
                  </h3>
                  {renderTierBadge(activeGroup, false)}
                </div>

                <div className={`mt-1.5 space-y-1 text-xs ${t.muted}`}>
                  <p className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="break-all">
                      {activeGroup.email || "No email provided"}
                    </span>
                  </p>
                  {activeGroup.phone && (
                    <p className="flex items-center gap-1.5 font-mono-code">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>{activeGroup.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                aria-label="Close guest profile"
                title="Close"
                onClick={handleClosePanel}
                className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${t.outlineBtn}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* ID & Identity Verification Card */}
            <div
              className={`rounded-xl border p-3.5 space-y-2 text-xs ${t.cardInset}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-semibold inline-flex items-center gap-1.5 ${t.heading}`}
                >
                  <ShieldCheck
                    className={`w-3.5 h-3.5 shrink-0 ${t.accentText}`}
                  />
                  ID &amp; Identity Verification
                </span>

                {activeGroup.idNumber && (
                  <button
                    type="button"
                    onClick={() => setShowIdNumber((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${t.outlineBtn}`}
                  >
                    {showIdNumber ? (
                      <>
                        <EyeOff className="w-3 h-3" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3" />
                        Show ID
                      </>
                    )}
                  </button>
                )}
              </div>

              {activeGroup.idNumber ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className={t.muted}>{activeGroup.idTypeLabel}</span>
                    <span
                      className={`font-mono-code font-semibold tracking-wide ${t.heading}`}
                    >
                      {showIdNumber
                        ? activeGroup.idNumber
                        : maskLast4(activeGroup.idNumber)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className={t.muted}>Status</span>
                    <span
                      className={`font-medium ${
                        activeGroup.isIdVerified
                          ? isDark
                            ? "text-emerald-300"
                            : "text-emerald-700"
                          : isDark
                          ? "text-[#F3DFB4]"
                          : "text-[#8A6116]"
                      }`}
                    >
                      {activeGroup.isIdVerified
                        ? "● Verified at check-in"
                        : "● On file (unverified)"}
                    </span>
                  </div>

                  {(activeGroup.checkedInBy || activeGroup.checkedInAt) && (
                    <div
                      className={`flex flex-wrap justify-between gap-2 pt-1.5 border-t ${t.border} ${t.muted}`}
                    >
                      {activeGroup.checkedInBy && (
                        <span>
                          By{" "}
                          <strong className={t.bodyText}>
                            {activeGroup.checkedInBy}
                          </strong>
                        </span>
                      )}
                      {activeGroup.checkedInAt && (
                        <span className="font-mono-code">
                          {activeGroup.checkedInAt}
                        </span>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <p className={`leading-relaxed ${t.muted}`}>
                  Not yet verified — ID or passport will be recorded during
                  check-in.
                </p>
              )}
            </div>

            {/* Preferences & Notes */}
            <div
              className={`rounded-xl border p-3.5 space-y-2.5 text-xs ${t.cardInset}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-semibold inline-flex items-center gap-1.5 ${t.heading}`}
                >
                  <StickyNote
                    className={`w-3.5 h-3.5 shrink-0 ${t.accentText}`}
                  />
                  Preferences &amp; Notes
                </span>

                {!isEditingNotes && (
                  <div className="flex items-center gap-2 shrink-0">
                    {guestSavedMsg && (
                      <span
                        className={`text-[11px] font-medium ${t.emeraldText}`}
                      >
                        {guestSavedMsg}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium whitespace-nowrap cursor-pointer ${t.outlineBtn}`}
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>
                )}
              </div>

              {isEditingNotes ? (
                <div className="space-y-3 pt-1">
                  <div>
                    <label
                      className={`block text-[11px] font-medium mb-1 ${t.muted}`}
                    >
                      Preferences
                    </label>
                    <textarea
                      rows={2}
                      value={draftPrefs}
                      onChange={(e) => setDraftPrefs(e.target.value)}
                      placeholder="e.g. ocean view room, diet, pillow"
                      className={`w-full border rounded-xl p-2.5 text-xs outline-none ${t.input}`}
                    />
                  </div>

                  <div>
                    <label
                      className={`block text-[11px] font-medium mb-1 ${t.muted}`}
                    >
                      Front desk notes
                    </label>
                    <textarea
                      rows={3}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Arrival requests, special notes, follow-ups..."
                      className={`w-full border rounded-xl p-2.5 text-xs outline-none leading-relaxed ${t.input}`}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingNotes(false)}
                      className={`px-3 py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer ${t.outlineBtn}`}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      className={`px-3.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${t.primaryBtn}`}
                    >
                      Save changes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 leading-relaxed">
                  <div>
                    <p className={`text-[11px] font-medium ${t.muted}`}>
                      Preferences
                    </p>
                    <p
                      className={activeGroup.preferences ? t.subText : t.muted}
                    >
                      {activeGroup.preferences || "No preferences recorded."}
                    </p>
                  </div>
                  <div className={`pt-2 border-t ${t.border}`}>
                    <p className={`text-[11px] font-medium ${t.muted}`}>
                      Front desk notes
                    </p>
                    <p className={activeGroup.notes ? t.subText : t.muted}>
                      {activeGroup.notes || "No front desk notes."}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Guest Requests (read-only history) */}
            <div
              className={`rounded-xl border p-3.5 space-y-2 text-xs ${t.cardInset}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-semibold inline-flex items-center gap-1.5 ${t.heading}`}
                >
                  <MessageSquare
                    className={`w-3.5 h-3.5 shrink-0 ${t.accentText}`}
                  />
                  Guest Requests ({activeGroup.requests?.length || 0})
                </span>
              </div>

              {activeGroup.requests?.length > 0 ? (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                  {activeGroup.requests.map((req) => (
                    <div
                      key={req.id}
                      className={`rounded-lg border px-3 py-2 ${t.card}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-medium ${t.heading}`}>
                          <span className="font-mono-code">{req.room}</span> ·{" "}
                          {req.priority}
                        </span>
                        <span className={`text-[10px] ${t.muted}`}>
                          {req.time}
                        </span>
                      </div>
                      <p className={`mt-1 leading-relaxed ${t.subText}`}>
                        {req.text}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={t.muted}>No customer requests recorded.</p>
              )}
            </div>

            {/* Stay & VIP Quick Summary */}
            <div
              className={`rounded-xl border p-3.5 space-y-2.5 text-xs ${t.cardInset}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={t.muted}>
                  {activeGroup.activeStayCount}{" "}
                  {activeGroup.activeStayCount === 1
                    ? "active stay"
                    : "active stays"}
                  {activeGroup.cancelledCount > 0 &&
                    ` · ${activeGroup.cancelledCount} cancelled`}
                </span>
                <span
                  className={`font-mono-code font-semibold tabular-nums ${t.accentText}`}
                >
                  ${activeGroup.totalSpent.toLocaleString()} total
                </span>
              </div>

              {activeGroup.isVip ? (
                <p
                  className={`inline-flex items-center gap-1 font-medium ${t.emeraldText}`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  5% VIP discount unlocked ({activeGroup.vipReason})
                </p>
              ) : activeGroup.isCancelledOnly ? (
                <p className={t.muted}>No active stays yet.</p>
              ) : (
                <div className="space-y-1.5">
                  <p className={`text-[11px] ${t.subText}`}>
                    {activeGroup.staysLeft}{" "}
                    {activeGroup.staysLeft === 1 ? "more stay" : "more stays"} or{" "}
                    <span className="font-mono-code">
                      ${activeGroup.spentLeft.toLocaleString()}
                    </span>{" "}
                    to unlock VIP 5% off
                  </p>
                  <div
                    className={`h-1.5 w-full rounded-full overflow-hidden ${
                      isDark ? "bg-white/10" : "bg-[#E9E3D7]"
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-[#C89B4B] transition-all duration-300"
                      style={{ width: `${activeGroup.progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleToggleExpand(activeGroup.key)}
                className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${t.outlineBtn}`}
              >
                {expandedGuestKey === activeGroup.key ? (
                  <>
                    Hide bookings
                    <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    Show all {activeGroup.totalBookings}{" "}
                    {activeGroup.totalBookings === 1 ? "booking" : "bookings"}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}