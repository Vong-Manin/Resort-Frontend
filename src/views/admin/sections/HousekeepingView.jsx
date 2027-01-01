"use client";

/**
 * @file sections/HousekeepingView.jsx
 * @description Housekeeping task board with room cleaning workflow (Dirty -> Cleaning -> Clean -> Inspected),
 * Maintenance reporting, Lost & Found log, and cleaning history.
 */


import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Clock,
  History,
  Package,
  Play,
  Plus,
  UserCheck,
  Wrench,
} from "lucide-react";
import { ModalWrapper } from "../FrontDeskUI";

const VIEW_TABS = [
  { key: "Tasks", label: "Tasks & Rooms" },
  { key: "Maintenance", label: "Maintenance" },
  { key: "LostFound", label: "Lost & Found" },
  { key: "History", label: "History" },
];

const ROOM_TYPES = ["All rooms", "Villas", "Suites", "Deluxe"];

const HOUSEKEEPERS = ["Sreymom K.", "Bora T.", "Channy L.", "Sokha T."];

const CLEANING_STATUSES = [
  "Dirty",
  "Cleaning",
  "Clean",
  "Inspected",
  "Out of order",
];

function normalizeStatus(status) {
  if (status === "Needs cleaning") return "Dirty";
  if (status === "In cleaning") return "Cleaning";
  if (status === "Ready") return "Inspected";
  return status || "Dirty";
}

function getStatusBadgeClass(status, isDark) {
  switch (status) {
    case "Dirty":
      return isDark
        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
        : "bg-amber-50 text-amber-800 border-amber-200";
    case "Cleaning":
      return isDark
        ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
        : "bg-sky-50 text-sky-800 border-sky-200";
    case "Clean":
      return isDark
        ? "bg-teal-500/15 text-teal-300 border-teal-400/30"
        : "bg-teal-50 text-teal-800 border-teal-200";
    case "Inspected":
      return isDark
        ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Out of order":
      return isDark
        ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
        : "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return isDark
        ? "bg-white/10 text-slate-300 border-white/15"
        : "bg-slate-100 text-slate-700 border-slate-200";
  }
}

const DEFAULT_MAINTENANCE = [
  {
    id: "MNT-2026-101",
    room: "S-205",
    issue: "AC compressor maintenance",
    priority: "High",
    status: "Open",
    reportedBy: "Rathana Keo",
    reportedAt: "10:00 AM",
  },
];

const DEFAULT_LOST_FOUND = [
  {
    id: "LF-2026-201",
    room: "V-102",
    item: "Silver wristwatch (left near bathroom sink)",
    foundBy: "Sreymom K.",
    foundAt: "Dec 30 · 02:15 PM",
    status: "Stored at Front Desk",
  },
];

const DEFAULT_HISTORY = [
  {
    id: "HIS-2026-01",
    room: "V-101",
    action: "Inspected & ready for guest",
    staff: "Sreymom K.",
    time: "10:45 AM",
  },
  {
    id: "HIS-2026-02",
    room: "V-102",
    action: "Inspected & ready for guest",
    staff: "Bora T.",
    time: "11:05 AM",
  },
];

