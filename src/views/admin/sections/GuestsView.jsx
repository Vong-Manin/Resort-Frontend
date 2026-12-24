"use client";

import React from "react";
import { FilterBar } from "../FrontDeskUI";

export default function GuestsView({
  reservations,
  guestFilter,
  setGuestFilter,
  selectedGuestProfile,
  setSelectedGuestId,
  guestSavedMsg,
  setGuestSavedMsg,
  handleUpdateGuestField,
  matchesSearch,
  isDark,
  t,
}) {
  return (
    <section className="space-y-5">
      <FilterBar
        options={["All guests", "In-house", "Upcoming", "Past"]}
        active={guestFilter}
        onChange={setGuestFilter}
        isDark={isDark}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div
          className={`lg:col-span-2 border rounded-2xl p-6 overflow-x-auto transition-colors ${t.card}`}
        >
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className={`border-b text-xs ${t.border} ${t.muted}`}>
                <th className="pb-3 font-medium">Guest</th>
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium">Phone</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${t.divider}`}>
              {reservations
                .filter((r) => {
                  if (guestFilter === "In-house") return r.status === "Checked-In";
                  if (guestFilter === "Upcoming") return r.status === "Confirmed";
                  if (guestFilter === "Past") return r.status === "Checked-Out";
                  return true;
                })
                .filter((r) => matchesSearch(r.guest + r.email + r.phone))
                .map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => {
                      setSelectedGuestId(row.id);
                      setGuestSavedMsg("");
                    }}
                    className={`cursor-pointer ${
                      selectedGuestProfile?.id === row.id ? t.rowSelected : t.rowHover
                    }`}
                  >
                    <td className={`py-4 font-semibold ${t.heading}`}>{row.guest}</td>
                    <td className={`py-4 text-xs ${t.subText}`}>{row.email}</td>
                    <td className={`py-4 font-mono-code text-xs ${t.subText}`}>{row.phone}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {selectedGuestProfile && (
          <div className={`border rounded-2xl p-6 space-y-4 transition-colors ${t.card}`}>
            <div>
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                {selectedGuestProfile.guest}
              </h3>
              <p className={`text-xs mt-1 ${t.muted}`}>{selectedGuestProfile.email}</p>
              <p className={`text-xs font-mono-code mt-0.5 ${t.muted}`}>
                {selectedGuestProfile.phone}
              </p>
            </div>

            <div>
              <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>
                Preferences
              </label>
              <textarea
                rows={2}
                value={selectedGuestProfile.preferences}
                onChange={(e) => handleUpdateGuestField("preferences", e.target.value)}
                placeholder="e.g. room, diet, pillow"
                className={`w-full border rounded-xl p-3 text-sm outline-none ${t.input}`}
              />
            </div>

            <div>
              <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>
                Front desk notes
              </label>
              <textarea
                rows={2}
                value={selectedGuestProfile.notes}
                onChange={(e) => handleUpdateGuestField("notes", e.target.value)}
                className={`w-full border rounded-xl p-3 text-sm outline-none ${t.input}`}
              />
            </div>

            <div className={`pt-2 border-t ${t.border}`}>
              <p className={`text-xs font-medium mb-2 ${t.muted}`}>Stay history</p>
              <div
                className={`border rounded-xl p-3 text-xs flex justify-between ${t.cardInset}`}
              >
                <span className={t.bodyText}>
                  {selectedGuestProfile.room} · {selectedGuestProfile.checkIn}
                </span>
                <span className={`font-mono-code font-semibold ${t.accentText}`}>
                  ${selectedGuestProfile.total}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className={`text-xs font-medium ${t.emeraldText}`}>{guestSavedMsg}</span>
              <button
                type="button"
                onClick={() => setGuestSavedMsg("Saved")}
                className={`text-xs px-5 py-2 rounded-xl ${t.primaryBtn}`}
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}