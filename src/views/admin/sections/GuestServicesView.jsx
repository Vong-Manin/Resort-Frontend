"use client";

/**
 * @file sections/GuestServicesView.jsx
 * @description Service Coordination view for scheduling, staff assignment,
 * status transitions, and issue logging across Activities, Dining, and Spa.
 */


import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  FileText,
  History,
  MoreHorizontal,
  Play,
  Plus,
  Sparkles,
  UserCheck,
  Utensils,
  Waves,
} from "lucide-react";
import { ModalWrapper } from "../FrontDeskUI";

const CATEGORY_TABS = [
  { key: "All", label: "All", icon: null },
  { key: "Activities", label: "Activities", icon: Waves },
  { key: "Dining", label: "Dining", icon: Utensils },
  { key: "Spa", label: "Spa", icon: Sparkles },
];

const SERVICE_STATUSES = [
  "Scheduled",
  "In Progress",
  "Completed",
  "No-show",
  "Cancelled",
];

const STAFF_BY_CATEGORY = {
  Activities: ["Capt. Dara", "Sopheap M.", "Rithy K.", "Vanna P."],
  Dining: ["Chef Visal", "Nary S.", "Sokha T.", "Bopha R."],
  Spa: ["Sreymom K.", "Channy L.", "Davin H.", "Kanya V."],
};

const ALL_STAFF = [
  ...STAFF_BY_CATEGORY.Activities,
  ...STAFF_BY_CATEGORY.Dining,
  ...STAFF_BY_CATEGORY.Spa,
];

const DEFAULT_SERVICES = [
  {
    id: "SRV-2026-301",
    date: "12-30",
    time: "09:30",
    category: "Activities",
    serviceName: "Snorkel & Sea Kayak Excursion",
    guest: "Elena Rossi",
    room: "S-202",
    guestsCount: 2,
    request: "Need one dry bag for camera gear.",
    staff: "",
    price: 90,
    paymentNote: "Pay on arrival",
    status: "Scheduled",
    issues: [],
    history: [
      {
        id: "h-301-1",
        action: "Service scheduled",
        by: "System",
        time: "08:00 AM",
        note: "Confirmed from booking SBR-2026-1039",
      },
    ],
  },
  {
    id: "SRV-2026-302",
    date: "12-30",
    time: "12:30",
    category: "Dining",
    serviceName: "Coastal Set Lunch",
    guest: "Vannak Pich",
    room: "D-301",
    guestsCount: 1,
    request: "",
    staff: "Chef Visal",
    price: 45,
    paymentNote: "Paid",
    status: "In Progress",
    issues: [],
    history: [
      {
        id: "h-302-1",
        action: "Started service",
        by: "Rathana Keo",
        time: "12:32 PM",
        note: "Assigned to Chef Visal",
      },
    ],
  },
  {
    id: "SRV-2026-303",
    date: "12-30",
    time: "13:30",
    category: "Spa",
    serviceName: "Tide & Stone Couples Spa Ritual",
    guest: "Claire Moreau",
    room: "V-102",
    guestsCount: 2,
    request: "Lavender aromatherapy oil, softer pressure on left shoulder.",
    staff: "Sreymom K.",
    price: 240,
    paymentNote: "Paid",
    status: "Scheduled",
    issues: [],
    history: [
      {
        id: "h-303-1",
        action: "Staff assigned",
        by: "Rathana Keo",
        time: "09:10 AM",
        note: "Assigned to Sreymom K.",
      },
    ],
  },
  {
    id: "SRV-2026-304",
    date: "12-30",
    time: "15:00",
    category: "Spa",
    serviceName: "Khmer Herbal Compress Massage",
    guest: "Dara Meas",
    room: "V-103",
    guestsCount: 1,
    request: "Female therapist preferred, warm room temperature.",
    staff: "",
    price: 85,
    paymentNote: "Pay on arrival",
    status: "Scheduled",
    issues: [],
    history: [
      {
        id: "h-304-1",
        action: "Service scheduled",
        by: "System",
        time: "08:15 AM",
        note: "Awaiting therapist assignment",
      },
    ],
  },
  {
    id: "SRV-2026-305",
    date: "12-30",
    time: "17:00",
    category: "Activities",
    serviceName: "Private Yacht Island Charter",
    guest: "Sophea Sok",
    room: "V-101",
    guestsCount: 4,
    request: "2 child-size life vests and sparkling water on board.",
    staff: "Capt. Dara",
    price: 380,
    paymentNote: "Charge to Room",
    status: "Scheduled",
    issues: [],
    history: [
      {
        id: "h-305-1",
        action: "Staff assigned",
        by: "Rathana Keo",
        time: "10:00 AM",
        note: "Assigned to Capt. Dara",
      },
    ],
  },
  {
    id: "SRV-2026-306",
    date: "12-30",
    time: "19:30",
    category: "Dining",
    serviceName: "Beachfront Seafood Degustation",
    guest: "David Chen",
    room: "S-201",
    guestsCount: 2,
    request: "No shellfish for one guest; quiet corner table near the water.",
    staff: "Chef Visal",
    price: 160,
    paymentNote: "Paid",
    status: "Scheduled",
    issues: [],
    history: [
      {
        id: "h-306-1",
        action: "Service scheduled",
        by: "System",
        time: "08:30 AM",
        note: "Dietary request noted for kitchen",
      },
    ],
  },
];

