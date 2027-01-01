"use client";

/**
 * @file sections/RoomManagementView.jsx
 * @description Room Management rack (list & grid views) supporting room assignment, in-house transfers, maintenance reporting, and readiness updates.
 */


import React, { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  BedDouble,
  CheckCircle2,
  LayoutGrid,
  List,
  Sparkles,
  UserPlus,
  Users,
  Wrench,
} from "lucide-react";
import { ModalWrapper } from "../FrontDeskUI";
import { getTodayISO } from "../frontDeskData";

const STATUS_TABS = [
  "All",
  "Available",
  "Reserved",
  "Occupied",
  "Cleaning",
  "Maintenance",
  "Out of Service",
];

const ROOM_RATES_BY_TYPE = {
  Villa: 420,
  Suite: 320,
  Deluxe: 210,
};

const ROOM_CAPACITY_BY_TYPE = {
  Villa: 4,
  Suite: 2,
  Deluxe: 2,
};

const ROOM_FACILITIES_MAP = {
  "Oceanfront Pool Villa": ["Private Pool", "Ocean View", "King Bed", "Wi-Fi", "AC", "Mini Bar"],
  "Garden Pool Villa": ["Private Pool", "Garden View", "King Bed", "Wi-Fi", "AC", "Terrace"],
  "Coastal Suite": ["Sea View", "Balcony", "Queen Bed", "Wi-Fi", "AC", "Bathtub"],
  "Sunset Corner Suite": ["Sunset View", "Corner Balcony", "King Bed", "Wi-Fi", "AC", "Lounge"],
  Villa: ["Private Pool", "King Bed", "Wi-Fi", "AC", "Terrace"],
  Suite: ["Balcony", "King Bed", "Wi-Fi", "AC", "Bathtub"],
  Deluxe: ["Queen Bed", "Wi-Fi", "AC", "Garden View"],
};

function getStatusStyles(status, isDark) {
  switch (status) {
    case "Available":
      return {
        dot: "bg-emerald-500",
        badge: isDark
          ? "bg-emerald-500/15 text-emerald-300"
          : "bg-emerald-50 text-emerald-700",
      };
    case "Reserved":
      return {
        dot: "bg-amber-400",
        badge: isDark
          ? "bg-amber-500/15 text-amber-300"
          : "bg-amber-50 text-amber-800",
      };
    case "Occupied":
      return {
        dot: "bg-indigo-500",
        badge: isDark
          ? "bg-indigo-500/15 text-indigo-300"
          : "bg-indigo-50 text-indigo-700",
      };
    case "Cleaning":
      return {
        dot: "bg-sky-500",
        badge: isDark ? "bg-sky-500/15 text-sky-300" : "bg-sky-50 text-sky-700",
      };
    case "Maintenance":
      return {
        dot: "bg-orange-500",
        badge: isDark
          ? "bg-orange-500/15 text-orange-300"
          : "bg-orange-50 text-orange-800",
      };
    default:
      return {
        dot: "bg-rose-500",
        badge: isDark
          ? "bg-rose-500/15 text-rose-300"
          : "bg-rose-50 text-rose-700",
      };
  }
}

function getCleanColor(cleanStatus) {
  if (cleanStatus === "Ready" || cleanStatus === "Clean" || cleanStatus === "Inspected") {
    return "text-emerald-600 dark:text-emerald-300";
  }
  if (
    cleanStatus === "In cleaning" ||
    cleanStatus === "Cleaning" ||
    cleanStatus === "Needs cleaning" ||
    cleanStatus === "Dirty"
  ) {
    return "text-sky-600 dark:text-sky-300";
  }
  if (cleanStatus === "Out of order") {
    return "text-rose-600 dark:text-rose-300";
  }
  return "text-slate-500";
}

function normalizeRoomStatus(rm, hk) {
  if (rm.status === "Out of Service" || hk?.status === "Out of order") return "Out of Service";
  if (rm.status === "Maintenance") return "Maintenance";
  if (rm.status === "Occupied") return "Occupied";
  if (rm.status === "Reserved") return "Reserved";
  if (
    hk?.status === "Needs cleaning" ||
    hk?.status === "Cleaning" ||
    hk?.status === "In cleaning"
  ) {
    return "Cleaning";
  }
  return "Available";
}

