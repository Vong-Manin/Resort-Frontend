"use client";

/**
 * @file components/AdminHeader.jsx
 * @description Top operational bar for the Front Desk Portal.
 *
 * Purpose:
 * - Displays the active section title and formatted date.
 * - Provides global search across guests, rooms, and bookings.
 * - Hosts the Shift Handover Notes popover, Dark/Light theme toggle,
 *   and quick "New booking" walk-in trigger.
 */

import React from "react";
import { Moon, Plus, Save, Search, StickyNote, Sun, Trash2, X } from "lucide-react";
import { Tooltip } from "../../../components/common/UIPrimitives";

export default function AdminHeader({
  activeNav,
  todayFormatted,
  searchQuery,
  setSearchQuery,
  notes,
  newNote,
  setNewNote,
  showNotesPopover,
  setShowNotesPopover,
  onAddNote,
  onDeleteNote,
  onCloseProfileMenu,
  isDark,
  onToggleTheme,
  onOpenNewBooking,
  t,
}) {
  const navBadgeClass = (count) =>
    `absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-mono-code font-bold flex items-center justify-center leading-none shadow-sm border ${
      count > 0
        ? "bg-[#C89B4B] text-[#091217] border-[#B88940]/30"
        : isDark
        ? "bg-slate-700 text-slate-300 border-white/10"
        : "bg-slate-200 text-slate-600 border-slate-300/60"
    }`;

  return (
    <header className="relative z-20 flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 print:hidden">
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

      <div className="flex flex-wrap items-center gap-3">
        {/* Global Search Input */}
        <div className="relative">
          <Search
            className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${t.muted}`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guest, room or booking"
            className={`w-56 sm:w-64 lg:w-72 h-11 border rounded-xl pl-10 pr-4 text-sm outline-none transition-colors ${t.searchInput}`}
          />
        </div>

        {/* Shift Handover Notes Popover */}
        <div className="relative">
          <Tooltip
            label={`Shift notes (${notes.length})`}
            position="bottom"
            align="right"
          >
            <button
              type="button"
              onClick={() => {
                onCloseProfileMenu?.();
                setShowNotesPopover((v) => !v);
              }}
              aria-label={`Shift notes: ${notes.length}`}
              aria-expanded={showNotesPopover}
              className={`relative w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                showNotesPopover
                  ? "border-[#C89B4B] ring-1 ring-[#C89B4B]/40 " + t.iconBtn
                  : t.iconBtn
              }`}
            >
              <StickyNote className="w-4 h-4" />
              <span className={navBadgeClass(notes.length)}>{notes.length}</span>
            </button>
          </Tooltip>

          {showNotesPopover && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowNotesPopover(false)}
              />
              <div
                role="dialog"
                aria-label="Shift handover notes"
                className={`absolute right-0 top-14 w-80 sm:w-96 max-w-[calc(100vw-2rem)] border rounded-2xl p-4 z-40 shadow-2xl ${t.popover}`}
              >
                <div
                  className={`flex items-center justify-between gap-2 pb-3 mb-3 border-b ${t.border}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <StickyNote className={`w-4 h-4 shrink-0 ${t.accentText}`} />
                    <h3 className={`font-luxury font-semibold text-xl truncate ${t.heading}`}>
                      Shift notes
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono-code font-semibold border ${
                        isDark
                          ? "bg-white/5 border-white/15 text-slate-300"
                          : "bg-[#F3EFE6] border-[#DCD5C9] text-slate-600"
                      }`}
                    >
                      {notes.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNotesPopover(false)}
                    aria-label="Close shift notes"
                    className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${t.outlineBtn}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <form onSubmit={onAddNote} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    autoFocus
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a note for next shift..."
                    className={`flex-1 min-w-0 h-10 border rounded-xl px-3 text-sm outline-none ${t.input}`}
                  />
                  <button
                    type="submit"
                    disabled={!newNote.trim()}
                    className={`h-10 px-3.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${t.primaryBtn}`}
                  >
                    <Save className="w-3.5 h-3.5" />
                    Add
                  </button>
                </form>

                {notes.length === 0 ? (
                  <p className={`text-xs py-6 text-center ${t.muted}`}>
                    No shift notes yet. Add one above for the next shift.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                    {notes.map((note) => (
                      <div
                        key={note.id}
                        className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 ${t.cardInset}`}
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-xs sm:text-sm leading-relaxed break-words ${t.bodyText}`}
                          >
                            {note.text}
                          </p>
                          <p className={`text-[11px] mt-1 ${t.muted}`}>
                            {note.author} · {note.time}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(note.id)}
                          aria-label="Delete note"
                          className={`p-1.5 rounded-lg shrink-0 transition-colors cursor-pointer ${t.muted} hover:text-rose-500 hover:bg-rose-500/10`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Theme Switcher */}
        <Tooltip
          label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          position="bottom"
          align="right"
        >
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${t.iconBtn}`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </Tooltip>

        {/* Quick Walk-In Booking Trigger */}
        <Tooltip label="Create walk-in booking" position="bottom" align="right">
          <button
            type="button"
            onClick={() => {
              setShowNotesPopover(false);
              onOpenNewBooking();
            }}
            className={`inline-flex items-center gap-1.5 h-11 text-sm px-5 rounded-xl whitespace-nowrap cursor-pointer ${t.primaryBtn}`}
          >
            <Plus className="w-4 h-4" />
            New booking
          </button>
        </Tooltip>
      </div>
    </header>
  );
}