function getStatusBadgeClass(status, isDark) {
  switch (status) {
    case "Scheduled":
      return isDark
        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
        : "bg-amber-50 text-amber-800 border-amber-200";
    case "In Progress":
      return isDark
        ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
        : "bg-sky-50 text-sky-800 border-sky-200";
    case "Completed":
      return isDark
        ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "No-show":
      return isDark
        ? "bg-orange-500/15 text-orange-300 border-orange-400/30"
        : "bg-orange-50 text-orange-700 border-orange-200";
    case "Cancelled":
      return isDark
        ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
        : "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return isDark
        ? "bg-white/10 text-slate-300 border-white/15"
        : "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default function ServiceCoordinationView({
  initialServices = DEFAULT_SERVICES,
  staffName = "Front Desk",
  matchesSearch = () => true,
  isDark = false,
  t = {},
}) {
  const [services, setServices] = useState(initialServices);
  const [activeCategory, setActiveCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);
  const [onlyIssues, setOnlyIssues] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  const categoryCounts = useMemo(() => {
    const counts = { All: services.length, Activities: 0, Dining: 0, Spa: 0 };
    services.forEach((s) => {
      if (counts[s.category] !== undefined) counts[s.category] += 1;
    });
    return counts;
  }, [services]);

  const summaryStats = useMemo(() => {
    return {
      scheduled: services.filter((s) => s.status === "Scheduled").length,
      inProgress: services.filter((s) => s.status === "In Progress").length,
      completed: services.filter((s) => s.status === "Completed").length,
      attention: services.filter(
        (s) =>
          (s.status === "Scheduled" && !s.staff) ||
          (s.issues && s.issues.length > 0)
      ).length,
    };
  }, [services]);

  const filteredServices = useMemo(() => {
    return services
      .filter((s) =>
        activeCategory === "All" ? true : s.category === activeCategory
      )
      .filter((s) => (statusFilter === "All" ? true : s.status === statusFilter))
      .filter((s) => (onlyUnassigned ? !s.staff : true))
      .filter((s) => (onlyIssues ? s.issues && s.issues.length > 0 : true))
      .filter((s) =>
        matchesSearch(
          `${s.id} ${s.serviceName} ${s.guest} ${s.room} ${s.staff} ${s.request}`
        )
      )
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [
    services,
    activeCategory,
    statusFilter,
    onlyUnassigned,
    onlyIssues,
    matchesSearch,
  ]);

  const nowTimeLabel = () =>
    new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const updateService = (id, updater, historyEntry) => {
    setServices((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextItem = updater(item);
        const nextHistory = historyEntry
          ? [
              {
                id: `${id}-${Date.now()}`,
                by: staffName,
                time: nowTimeLabel(),
                ...historyEntry,
              },
              ...(item.history || []),
            ]
          : item.history || [];
        return { ...nextItem, history: nextHistory };
      })
    );
  };

  const handleAssignStaff = (id, staffMember) => {
    updateService(
      id,
      (item) => ({ ...item, staff: staffMember }),
      {
        action: staffMember ? "Staff assigned" : "Staff unassigned",
        note: staffMember
          ? `Assigned to ${staffMember}`
          : "Returned to unassigned queue",
      }
    );
  };

  const handleStatusChange = (id, nextStatus, note = "") => {
    updateService(
      id,
      (item) => ({ ...item, status: nextStatus }),
      {
        action: `Status → ${nextStatus}`,
        note: note || `Marked as ${nextStatus}`,
      }
    );
    setOpenMenuId(null);
  };

  const handleAddIssue = (id, issue) => {
    updateService(
      id,
      (item) => ({
        ...item,
        issues: [
          {
            id: `iss-${Date.now()}`,
            reportedBy: staffName,
            reportedAt: nowTimeLabel(),
            ...issue,
          },
          ...(item.issues || []),
        ],
      }),
      {
        action: "Service issue reported",
        note: `[${issue.severity}] ${issue.description}`,
      }
    );
  };

  const cardClass =
    t.card ||
    (isDark
      ? "bg-[#0E1E25] border-white/10"
      : "bg-white border-[#E5DEC9]");
  const borderClass = t.border || (isDark ? "border-white/10" : "border-[#ECE7DE]");
  const headingClass = t.heading || (isDark ? "text-white" : "text-[#102A34]");
  const mutedClass = t.muted || (isDark ? "text-slate-400" : "text-slate-500");
  const bodyClass = t.bodyText || (isDark ? "text-slate-200" : "text-slate-700");

  return (
    <section className="space-y-4 sm:space-y-5">
      {/* Category Tabs & Summary Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
          <div
            role="tablist"
            aria-label="Service categories"
            className={`inline-flex items-center gap-1 min-w-max min-h-11 p-1 rounded-2xl border ${
              isDark
                ? "bg-[#111c21] border-white/10"
                : "bg-[#EFEBE2] border-[#DFD8C9]"
            }`}
          >
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.key)}
                  className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-xl text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-[#1C2C33] text-[#E5C17B] font-semibold shadow-sm ring-1 ring-[#C89B4B]/40"
                        : "bg-white text-[#102A34] font-semibold shadow-sm ring-1 ring-[#DCD5C9]"
                      : isDark
                      ? "text-slate-400 hover:text-slate-100 hover:bg-white/5 font-medium"
                      : "text-slate-600 hover:text-[#102A34] hover:bg-white/50 font-medium"
                  }`}
                >
                  <span>{tab.label}</span>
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
                    {categoryCounts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Filters & Summary Button */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by service status"
              className={`h-9 pl-3 pr-8 rounded-xl border text-xs font-medium outline-none appearance-none cursor-pointer ${
                t.input ||
                (isDark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-white border-[#DCD5C9] text-[#102A34]")
              }`}
            >
              <option value="All">All statuses</option>
              {SERVICE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <ChevronDown
              className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedClass}`}
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyUnassigned((v) => !v)}
            className={`h-9 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              onlyUnassigned
                ? isDark
                  ? "bg-amber-500/20 border-amber-400/50 text-amber-200"
                  : "bg-amber-50 border-amber-300 text-amber-800"
                : t.outlineBtn ||
                  (isDark
                    ? "border-white/15 text-slate-300 hover:bg-white/5"
                    : "border-[#DCD5C9] bg-white text-[#102A34] hover:bg-[#F3EFE6]")
            }`}
          >
            Unassigned staff
          </button>

          <button
            type="button"
            onClick={() => setOnlyIssues((v) => !v)}
            className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              onlyIssues
                ? isDark
                  ? "bg-rose-500/20 border-rose-400/50 text-rose-200"
                  : "bg-rose-50 border-rose-300 text-rose-700"
                : t.outlineBtn ||
                  (isDark
                    ? "border-white/15 text-slate-300 hover:bg-white/5"
                    : "border-[#DCD5C9] bg-white text-[#102A34] hover:bg-[#F3EFE6]")
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Issues
          </button>

          <button
            type="button"
            onClick={() => setShowSummary((v) => !v)}
            className={`h-9 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              t.outlineBtn ||
              (isDark
                ? "border-white/15 text-slate-200 hover:bg-white/5"
                : "border-[#DCD5C9] bg-white text-[#102A34] hover:bg-[#F3EFE6]")
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            {showSummary ? "Hide summary" : "Show summary"}
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showSummary ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Collapsible Summary Strip */}
      {showSummary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: "Scheduled",
              value: summaryStats.scheduled,
              accent: "text-amber-600 dark:text-amber-300",
            },
            {
              label: "In Progress",
              value: summaryStats.inProgress,
              accent: "text-sky-600 dark:text-sky-300",
            },
            {
              label: "Completed",
              value: summaryStats.completed,
              accent: "text-emerald-600 dark:text-emerald-300",
            },
            {
              label: "Needs Attention",
              value: summaryStats.attention,
              accent: "text-rose-600 dark:text-rose-300",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}
            >
              <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
                {stat.label}
              </p>
              <p className={`font-luxury text-3xl font-semibold mt-1 ${stat.accent}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Main Service Table */}
      <div className={`border rounded-2xl overflow-hidden ${cardClass}`}>
        {filteredServices.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <CheckCircle2 className={`w-8 h-8 mx-auto mb-2.5 opacity-40 ${mutedClass}`} />
            <p className={`font-luxury font-semibold text-2xl ${headingClass}`}>
              No matching services
            </p>
            <p className={`text-xs mt-1 ${mutedClass}`}>
              Try adjusting your category, status, or search filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[880px]">
              <thead>
                <tr
                  className={`border-b text-[11px] font-semibold uppercase tracking-[0.14em] ${borderClass} ${mutedClass}`}
                >
                  <th className="py-3.5 px-5 w-24">Time</th>
                  <th className="py-3.5 px-4">Service &amp; Guest</th>
                  <th className="py-3.5 px-4 w-48">Assigned Staff</th>
                  <th className="py-3.5 px-4 w-36">Status</th>
                  <th className="py-3.5 px-5 text-right w-52">Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${t.divider || (isDark ? "divide-white/5" : "divide-[#F0EBE1]")}`}>
                {filteredServices.map((srv) => {
                  const hasIssues = srv.issues && srv.issues.length > 0;
                  const staffOptions =
                    STAFF_BY_CATEGORY[srv.category] || ALL_STAFF;

                  return (
                    <tr
                      key={srv.id}
                      onClick={() => setSelectedServiceId(srv.id)}
                      className={`group transition-colors cursor-pointer ${
                        t.rowHover ||
                        (isDark ? "hover:bg-white/[0.03]" : "hover:bg-[#FAF8F4]")
                      }`}
                    >
                      {/* TIME */}
                      <td className="py-4 px-5 align-top whitespace-nowrap">
                        <p className={`font-mono-code text-sm font-bold ${headingClass}`}>
                          {srv.time}
                        </p>
                        <p className={`font-mono-code text-[11px] mt-0.5 ${mutedClass}`}>
                          {srv.date}
                        </p>
                      </td>

                      {/* SERVICE & GUEST + CUSTOMER REQUEST */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-sm font-semibold ${headingClass}`}>
                            {srv.serviceName}
                          </span>
                          {hasIssues && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                isDark
                                  ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
                                  : "bg-rose-50 text-rose-700 border-rose-200"
                              }`}
                            >
                              <AlertTriangle className="w-3 h-3" />
                              {srv.issues.length} issue{srv.issues.length > 1 ? "s" : ""}
                            </span>
                          )}
                        </div>

                        <p className={`text-xs mt-0.5 ${mutedClass}`}>
                          <span className={`font-medium ${bodyClass}`}>{srv.guest}</span> ·{" "}
                          <span className="font-mono-code">{srv.room}</span> ·{" "}
                          {srv.guestsCount} guest{srv.guestsCount === 1 ? "" : "s"} ·{" "}
                          <span className="font-mono-code">${srv.price}</span> ({srv.paymentNote})
                        </p>

                        {srv.request && (
                          <div
                            className={`mt-2 flex items-start gap-1.5 pl-2.5 border-l-2 text-xs ${
                              isDark
                                ? "border-[#C89B4B]/50 text-slate-300"
                                : "border-[#C89B4B]/60 text-slate-600"
                            }`}
                          >
                            <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-70" />
                            <span>{srv.request}</span>
                          </div>
                        )}
                      </td>

                      {/* ASSIGNED STAFF */}
                      <td
                        className="py-4 px-4 align-top"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="relative">
                          <select
                            value={srv.staff}
                            onChange={(e) =>
                              handleAssignStaff(srv.id, e.target.value)
                            }
                            aria-label={`Assign staff for ${srv.serviceName}`}
                            className={`w-full h-9 pl-3 pr-8 rounded-xl border text-xs font-medium outline-none appearance-none cursor-pointer transition-colors ${
                              !srv.staff
                                ? isDark
                                  ? "bg-amber-500/10 border-amber-400/35 text-amber-200"
                                  : "bg-amber-50 border-amber-300 text-amber-900"
                                : t.input ||
                                  (isDark
                                    ? "bg-slate-800 border-slate-700 text-white"
                                    : "bg-white border-[#DCD5C9] text-[#102A34]")
                            }`}
                          >
                            <option value="">Unassigned</option>
                            {staffOptions.map((person) => (
                              <option key={person} value={person}>
                                {person}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${
                              !srv.staff ? "text-amber-600" : mutedClass
                            }`}
                          />
                        </div>
                      </td>

                      {/* STATUS */}
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                            srv.status,
                            isDark
                          )}`}
                        >
                          {srv.status}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td
                        className="py-4 px-5 align-top text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-1.5 relative">
                          {srv.status === "Scheduled" && (
                            <button
                              type="button"
                              onClick={() =>
                                srv.staff
                                  ? handleStatusChange(srv.id, "In Progress")
                                  : setSelectedServiceId(srv.id)
                              }
                              className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                                srv.staff
                                  ? isDark
                                    ? "bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/30"
                                    : "bg-[#102A34] hover:bg-[#193C49] text-white"
                                  : t.primaryBtn ||
                                    "bg-[#C89B4B] hover:bg-[#B5893E] text-[#091217]"
                              }`}
                            >
                              {srv.staff ? (
                                <>
                                  <Play className="w-3 h-3" />
                                  Start
                                </>
                              ) : (
                                <>
                                  <UserCheck className="w-3.5 h-3.5" />
                                  Assign
                                </>
                              )}
                            </button>
                          )}

                          {srv.status === "In Progress" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(srv.id, "Completed")
                              }
                              className="h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Complete
                            </button>
                          )}

                          <button
                            type="button"
                            aria-label="More actions"
                            onClick={() =>
                              setOpenMenuId(openMenuId === srv.id ? null : srv.id)
                            }
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                              t.outlineBtn ||
                              (isDark
                                ? "border-white/15 hover:bg-white/10"
                                : "border-[#DCD5C9] bg-white hover:bg-[#F3EFE6]")
                            }`}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {openMenuId === srv.id && (
                            <div
                              className={`absolute right-0 top-9 z-30 w-44 rounded-xl border shadow-xl p-1.5 text-left ${
                                isDark
                                  ? "bg-[#13242B] border-white/15"
                                  : "bg-white border-[#DCD5C9]"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setSelectedServiceId(srv.id);
                                }}
                                className={`w-full px-3 py-2 rounded-lg text-xs font-medium text-left cursor-pointer ${
                                  isDark ? "hover:bg-white/10" : "hover:bg-[#F3EFE6]"
                                }`}
                              >
                                View details / Log issue
                              </button>
                              {srv.status !== "No-show" &&
                                srv.status !== "Completed" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleStatusChange(srv.id, "No-show")
                                    }
                                    className={`w-full px-3 py-2 rounded-lg text-xs font-medium text-left text-orange-600 dark:text-orange-300 cursor-pointer ${
                                      isDark
                                        ? "hover:bg-orange-500/15"
                                        : "hover:bg-orange-50"
                                    }`}
                                  >
                                    Mark No-show
                                  </button>
                                )}
                              {srv.status !== "Cancelled" &&
                                srv.status !== "Completed" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleStatusChange(srv.id, "Cancelled")
                                    }
                                    className={`w-full px-3 py-2 rounded-lg text-xs font-medium text-left text-rose-600 dark:text-rose-300 cursor-pointer ${
                                      isDark
                                        ? "hover:bg-rose-500/15"
                                        : "hover:bg-rose-50"
                                    }`}
                                  >
                                    Cancel service
                                  </button>
                                )}
                            </div>
                          )}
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

      {/* Service Detail, Staff Assignment, Issues & History Modal */}
      {selectedService && (
        <ServiceDetailModal
          service={selectedService}
          onClose={() => setSelectedServiceId(null)}
          onAssignStaff={(staff) => handleAssignStaff(selectedService.id, staff)}
          onStatusChange={(status, note) =>
            handleStatusChange(selectedService.id, status, note)
          }
          onAddIssue={(issue) => handleAddIssue(selectedService.id, issue)}
          isDark={isDark}
          t={t}
        />
      )}
    </section>
  );
}

function ServiceDetailModal({
  service,
  onClose,
  onAssignStaff,
  onStatusChange,
  onAddIssue,
  isDark,
  t,
}) {
  const [issueText, setIssueText] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const staffOptions = STAFF_BY_CATEGORY[service.category] || ALL_STAFF;

  const headingClass = t.heading || (isDark ? "text-white" : "text-[#102A34]");
  const mutedClass = t.muted || (isDark ? "text-slate-400" : "text-slate-500");
  const borderClass = t.border || (isDark ? "border-white/10" : "border-[#ECE7DE]");
  const insetClass =
    t.cardInset ||
    (isDark ? "bg-white/[0.03] border-white/10" : "bg-[#FAF8F4] border-[#ECE7DE]");

  const handleSubmitIssue = (e) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    onAddIssue({ description: issueText.trim(), severity });
    setIssueText("");
  };

  return (
    <ModalWrapper title={service.serviceName} onClose={onClose} t={t}>
      <div className="space-y-5 text-xs">
        {/* Summary & Request */}
        <div className={`rounded-xl border p-4 space-y-2 ${insetClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`font-mono-code font-semibold ${headingClass}`}>
              {service.id} · {service.category}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                service.status,
                isDark
              )}`}
            >
              {service.status}
            </span>
          </div>
          <p className={mutedClass}>
            <span className={`font-semibold ${headingClass}`}>{service.guest}</span> · Room{" "}
            <span className="font-mono-code">{service.room}</span> · {service.guestsCount}{" "}
            guest{service.guestsCount === 1 ? "" : "s"} ·{" "}
            <span className="font-mono-code">
              {service.date} at {service.time}
            </span>
          </p>
          {service.request && (
            <p
              className={`pt-2 border-t ${borderClass} ${
                isDark ? "text-amber-200" : "text-amber-900"
              }`}
            >
              <strong>Customer Request:</strong> {service.request}
            </p>
          )}
        </div>

        {/* Staff Assignment & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={`block font-medium mb-1 ${mutedClass}`}>
              Assigned Staff
            </label>
            <div className="relative">
              <select
                value={service.staff}
                onChange={(e) => onAssignStaff(e.target.value)}
                className={`w-full h-9 pl-3 pr-8 rounded-xl border outline-none appearance-none cursor-pointer ${
                  t.input ||
                  (isDark
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-white border-[#DCD5C9] text-[#102A34]")
                }`}
              >
                <option value="">Unassigned</option>
                {staffOptions.map((person) => (
                  <option key={person} value={person}>
                    {person}
                  </option>
                ))}
              </select>
              <ChevronDown
                className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedClass}`}
              />
            </div>
          </div>

          <div>
            <label className={`block font-medium mb-1 ${mutedClass}`}>
              Service Status
            </label>
            <div className="relative">
              <select
                value={service.status}
                onChange={(e) => onStatusChange(e.target.value)}
                className={`w-full h-9 pl-3 pr-8 rounded-xl border outline-none appearance-none cursor-pointer ${
                  t.input ||
                  (isDark
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-white border-[#DCD5C9] text-[#102A34]")
                }`}
              >
                {SERVICE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <ChevronDown
                className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedClass}`}
              />
            </div>
          </div>
        </div>

        {/* Service Issues */}
        <div className={`space-y-2.5 pt-3 border-t ${borderClass}`}>
          <p className={`font-semibold text-sm flex items-center gap-1.5 ${headingClass}`}>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            Service Issues ({service.issues?.length || 0})
          </p>

          <form onSubmit={handleSubmitIssue} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={issueText}
              onChange={(e) => setIssueText(e.target.value)}
              placeholder="Record a problem (e.g., weather delay, missing gear)..."
              className={`flex-1 h-9 px-3 rounded-xl border outline-none ${
                t.input ||
                (isDark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-white border-[#DCD5C9] text-[#102A34]")
              }`}
            />
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className={`h-9 px-2.5 rounded-xl border outline-none cursor-pointer ${
                t.input ||
                (isDark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-white border-[#DCD5C9] text-[#102A34]")
              }`}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            <button
              type="submit"
              className="h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Log Issue
            </button>
          </form>

          {service.issues?.length > 0 && (
            <div className="space-y-1.5">
              {service.issues.map((iss) => (
                <div
                  key={iss.id}
                  className={`rounded-xl border px-3 py-2 flex items-start justify-between gap-2 ${
                    isDark
                      ? "bg-rose-500/10 border-rose-400/30 text-rose-200"
                      : "bg-rose-50 border-rose-200 text-rose-900"
                  }`}
                >
                  <div>
                    <p className="font-medium">{iss.description}</p>
                    <p className="text-[11px] opacity-80 mt-0.5">
                      {iss.reportedBy} · {iss.reportedAt}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-current/25">
                    {iss.severity}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity History */}
        <div className={`space-y-2 pt-3 border-t ${borderClass}`}>
          <p className={`font-semibold text-sm flex items-center gap-1.5 ${headingClass}`}>
            <History className="w-4 h-4 opacity-70" />
            Delivery Log ({service.history?.length || 0})
          </p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {(service.history || []).map((entry) => (
              <div key={entry.id} className={`rounded-xl border p-2.5 ${insetClass}`}>
                <p className={`font-semibold ${headingClass}`}>{entry.action}</p>
                {entry.note && <p className={`mt-0.5 ${mutedClass}`}>{entry.note}</p>}
                <p className={`text-[11px] mt-0.5 ${mutedClass}`}>
                  {entry.by} · {entry.time}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
}