export default function HousekeepingView({
  housekeeping = [],
  hkFilter = "All rooms",
  setHkFilter,
  handleUpdateHousekeeping,
  matchesSearch = () => true,
  isDark = false,
  t = {},
}) {
  const [activeTab, setActiveTab] = useState("Tasks");
  const [statusFilter, setStatusFilter] = useState("All");

  const [roomMeta, setRoomMeta] = useState(() => {
    const initial = {};
    housekeeping.forEach((h, idx) => {
      const st = normalizeStatus(h.status);
      initial[h.room] = {
        status: st,
        staff:
          st === "Cleaning" || st === "Inspected"
            ? HOUSEKEEPERS[idx % HOUSEKEEPERS.length]
            : "",
        schedule: ["10:30 AM", "11:00 AM", "11:20 AM", "01:00 PM"][idx % 4],
        priority: h.room === "S-201" ? "High" : "Normal",
      };
    });
    return initial;
  });

  const [maintenanceList, setMaintenanceList] = useState(DEFAULT_MAINTENANCE);
  const [lostFoundList, setLostFoundList] = useState(DEFAULT_LOST_FOUND);
  const [historyList, setHistoryList] = useState(DEFAULT_HISTORY);

  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [newMaintenance, setNewMaintenance] = useState({
    room: housekeeping[0]?.room || "D-301",
    issue: "",
    priority: "Medium",
  });

  const [showLostFoundModal, setShowLostFoundModal] = useState(false);
  const [newLostItem, setNewLostItem] = useState({
    room: housekeeping[0]?.room || "V-101",
    item: "",
    foundBy: HOUSEKEEPERS[0],
  });

  const nowTime = () =>
    new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const enrichedRooms = useMemo(() => {
    return housekeeping.map((h) => {
      const meta = roomMeta[h.room] || {};
      return {
        ...h,
        workflowStatus: meta.status || normalizeStatus(h.status),
        staff: meta.staff || "",
        schedule: meta.schedule || "11:00 AM",
        priority: meta.priority || "Normal",
      };
    });
  }, [housekeeping, roomMeta]);

  const kpis = useMemo(() => {
    return {
      dirty: enrichedRooms.filter((r) => r.workflowStatus === "Dirty").length,
      cleaning: enrichedRooms.filter((r) => r.workflowStatus === "Cleaning").length,
      ready: enrichedRooms.filter(
        (r) => r.workflowStatus === "Clean" || r.workflowStatus === "Inspected"
      ).length,
      maintenance: maintenanceList.filter((m) => m.status === "Open").length,
    };
  }, [enrichedRooms, maintenanceList]);

  const filteredRooms = useMemo(() => {
    return enrichedRooms
      .filter((h) => {
        if (hkFilter === "All rooms") return true;
        if (hkFilter === "Villas") return h.type === "Villa";
        if (hkFilter === "Suites") return h.type === "Suite";
        if (hkFilter === "Deluxe") return h.type === "Deluxe";
        return true;
      })
      .filter((h) =>
        statusFilter === "All" ? true : h.workflowStatus === statusFilter
      )
      .filter((h) =>
        matchesSearch(`${h.room} ${h.type} ${h.detail} ${h.staff}`)
      );
  }, [enrichedRooms, hkFilter, statusFilter, matchesSearch]);

  const setRoomStatus = (room, nextWorkflowStatus, detailText, staffOverride) => {
    const currentStaff = staffOverride ?? roomMeta[room]?.staff ?? HOUSEKEEPERS[0];

    setRoomMeta((prev) => ({
      ...prev,
      [room]: {
        ...(prev[room] || {}),
        status: nextWorkflowStatus,
        staff: nextWorkflowStatus === "Dirty" ? prev[room]?.staff || "" : currentStaff,
      },
    }));

    if (handleUpdateHousekeeping) {
      let parentStatus = "Needs cleaning";
      if (nextWorkflowStatus === "Cleaning") parentStatus = "In cleaning";
      else if (nextWorkflowStatus === "Clean" || nextWorkflowStatus === "Inspected") {
        parentStatus = "Ready";
      } else if (nextWorkflowStatus === "Out of order") {
        parentStatus = "Out of order";
      }
      handleUpdateHousekeeping(room, parentStatus, detailText);
    }

    setHistoryList((prev) => [
      {
        id: `HIS-${Date.now()}`,
        room,
        action: `${nextWorkflowStatus} — ${detailText}`,
        staff: currentStaff || "Front Desk",
        time: nowTime(),
      },
      ...prev,
    ]);
  };

  const handleAssignStaff = (room, staff) => {
    setRoomMeta((prev) => ({
      ...prev,
      [room]: {
        ...(prev[room] || {}),
        staff,
      },
    }));
  };

  const handleReportMaintenance = (e) => {
    e.preventDefault();
    if (!newMaintenance.issue.trim()) return;
    const entry = {
      id: `MNT-${Date.now()}`,
      room: newMaintenance.room,
      issue: newMaintenance.issue.trim(),
      priority: newMaintenance.priority,
      status: "Open",
      reportedBy: "Rathana Keo",
      reportedAt: nowTime(),
    };
    setMaintenanceList((prev) => [entry, ...prev]);
    setRoomStatus(entry.room, "Out of order", entry.issue, "");
    setNewMaintenance({
      room: housekeeping[0]?.room || "D-301",
      issue: "",
      priority: "Medium",
    });
    setShowMaintenanceModal(false);
  };

  const handleResolveMaintenance = (item) => {
    setMaintenanceList((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, status: "Resolved" } : m))
    );
    setRoomStatus(item.room, "Dirty", "Maintenance cleared · Needs cleaning", "");
  };

  const handleAddLostItem = (e) => {
    e.preventDefault();
    if (!newLostItem.item.trim()) return;
    setLostFoundList((prev) => [
      {
        id: `LF-${Date.now()}`,
        room: newLostItem.room,
        item: newLostItem.item.trim(),
        foundBy: newLostItem.foundBy,
        foundAt: `Today · ${nowTime()}`,
        status: "Stored at Front Desk",
      },
      ...prev,
    ]);
    setNewLostItem({
      room: housekeeping[0]?.room || "V-101",
      item: "",
      foundBy: HOUSEKEEPERS[0],
    });
    setShowLostFoundModal(false);
  };

  const handleMarkReturned = (id) => {
    setLostFoundList((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "Returned to guest" } : i))
    );
  };

  const cardClass =
    t.card ||
    (isDark ? "bg-[#0E1E25] border-white/10" : "bg-white border-[#E5DEC9]");
  const borderClass = t.border || (isDark ? "border-white/10" : "border-[#ECE7DE]");
  const headingClass = t.heading || (isDark ? "text-white" : "text-[#102A34]");
  const mutedClass = t.muted || (isDark ? "text-slate-400" : "text-slate-500");
  const bodyClass = t.bodyText || (isDark ? "text-slate-200" : "text-slate-700");
  const insetClass =
    t.cardInset ||
    (isDark ? "bg-white/[0.03] border-white/10" : "bg-[#FAF8F4] border-[#ECE7DE]");

  return (
    <section className="space-y-4 sm:space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
            Dirty Rooms
          </p>
          <p className="font-luxury text-3xl font-semibold mt-1 text-amber-600 dark:text-amber-300">
            {kpis.dirty}
          </p>
        </div>

        <div className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
            In Cleaning
          </p>
          <p className="font-luxury text-3xl font-semibold mt-1 text-sky-600 dark:text-sky-300">
            {kpis.cleaning}
          </p>
        </div>

        <div className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
            Clean &amp; Inspected
          </p>
          <p className="font-luxury text-3xl font-semibold mt-1 text-emerald-600 dark:text-emerald-300">
            {kpis.ready}
          </p>
        </div>

        <div className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
            Open Maintenance
          </p>
          <p className="font-luxury text-3xl font-semibold mt-1 text-rose-600 dark:text-rose-300">
            {kpis.maintenance}
          </p>
        </div>
      </div>

      {/* Tabs + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="overflow-x-auto pb-1 lg:pb-0">
          <div
            role="tablist"
            aria-label="Housekeeping sections"
            className={`inline-flex items-center gap-1 min-w-max min-h-11 p-1 rounded-2xl border ${
              isDark
                ? "bg-[#111c21] border-white/10"
                : "bg-[#EFEBE2] border-[#DFD8C9]"
            }`}
          >
            {VIEW_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.key)}
                  className={`h-9 px-3.5 rounded-xl text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-[#1C2C33] text-[#E5C17B] font-semibold shadow-sm ring-1 ring-[#C89B4B]/40"
                        : "bg-white text-[#102A34] font-semibold shadow-sm ring-1 ring-[#DCD5C9]"
                      : isDark
                      ? "text-slate-400 hover:text-slate-100 hover:bg-white/5 font-medium"
                      : "text-slate-600 hover:text-[#102A34] hover:bg-white/50 font-medium"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMaintenanceModal(true)}
            className={`h-9 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              t.outlineBtn ||
              (isDark
                ? "border-white/15 text-slate-200 hover:bg-white/5"
                : "border-[#DCD5C9] bg-white text-[#102A34] hover:bg-[#F3EFE6]")
            }`}
          >
            <Wrench className="w-3.5 h-3.5 text-rose-500" />
            Report Maintenance
          </button>

          <button
            type="button"
            onClick={() => setShowLostFoundModal(true)}
            className={`h-9 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              t.outlineBtn ||
              (isDark
                ? "border-white/15 text-slate-200 hover:bg-white/5"
                : "border-[#DCD5C9] bg-white text-[#102A34] hover:bg-[#F3EFE6]")
            }`}
          >
            <Package className="w-3.5 h-3.5 text-[#C89B4B]" />
            Log Lost &amp; Found
          </button>
        </div>
      </div>

      {/* TAB 1: TASKS & ROOMS */}
      {activeTab === "Tasks" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {ROOM_TYPES.map((type) => {
                const active = hkFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setHkFilter?.(type)}
                    className={`h-8 px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? isDark
                          ? "bg-[#C89B4B]/20 text-[#E5C17B] border-[#C89B4B]/40"
                          : "bg-[#EFEBE2] text-[#102A34] border-[#DCD5C9] font-semibold"
                        : t.outlineBtn ||
                          (isDark
                            ? "border-white/10 text-slate-400 hover:bg-white/5"
                            : "border-[#E5DEC9] bg-white text-slate-600 hover:bg-[#FAF8F4]")
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by cleaning status"
                className={`h-9 pl-3 pr-8 rounded-xl border text-xs font-medium outline-none appearance-none cursor-pointer ${
                  t.input ||
                  (isDark
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-white border-[#DCD5C9] text-[#102A34]")
                }`}
              >
                <option value="All">All statuses</option>
                {CLEANING_STATUSES.map((st) => (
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

          <div className={`border rounded-2xl overflow-hidden ${cardClass}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr
                    className={`border-b text-[11px] font-semibold uppercase tracking-[0.14em] ${borderClass} ${mutedClass}`}
                  >
                    <th className="py-3.5 px-5">Room</th>
                    <th className="py-3.5 px-4">Schedule &amp; Notes</th>
                    <th className="py-3.5 px-4 w-48">Housekeeper</th>
                    <th className="py-3.5 px-4 w-32">Status</th>
                    <th className="py-3.5 px-5 text-right w-48">Action</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y ${
                    t.divider || (isDark ? "divide-white/5" : "divide-[#F0EBE1]")
                  }`}
                >
                  {filteredRooms.length === 0 ? (
                    <tr>
                      <td colSpan={5} className={`py-12 text-center text-xs ${mutedClass}`}>
                        No rooms match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredRooms.map((item) => {
                      const st = item.workflowStatus;
                      return (
                        <tr
                          key={item.room}
                          className={`transition-colors ${
                            t.rowHover ||
                            (isDark ? "hover:bg-white/[0.03]" : "hover:bg-[#FAF8F4]")
                          }`}
                        >
                          <td className="py-4 px-5 align-top whitespace-nowrap">
                            <p className={`font-mono-code text-sm font-bold ${headingClass}`}>
                              {item.room}
                            </p>
                            <p className={`text-[11px] mt-0.5 ${mutedClass}`}>{item.type}</p>
                          </td>

                          <td className="py-4 px-4 align-top">
                            <p className={`text-xs font-medium inline-flex items-center gap-1.5 ${bodyClass}`}>
                              <Clock className="w-3.5 h-3.5 opacity-60" />
                              Scheduled: <span className="font-mono-code">{item.schedule}</span>
                             {item.priority === "High" && (st === "Dirty" || st === "Cleaning") && (
  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-300">
    Urgent
  </span>
)}
                            </p>
                            <p className={`text-xs mt-1 ${mutedClass}`}>{item.detail}</p>
                          </td>

                          <td className="py-4 px-4 align-top">
                            <div className="relative">
                              <select
                                value={item.staff}
                                onChange={(e) => handleAssignStaff(item.room, e.target.value)}
                                aria-label={`Assign housekeeper for ${item.room}`}
                                className={`w-full h-9 pl-3 pr-8 rounded-xl border text-xs font-medium outline-none appearance-none cursor-pointer ${
                                  !item.staff && st === "Dirty"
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
                                {HOUSEKEEPERS.map((person) => (
                                  <option key={person} value={person}>
                                    {person}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedClass}`}
                              />
                            </div>
                          </td>

                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                                st,
                                isDark
                              )}`}
                            >
                              {st}
                            </span>
                          </td>

                          <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                            {st === "Dirty" && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRoomStatus(
                                    item.room,
                                    "Cleaning",
                                    `${item.staff || HOUSEKEEPERS[0]} · Started now`,
                                    item.staff || HOUSEKEEPERS[0]
                                  )
                                }
                                className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                                  t.primaryBtn ||
                                  "bg-[#C89B4B] hover:bg-[#B5893E] text-[#091217]"
                                }`}
                              >
                                <Play className="w-3 h-3" />
                                Start cleaning
                              </button>
                            )}

                            {st === "Cleaning" && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRoomStatus(
                                    item.room,
                                    "Clean",
                                    "Cleaning finished · Awaiting inspection"
                                  )
                                }
                                className="h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                              >
                               
                                Mark clean
                              </button>
                            )}

                            {st === "Clean" && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRoomStatus(item.room, "Inspected", "Inspected & ready")
                                }
                                className="h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Inspect &amp; Ready
                              </button>
                            )}

                            {st === "Inspected" && (
                              <span className="text-xs font-medium inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-300">
                                <UserCheck className="w-3.5 h-3.5" />
                                Ready for guest
                              </span>
                            )}

                            {st === "Out of order" && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRoomStatus(
                                    item.room,
                                    "Dirty",
                                    "Maintenance cleared · Needs cleaning",
                                    ""
                                  )
                                }
                                className={`h-8 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                                  t.outlineBtn ||
                                  (isDark
                                    ? "border-white/15 text-slate-200"
                                    : "border-[#DCD5C9] bg-white text-[#102A34]")
                                }`}
                              >
                                Back in service
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MAINTENANCE */}
      {activeTab === "Maintenance" && (
        <div className={`border rounded-2xl p-5 space-y-3 ${cardClass}`}>
          {maintenanceList.length === 0 ? (
            <p className={`text-xs py-8 text-center ${mutedClass}`}>
              No maintenance requests logged.
            </p>
          ) : (
            maintenanceList.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${insetClass}`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-mono-code text-sm font-bold ${headingClass}`}>
                      {m.room}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        m.status === "Open"
                          ? isDark
                            ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                          : isDark
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {m.status}
                    </span>
                    <span className={`text-[11px] ${mutedClass}`}>Priority: {m.priority}</span>
                  </div>
                  <p className={`text-xs ${bodyClass}`}>{m.issue}</p>
                  <p className={`text-[11px] ${mutedClass}`}>
                    Reported by {m.reportedBy} · {m.reportedAt}
                  </p>
                </div>

                {m.status === "Open" && (
                  <button
                    type="button"
                    onClick={() => handleResolveMaintenance(m)}
                    className="h-8 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: LOST & FOUND */}
      {activeTab === "LostFound" && (
        <div className={`border rounded-2xl p-5 space-y-3 ${cardClass}`}>
          {lostFoundList.length === 0 ? (
            <p className={`text-xs py-8 text-center ${mutedClass}`}>
              No lost &amp; found items recorded.
            </p>
          ) : (
            lostFoundList.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${insetClass}`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-mono-code text-sm font-bold ${headingClass}`}>
                      {item.room}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        item.status === "Returned to guest"
                          ? isDark
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : isDark
                          ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className={`text-xs ${bodyClass}`}>{item.item}</p>
                  <p className={`text-[11px] ${mutedClass}`}>
                    Found by {item.foundBy} · {item.foundAt}
                  </p>
                </div>

                {item.status !== "Returned to guest" && (
                  <button
                    type="button"
                    onClick={() => handleMarkReturned(item.id)}
                    className={`h-8 px-3.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      t.outlineBtn ||
                      (isDark
                        ? "border-white/15 text-slate-200"
                        : "border-[#DCD5C9] bg-white text-[#102A34]")
                    }`}
                  >
                    Mark Returned
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: HISTORY */}
      {activeTab === "History" && (
        <div className={`border rounded-2xl p-5 space-y-2.5 ${cardClass}`}>
          {historyList.length === 0 ? (
            <p className={`text-xs py-8 text-center ${mutedClass}`}>
              No cleaning activity recorded yet.
            </p>
          ) : (
            historyList.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 ${insetClass}`}
              >
                <div className="flex items-start gap-2.5">
                  <History className={`w-4 h-4 mt-0.5 shrink-0 ${mutedClass}`} />
                  <div>
                    <p className={`text-xs font-semibold ${headingClass}`}>
                      <span className="font-mono-code">{entry.room}</span> · {entry.action}
                    </p>
                    <p className={`text-[11px] mt-0.5 ${mutedClass}`}>By {entry.staff}</p>
                  </div>
                </div>
                <span className={`font-mono-code text-[11px] shrink-0 ${mutedClass}`}>
                  {entry.time}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* REPORT MAINTENANCE MODAL */}
      {showMaintenanceModal && (
        <ModalWrapper
          title="Report Maintenance Request"
          onClose={() => setShowMaintenanceModal(false)}
          t={t}
        >
          <form onSubmit={handleReportMaintenance} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block font-medium mb-1 ${mutedClass}`}>Room</label>
                <select
                  value={newMaintenance.room}
                  onChange={(e) =>
                    setNewMaintenance({ ...newMaintenance, room: e.target.value })
                  }
                  className={`w-full h-9 px-3 rounded-xl border outline-none ${
                    t.input ||
                    (isDark
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-white border-[#DCD5C9] text-[#102A34]")
                  }`}
                >
                  {housekeeping.map((h) => (
                    <option key={h.room} value={h.room}>
                      {h.room} ({h.type})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={`block font-medium mb-1 ${mutedClass}`}>Priority</label>
                <select
                  value={newMaintenance.priority}
                  onChange={(e) =>
                    setNewMaintenance({ ...newMaintenance, priority: e.target.value })
                  }
                  className={`w-full h-9 px-3 rounded-xl border outline-none ${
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
              </div>
            </div>

            <div>
              <label className={`block font-medium mb-1 ${mutedClass}`}>
                Damaged facility / issue
              </label>
              <textarea
                rows={3}
                required
                value={newMaintenance.issue}
                onChange={(e) =>
                  setNewMaintenance({ ...newMaintenance, issue: e.target.value })
                }
                placeholder="e.g., Broken shower head, AC not cooling..."
                className={`w-full border rounded-xl p-3 outline-none ${
                  t.input ||
                  (isDark
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-white border-[#DCD5C9] text-[#102A34]")
                }`}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowMaintenanceModal(false)}
                className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Submit &amp; Mark Out of order
              </button>
            </div>
          </form>
        </ModalWrapper>
      )}

      {/* LOG LOST & FOUND MODAL */}
      {showLostFoundModal && (
        <ModalWrapper
          title="Log Lost & Found Item"
          onClose={() => setShowLostFoundModal(false)}
          t={t}
        >
          <form onSubmit={handleAddLostItem} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block font-medium mb-1 ${mutedClass}`}>Room</label>
                <select
                  value={newLostItem.room}
                  onChange={(e) =>
                    setNewLostItem({ ...newLostItem, room: e.target.value })
                  }
                  className={`w-full h-9 px-3 rounded-xl border outline-none ${
                    t.input ||
                    (isDark
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-white border-[#DCD5C9] text-[#102A34]")
                  }`}
                >
                  {housekeeping.map((h) => (
                    <option key={h.room} value={h.room}>
                      {h.room} ({h.type})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={`block font-medium mb-1 ${mutedClass}`}>Found by</label>
                <select
                  value={newLostItem.foundBy}
                  onChange={(e) =>
                    setNewLostItem({ ...newLostItem, foundBy: e.target.value })
                  }
                  className={`w-full h-9 px-3 rounded-xl border outline-none ${
                    t.input ||
                    (isDark
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-white border-[#DCD5C9] text-[#102A34]")
                  }`}
                >
                  {HOUSEKEEPERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={`block font-medium mb-1 ${mutedClass}`}>
                Item description
              </label>
              <textarea
                rows={3}
                required
                value={newLostItem.item}
                onChange={(e) =>
                  setNewLostItem({ ...newLostItem, item: e.target.value })
                }
                placeholder="e.g., White phone charger found under bed..."
                className={`w-full border rounded-xl p-3 outline-none ${
                  t.input ||
                  (isDark
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-white border-[#DCD5C9] text-[#102A34]")
                }`}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowLostFoundModal(false)}
                className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`h-9 px-4 rounded-xl font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  t.primaryBtn ||
                  "bg-[#C89B4B] hover:bg-[#B5893E] text-[#091217]"
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                Save Item
              </button>
            </div>
          </form>
        </ModalWrapper>
      )}
    </section>
  );
}