export default function RoomManagementView({
  rooms = [],
  reservations = [],
  housekeeping = [],
  matchesSearch = () => true,
  onAssignRoom,
  onTransferRoom,
  onReportMaintenance,
  onMarkRoomReady,
  isDark = false,
  t = {},
}) {
  const [statusTab, setStatusTab] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [viewMode, setViewMode] = useState("list");

  // Modal state
  const [activeRoomCode, setActiveRoomCode] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [selectedResId, setSelectedResId] = useState("");
  const [transferToRoom, setTransferToRoom] = useState("");
  const [transferReason, setTransferReason] = useState("");
  const [maintType, setMaintType] = useState("Maintenance");
  const [maintIssue, setMaintIssue] = useState("");

  const enrichedRooms = useMemo(() => {
    return rooms.map((rm) => {
      const hk = housekeeping.find((h) => h.room === rm.room);
      const activeStay = reservations.find(
        (r) =>
          r.room === rm.room &&
          (r.status === "Checked-In" || r.status === "Confirmed" || r.status === "Approved")
      );
      const status = normalizeRoomStatus(rm, hk);
      const typeName = rm.type || rm.name || activeStay?.roomName || "Deluxe";
      const rate = Number(rm.rate || rm.price || ROOM_RATES_BY_TYPE[typeName] || 280);
      const capacity = Number(rm.capacity || ROOM_CAPACITY_BY_TYPE[typeName] || 2);
      const facilities =
        rm.facilities ||
        ROOM_FACILITIES_MAP[typeName] || ["King Bed", "Wi-Fi", "AC", "Terrace"];

      return {
        ...rm,
        typeName,
        rate,
        capacity,
        floor:
          rm.floor ||
          (rm.room?.startsWith("V-")
            ? "Beachfront Villa"
            : rm.room?.startsWith("S-")
            ? "Suite Wing"
            : "Garden Wing"),
        description:
          rm.description ||
          `Thoughtfully designed ${typeName.toLowerCase()} with coastal tones, natural light, and private outdoor space.`,
        facilities,
        cleaningStatus: hk?.status || "Ready",
        status,
        activeStay: activeStay || null,
      };
    });
  }, [rooms, housekeeping, reservations]);

  const roomTypes = useMemo(() => {
    const set = new Set(enrichedRooms.map((r) => r.typeName));
    return ["All types", ...Array.from(set)];
  }, [enrichedRooms]);

  const counts = useMemo(() => {
    const c = {
      All: enrichedRooms.length,
      Available: 0,
      Reserved: 0,
      Occupied: 0,
      Cleaning: 0,
      Maintenance: 0,
      "Out of Service": 0,
    };
    enrichedRooms.forEach((r) => {
      if (c[r.status] !== undefined) c[r.status] += 1;
    });
    return c;
  }, [enrichedRooms]);

  const filteredRooms = useMemo(() => {
    return enrichedRooms
      .filter((r) => statusTab === "All" || r.status === statusTab)
      .filter((r) => typeFilter === "All types" || r.typeName === typeFilter)
      .filter((r) =>
        matchesSearch(
          `${r.room} ${r.typeName} ${r.status} ${r.cleaningStatus} ${r.activeStay?.guest || ""}`
        )
      );
  }, [enrichedRooms, statusTab, typeFilter, matchesSearch]);

  const groupedRooms = useMemo(() => {
    const groups = {};
    filteredRooms.forEach((rm) => {
      if (!groups[rm.typeName]) groups[rm.typeName] = [];
      groups[rm.typeName].push(rm);
    });
    return Object.entries(groups);
  }, [filteredRooms]);

  const availableRooms = useMemo(
    () => enrichedRooms.filter((r) => r.status === "Available"),
    [enrichedRooms]
  );

  const assignableReservations = useMemo(
    () =>
      reservations.filter(
        (r) =>
          (r.status === "Confirmed" || r.status === "Approved" || r.status === "Pending") &&
          r.room !== activeRoomCode
      ),
    [reservations, activeRoomCode]
  );

  const activeRoom = useMemo(
    () => enrichedRooms.find((r) => r.room === activeRoomCode) || null,
    [enrichedRooms, activeRoomCode]
  );

  const openModal = (roomCode, mode) => {
    setActiveRoomCode(roomCode);
    setModalMode(mode);
    setSelectedResId(assignableReservations[0]?.id || "");
    setTransferToRoom(availableRooms.find((r) => r.room !== roomCode)?.room || "");
    setTransferReason("");
    setMaintType("Maintenance");
    setMaintIssue("");
  };

  const closeModal = () => {
    setActiveRoomCode(null);
    setModalMode(null);
  };

  return (
    <section className="space-y-6">
      {/* Unified Minimal Filter Toolbar */}
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b ${t.border}`}
      >
        <div className="overflow-x-auto pb-1 md:pb-0">
          <div className="inline-flex items-center gap-1 min-w-max">
            {STATUS_TABS.map((tab) => {
              const active = statusTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-[#C89B4B]/20 text-[#E5C17B] font-semibold"
                        : "bg-[#102A34] text-white font-semibold"
                      : `${t.muted} hover:bg-black/5 dark:hover:bg-white/5`
                  }`}
                >
                  <span>{tab}</span>
                  <span className="ml-1.5 font-mono-code text-[11px] opacity-75">
                    {counts[tab] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by room type"
            className={`h-9 px-3 rounded-xl border text-xs font-medium outline-none cursor-pointer ${t.input}`}
          >
            {roomTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <div
            className={`inline-flex p-0.5 rounded-xl border ${
              isDark ? "bg-[#111c21] border-white/10" : "bg-white border-[#DCD5C9]"
            }`}
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid view"
              className={`h-8 w-8 rounded-lg flex items-center justify-center cursor-pointer ${
                viewMode === "grid"
                  ? isDark
                    ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                    : "bg-[#F5F1E8] text-[#102A34]"
                  : t.muted
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List view"
              className={`h-8 w-8 rounded-lg flex items-center justify-center cursor-pointer ${
                viewMode === "list"
                  ? isDark
                    ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                    : "bg-[#F5F1E8] text-[#102A34]"
                  : t.muted
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredRooms.length === 0 ? (
        <div className={`border rounded-2xl p-12 text-center ${t.card}`}>
          <BedDouble className={`w-7 h-7 mx-auto mb-2 ${t.muted}`} />
          <p className={`font-luxury text-2xl font-semibold ${t.heading}`}>No rooms match</p>
          <p className={`text-xs mt-1 ${t.muted}`}>Try another status tab or room type.</p>
        </div>
      ) : viewMode === "grid" ? (
        /* GROUPED ROOM RACK VIEW */
        <div className="space-y-6">
          {groupedRooms.map(([groupName, groupRooms]) => (
            <div key={groupName} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className={`font-luxury text-xl font-semibold ${t.heading}`}>
                  {groupName}s
                  <span className={`ml-2 font-mono-code text-xs font-normal ${t.muted}`}>
                    ({groupRooms.length})
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5">
                {groupRooms.map((rm) => {
                  const st = getStatusStyles(rm.status, isDark);
                  return (
                    <article
                      key={rm.room}
                      onClick={() => openModal(rm.room, "details")}
                      className={`group border rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition-all cursor-pointer ${
                        t.card
                      } ${
                        isDark
                          ? "hover:border-[#C89B4B]/40"
                          : "hover:border-[#C89B4B]/60 hover:shadow-sm"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />
                          <h4 className={`font-mono-code text-base font-bold ${t.heading}`}>
                            {rm.room}
                          </h4>
                          <span className={`text-xs font-mono-code ${t.muted}`}>
                            ${rm.rate}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.badge}`}
                        >
                          {rm.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs gap-2">
                        <span
                          className={`truncate ${
                            rm.activeStay ? `font-medium ${t.heading}` : t.muted
                          }`}
                        >
                          {rm.activeStay
                            ? rm.activeStay.guest
                            : rm.detail && (rm.status === "Maintenance" || rm.status === "Out of Service")
                            ? rm.detail
                            : `Up to ${rm.capacity} guests`}
                        </span>

                        <span
                          className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-medium ${getCleanColor(
                            rm.cleaningStatus
                          )}`}
                        >
                          <Sparkles className="w-3 h-3" />
                          {rm.cleaningStatus}
                        </span>
                      </div>

                      <div className={`flex items-center justify-between pt-2.5 border-t text-xs ${t.border}`}>
                        <span className={`text-[11px] ${t.muted} group-hover:underline`}>
                          View details
                        </span>

                        {rm.status === "Available" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openModal(rm.room, "assign");
                            }}
                            className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${t.primaryBtn}`}
                          >
                            <UserPlus className="w-3 h-3" />
                            Assign
                          </button>
                        )}
                        {rm.status === "Occupied" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openModal(rm.room, "transfer");
                            }}
                            className={`h-7 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${t.outlineBtn}`}
                          >
                            <ArrowRightLeft className="w-3 h-3" />
                            Transfer
                          </button>
                        )}
                        {(rm.status === "Maintenance" ||
                          rm.status === "Out of Service" ||
                          rm.status === "Cleaning") &&
                          onMarkRoomReady && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onMarkRoomReady(rm.room);
                              }}
                              className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Ready
                            </button>
                          )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* CLEAN LIST VIEW */
        <div className={`border rounded-2xl overflow-x-auto ${t.card}`}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-[11px] font-semibold uppercase tracking-[0.1em] ${t.border} ${t.muted}`}
              >
                <th className="py-3.5 pl-5 pr-3">Room</th>
                <th className="py-3.5 px-3">Type</th>
                <th className="py-3.5 px-3">Rate</th>
                <th className="py-3.5 px-3">Capacity</th>
                <th className="py-3.5 px-3">Guest</th>
                <th className="py-3.5 px-3">Cleaning</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${t.divider}`}>
              {filteredRooms.map((rm) => {
                const st = getStatusStyles(rm.status, isDark);
                return (
                  <tr
                    key={rm.room}
                    onClick={() => openModal(rm.room, "details")}
                    className={`cursor-pointer transition-colors ${t.rowHover}`}
                  >
                    <td className="py-3.5 pl-5 pr-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />
                        <span className={`font-mono-code font-bold text-xs ${t.heading}`}>
                          {rm.room}
                        </span>
                      </span>
                    </td>
                    <td className={`py-3.5 px-3 text-xs whitespace-nowrap ${t.bodyText}`}>
                      {rm.typeName}
                    </td>
                    <td className={`py-3.5 px-3 font-mono-code text-xs whitespace-nowrap ${t.heading}`}>
                      ${rm.rate}/nt
                    </td>
                    <td className={`py-3.5 px-3 text-xs whitespace-nowrap ${t.muted}`}>
                      {rm.capacity} guests
                    </td>
                    <td className={`py-3.5 px-3 text-xs font-medium whitespace-nowrap ${t.heading}`}>
                      {rm.activeStay ? rm.activeStay.guest : "—"}
                    </td>
                    <td
                      className={`py-3.5 px-3 text-xs font-medium whitespace-nowrap ${getCleanColor(
                        rm.cleaningStatus
                      )}`}
                    >
                      {rm.cleaningStatus}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.badge}`}
                      >
                        {rm.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      {rm.status === "Available" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openModal(rm.room, "assign");
                          }}
                          className={`h-7 px-3 rounded-lg text-xs font-semibold cursor-pointer ${t.primaryBtn}`}
                        >
                          Assign
                        </button>
                      )}
                      {rm.status === "Occupied" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openModal(rm.room, "transfer");
                          }}
                          className={`h-7 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${t.outlineBtn}`}
                        >
                          Transfer
                        </button>
                      )}
                      {(rm.status === "Maintenance" ||
                        rm.status === "Out of Service" ||
                        rm.status === "Cleaning") &&
                        onMarkRoomReady && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMarkRoomReady(rm.room);
                            }}
                            className="h-7 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            Ready
                          </button>
                        )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ROOM MODAL (Details / Assign / Transfer / Maintenance) */}
      {activeRoom && (
        <ModalWrapper
          title={`Room ${activeRoom.room} · ${activeRoom.typeName}`}
          onClose={closeModal}
          t={t}
        >
          {modalMode === "details" && (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    getStatusStyles(activeRoom.status, isDark).badge
                  }`}
                >
                  {activeRoom.status}
                </span>
                <span className={`font-medium ${getCleanColor(activeRoom.cleaningStatus)}`}>
                  Cleaning: {activeRoom.cleaningStatus}
                </span>
              </div>

              <div className={`rounded-xl border p-4 space-y-2 ${t.cardInset}`}>
                <p className={t.bodyText}>{activeRoom.description}</p>
                <div className={`grid grid-cols-3 gap-2 pt-3 border-t ${t.border}`}>
                  <div>
                    <p className={t.muted}>Capacity</p>
                    <p className={`font-semibold mt-0.5 inline-flex items-center gap-1 ${t.heading}`}>
                      <Users className="w-3 h-3" />
                      {activeRoom.capacity} guests
                    </p>
                  </div>
                  <div>
                    <p className={t.muted}>Rate</p>
                    <p className={`font-mono-code font-semibold mt-0.5 ${t.heading}`}>
                      ${activeRoom.rate}/night
                    </p>
                  </div>
                  <div>
                    <p className={t.muted}>Wing</p>
                    <p className={`font-semibold mt-0.5 ${t.heading}`}>{activeRoom.floor}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className={`font-semibold mb-2 ${t.heading}`}>Facilities</p>
                <div className="flex flex-wrap gap-1.5">
                  {activeRoom.facilities.map((fac) => (
                    <span
                      key={fac}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium ${t.cardInset} ${t.bodyText}`}
                    >
                      {fac}
                    </span>
                  ))}
                </div>
              </div>

              <div className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t ${t.border}`}>
                <button
                  type="button"
                  onClick={() => setModalMode("maintenance")}
                  className="h-9 px-3.5 rounded-xl border border-orange-300 text-orange-600 dark:text-orange-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-orange-500/10"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  Report Maintenance
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {modalMode === "assign" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!selectedResId) return;
                onAssignRoom?.(activeRoom.room, selectedResId);
                closeModal();
              }}
              className="space-y-4 text-xs"
            >
              <p className={t.muted}>
                Assign a reservation to <strong className={t.heading}>{activeRoom.room}</strong>.
              </p>
              <select
                value={selectedResId}
                onChange={(e) => setSelectedResId(e.target.value)}
                required
                className={`w-full h-10 px-3 rounded-xl border outline-none ${t.input}`}
              >
                <option value="">Select reservation...</option>
                {assignableReservations.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.guest} · {r.id} ({r.status})
                  </option>
                ))}
              </select>
              <div className={`flex justify-end gap-2 pt-3 border-t ${t.border}`}>
                <button type="button" onClick={closeModal} className={`h-9 px-4 rounded-xl border cursor-pointer ${t.outlineBtn}`}>
                  Cancel
                </button>
                <button type="submit" className={`h-9 px-4 rounded-xl cursor-pointer ${t.primaryBtn}`}>
                  Assign Room
                </button>
              </div>
            </form>
          )}

          {modalMode === "transfer" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!transferToRoom) return;
                onTransferRoom?.(activeRoom.room, transferToRoom, transferReason.trim());
                closeModal();
              }}
              className="space-y-4 text-xs"
            >
              <p className={t.muted}>
                Move <strong className={t.heading}>{activeRoom.activeStay?.guest}</strong> from{" "}
                <strong className={t.heading}>{activeRoom.room}</strong> to another available room.
                The old room will be marked as <strong>Cleaning</strong>.
              </p>
              <select
                value={transferToRoom}
                onChange={(e) => setTransferToRoom(e.target.value)}
                required
                className={`w-full h-10 px-3 rounded-xl border outline-none ${t.input}`}
              >
                <option value="">Select target room...</option>
                {availableRooms
                  .filter((r) => r.room !== activeRoom.room)
                  .map((r) => (
                    <option key={r.room} value={r.room}>
                      {r.room} · {r.typeName} (${r.rate}/nt)
                    </option>
                  ))}
              </select>
              <input
                type="text"
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                placeholder="Reason (e.g., Guest requested quieter floor)"
                className={`w-full h-10 px-3 rounded-xl border outline-none ${t.input}`}
              />
              <div className={`flex justify-end gap-2 pt-3 border-t ${t.border}`}>
                <button type="button" onClick={closeModal} className={`h-9 px-4 rounded-xl border cursor-pointer ${t.outlineBtn}`}>
                  Cancel
                </button>
                <button type="submit" className={`h-9 px-4 rounded-xl cursor-pointer ${t.primaryBtn}`}>
                  Confirm Transfer
                </button>
              </div>
            </form>
          )}

          {modalMode === "maintenance" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!maintIssue.trim()) return;
                onReportMaintenance?.(activeRoom.room, maintType, `${maintIssue.trim()} · ${getTodayISO()}`);
                closeModal();
              }}
              className="space-y-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-2">
                {["Maintenance", "Out of Service"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setMaintType(type)}
                    className={`h-10 rounded-xl border font-semibold cursor-pointer ${
                      maintType === type ? t.payMethodActive : t.payMethodIdle
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                required
                value={maintIssue}
                onChange={(e) => setMaintIssue(e.target.value)}
                placeholder="Describe the repair issue (e.g., AC cooling unit leaking)"
                className={`w-full p-3 rounded-xl border outline-none resize-none ${t.input}`}
              />
              <div className={`flex justify-end gap-2 pt-3 border-t ${t.border}`}>
                <button type="button" onClick={() => setModalMode("details")} className={`h-9 px-4 rounded-xl border cursor-pointer ${t.outlineBtn}`}>
                  Back
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold cursor-pointer"
                >
                  Save Issue
                </button>
              </div>
            </form>
          )}
        </ModalWrapper>
      )}
    </section>
  );
}