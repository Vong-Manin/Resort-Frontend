"use client";

"use client";

import React, { useState } from "react";
import { AlertCircle, Save, StickyNote, Trash2 } from "lucide-react";
import { KpiCard, StatusPill, PortalBadge } from "../FrontDeskUI";
import { pad2 } from "../frontDeskData";
import { Tooltip } from "../../../components/common/UIPrimitives";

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

export default function DashboardView({
  arrivalsToday,
  departuresToday,
  inHouseGuestsCount,
  openRequests,
  roomCounts,
  housekeeping = [],
  matchesSearch,
  goToBilling,
  requestCheckIn,
  handleCheckOut,
  setActiveNav,
  isDark,
  t,
}) {
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [newNote, setNewNote] = useState("");

  const unpaidArrivals = arrivalsToday.filter((r) => r.payment !== "Paid");
  const totalBalanceDue = unpaidArrivals.reduce(
    (sum, r) => sum + Math.max(0, Number(r.total || 0) - Number(r.paid || 0)),
    0
  );

  const getRoomStatus = (roomCode) => {
    const found = housekeeping.find((h) => h.room === roomCode);
    if (!found) return null;
    if (found.status === "Ready") {
      return {
        label: "Ready",
        className: isDark
          ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
          : "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    }
    if (found.status === "In cleaning") {
      return {
        label: "Cleaning",
        className: isDark
          ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
          : "bg-sky-50 text-sky-700 border-sky-200",
      };
    }
    if (found.status === "Out of order") {
      return {
        label: "Out of order",
        className: isDark
          ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
          : "bg-rose-50 text-rose-700 border-rose-200",
      };
    }
    return {
      label: "Dirty",
      className: isDark
        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
        : "bg-amber-50 text-amber-800 border-amber-200",
    };
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setNotes((prev) => [
      { id: Date.now(), time: now, author: "Front Desk", text: newNote.trim() },
      ...prev,
    ]);
    setNewNote("");
  };

  const handleDeleteNote = (id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  };

  return (
    <>
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <KpiCard label="Arrivals today" value={pad2(arrivalsToday.length)} t={t} />
        <KpiCard label="Departures today" value={pad2(departuresToday.length)} t={t} />
        <KpiCard label="In-house guests" value={pad2(inHouseGuestsCount)} t={t} />
        <KpiCard label="Open requests" value={pad2(openRequests.length)} t={t} />
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatusPill label="Available" value={pad2(roomCounts.available)} t={t} />
        <StatusPill label="Occupied" value={pad2(roomCounts.occupied)} t={t} />
        <StatusPill label="Dirty" value={pad2(roomCounts.dirty)} t={t} />
        <StatusPill label="Out of order" value={pad2(roomCounts.outOfOrder)} t={t} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className={`border rounded-2xl p-6 transition-colors ${t.card}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                Arrivals today
              </h3>

              {unpaidArrivals.length > 0 && (
                <div
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold border ${
                    isDark
                      ? "bg-amber-500/15 border-amber-400/35 text-amber-200"
                      : "bg-amber-50 border-amber-300 text-amber-800"
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {unpaidArrivals.length} unpaid · Balance due:{" "}
                    <span className="font-mono-code">${totalBalanceDue}</span>
                  </span>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className={`border-b text-sm ${t.border} ${t.muted}`}>
                    <th className="pb-3 font-semibold">Guest</th>
                    <th className="pb-3 font-semibold">Room</th>
                    <th className="pb-3 font-semibold">Payment</th>
                    <th className="pb-3 font-semibold text-right" />
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.divider}`}>
                  {arrivalsToday
                    .filter((r) => matchesSearch(r.guest + r.room))
                    .map((row) => {
                      const roomStatus = getRoomStatus(row.room);
                      return (
                        <tr key={row.id} className={t.rowHover}>
                          <td className={`py-4 font-semibold ${t.heading}`}>{row.guest}</td>
                          <td className="py-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`font-mono-code text-sm ${t.subText}`}>
                                {row.room}
                              </span>
                              {roomStatus && (
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${roomStatus.className}`}
                                >
                                  {roomStatus.label}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4">
                            {row.payment === "Pending" ? (
                              <Tooltip label="Click to collect payment" position="top">
                                <button
                                  type="button"
                                  onClick={() => goToBilling(row)}
                                  className="cursor-pointer hover:opacity-85 transition-opacity"
                                >
                                  <PortalBadge status={row.payment} isDark={isDark} />
                                </button>
                              </Tooltip>
                            ) : (
                              <PortalBadge status={row.payment} isDark={isDark} />
                            )}
                          </td>
                          <td className="py-4 text-right">
                            {row.payment === "Pending" ? (
                              <Tooltip
                                label="Open check-in & payment prompt"
                                position="top"
                                align="right"
                              >
                                <button
                                  type="button"
                                  onClick={() => requestCheckIn(row)}
                                  className={`text-sm px-4 py-1.5 rounded-full ${t.primaryBtn}`}
                                >
                                  Pay &amp; Check in
                                </button>
                              </Tooltip>
                            ) : (
                              <button
                                type="button"
                                onClick={() => requestCheckIn(row)}
                                className={`text-sm px-4 py-1.5 rounded-full ${t.primaryBtn}`}
                              >
                                Check in
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`border rounded-2xl p-6 transition-colors ${t.card}`}>
            <h3 className={`font-luxury font-semibold text-2xl mb-5 ${t.heading}`}>
              Departures today
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className={`border-b text-sm ${t.border} ${t.muted}`}>
                    <th className="pb-3 font-semibold">Guest</th>
                    <th className="pb-3 font-semibold">Room</th>
                    <th className="pb-3 font-semibold">Payment</th>
                    <th className="pb-3 font-semibold text-right" />
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.divider}`}>
                  {departuresToday
                    .filter((r) => matchesSearch(r.guest + r.room))
                    .map((row) => (
                      <tr key={row.id} className={t.rowHover}>
                        <td className={`py-4 font-semibold ${t.heading}`}>{row.guest}</td>
                        <td className={`py-4 font-mono-code text-sm ${t.subText}`}>{row.room}</td>
                        <td className="py-4">
                          <PortalBadge status={row.payment} isDark={isDark} />
                        </td>
                        <td className="py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleCheckOut(row.id)}
                            className={`border font-medium text-sm px-4 py-1.5 rounded-full transition-colors ${t.outlineBtn}`}
                          >
                            Check out
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className={`border rounded-2xl p-6 transition-colors ${t.card}`}>
            <div className="flex items-center justify-between mb-5">
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                Live requests
              </h3>
              <Tooltip label="Go to Guest Services" position="top" align="right">
                <button
                  type="button"
                  onClick={() => setActiveNav("Guest Services")}
                  className={`text-sm font-semibold hover:underline ${t.accentText}`}
                >
                  View all
                </button>
              </Tooltip>
            </div>
            <div className={`divide-y ${t.dividerStrong}`}>
              {openRequests.slice(0, 3).map((req) => (
                <div key={req.id} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-sm font-mono-code font-semibold ${t.accentText}`}>
                      {req.room}
                    </span>
                    <PortalBadge status={req.priority} isDark={isDark} />
                  </div>
                  <p className={`text-sm leading-relaxed ${t.subText}`}>{req.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={`border rounded-2xl p-6 transition-colors ${t.card}`}>
            <div className="flex items-center gap-2 mb-4">
              <StickyNote className={`w-5 h-5 shrink-0 ${t.accentText}`} />
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                Shift handover notes
              </h3>
            </div>

            <form onSubmit={handleAddNote} className="flex gap-2 mb-4">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Leave a note for next shift..."
                className={`flex-1 min-w-0 h-10 border rounded-xl px-3.5 text-sm outline-none ${t.input}`}
              />
              <button
                type="submit"
                disabled={!newNote.trim()}
                className={`h-10 px-4 rounded-xl inline-flex items-center gap-1.5 text-sm font-semibold shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${t.primaryBtn}`}
              >
                <Save className="w-4 h-4" />
                Save
              </button>
            </form>

            <div className={`divide-y ${t.divider}`}>
              {notes.slice(0, 4).map((note) => (
                <div
                  key={note.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className={`text-sm leading-relaxed break-words ${t.bodyText}`}>
                      {note.text}
                    </p>
                    <p className={`text-xs mt-1 ${t.muted}`}>
                      {note.author} · {note.time}
                    </p>
                  </div>
                  <Tooltip label="Delete note" position="top" align="right">
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(note.id)}
                      aria-label="Delete note"
                      className={`p-1.5 rounded-lg shrink-0 transition-colors ${t.muted} hover:text-rose-500 hover:bg-rose-500/10`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </Tooltip>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}