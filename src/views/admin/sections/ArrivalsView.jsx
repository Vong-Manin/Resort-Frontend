"use client";

import React, { useEffect, useState } from "react";
import { CalendarCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { FilterBar, PortalBadge } from "../FrontDeskUI";
import { addDaysISO, getTodayISO, pad2 } from "../frontDeskData";

export default function ArrivalsView({
  reservations,
  adFilter,
  setAdFilter,
  selectedAdGuest,
  setSelectedAdId,
  activeChecklist,
  toggleChecklistItem,
  selectedAdBalance,
  requestCheckIn,
  handleCheckOut,
  goToBilling,
  matchesSearch,
  isDark,
  t,
}) {
  const todayISO = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const isToday = selectedDate === todayISO;
  const isPastDate = selectedDate < todayISO;
  const isFutureDate = selectedDate > todayISO;
  const isInHouse = adFilter === "In-house";

  const dateArrivals = reservations.filter((r) => {
    if (r.checkIn !== selectedDate) return false;
    if (isPastDate) return r.status !== "Cancelled";
    return r.status === "Confirmed";
  });

  const inHouseGuests = reservations.filter((r) => r.status === "Checked-In");

  const dateDepartures = reservations.filter((r) => {
    if (r.checkOut !== selectedDate) return false;
    if (isFutureDate) {
      return (
        r.status === "Checked-In" ||
        r.status === "Checked-Out" ||
        r.status === "Confirmed"
      );
    }
    return r.status === "Checked-In" || r.status === "Checked-Out";
  });

  const tabRows =
    adFilter === "Arrivals"
      ? dateArrivals
      : isInHouse
      ? inHouseGuests
      : dateDepartures;

  const visibleRows = tabRows.filter((r) =>
    matchesSearch(r.id + r.guest + r.room)
  );

  const activeGuest =
    visibleRows.find((r) => r.id === selectedAdGuest?.id) ||
    visibleRows[0] ||
    null;

  // Keep AdminDesk's selectedAdId synced so activeChecklist & balance match activeGuest
  useEffect(() => {
    if (activeGuest && activeGuest.id !== selectedAdGuest?.id) {
      setSelectedAdId(activeGuest.id);
    }
  }, [activeGuest?.id, selectedAdGuest?.id, setSelectedAdId]);

  const isSynced = Boolean(activeGuest && activeGuest.id === selectedAdGuest?.id);

  const emptyMessage =
    adFilter === "Arrivals"
      ? `No arrivals scheduled for ${selectedDate}.`
      : adFilter === "Departures"
      ? `No departures scheduled for ${selectedDate}.`
      : "No guests are currently checked in.";

  const dateBannerClass = isPastDate
    ? isDark
      ? "bg-amber-500/10 border-amber-400/30 text-amber-100"
      : "bg-amber-50 border-amber-200 text-amber-900"
    : isFutureDate
    ? isDark
      ? "bg-[#C89B4B]/10 border-[#C89B4B]/30 text-[#F3DFB4]"
      : "bg-[#C89B4B]/10 border-[#C89B4B]/40 text-[#6F4E12]"
    : isDark
    ? "bg-sky-500/10 border-sky-400/25 text-sky-100"
    : "bg-sky-50 border-sky-200 text-sky-900";

  const datePrefix = isToday ? "Today" : isPastDate ? "Past date" : "Upcoming";

  const hideBalance =
    activeGuest &&
    (activeGuest.payment === "Paid" ||
      activeGuest.status === "Cancelled" ||
      activeGuest.status === "No-Show");

  return (
    <section className="space-y-5">
      <FilterBar
        options={["Arrivals", "In-house", "Departures"]}
        active={adFilter}
        onChange={setAdFilter}
        isDark={isDark}
      />

      {/* Date Picker & Schedule Summary Bar (hidden on In-house) */}
      {!isInHouse && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3 text-xs sm:text-sm ${dateBannerClass}`}
        >
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>
              {datePrefix} (<strong className="font-mono-code">{selectedDate}</strong>):{" "}
              <strong>{dateArrivals.length}</strong> arrival
              {dateArrivals.length === 1 ? "" : "s"} ·{" "}
              <strong>{dateDepartures.length}</strong> departure
              {dateDepartures.length === 1 ? "" : "s"} ·{" "}
              <strong>{inHouseGuests.length}</strong> in-house now
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous day"
              onClick={() => setSelectedDate(addDaysISO(selectedDate, -1))}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${t.outlineBtn}`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <input
              type="date"
              aria-label="Select date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              className={`h-8 border rounded-lg px-2.5 text-xs font-mono-code outline-none ${t.input}`}
            />

            <button
              type="button"
              aria-label="Next day"
              onClick={() => setSelectedDate(addDaysISO(selectedDate, 1))}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${t.outlineBtn}`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isToday && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayISO)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors ${t.primaryBtn}`}
              >
                Today
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div
          className={`lg:col-span-2 border rounded-2xl p-6 overflow-x-auto transition-colors ${t.card}`}
        >
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className={`border-b text-xs ${t.border} ${t.muted}`}>
                <th className="pb-3 font-medium">Booking</th>
                <th className="pb-3 font-medium">Guest</th>
                <th className="pb-3 font-medium">Room</th>
                <th className="pb-3 font-medium">Payment</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right" />
              </tr>
            </thead>
            <tbody className={`divide-y ${t.divider}`}>
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`py-10 text-center text-sm ${t.muted}`}>
                    {tabRows.length > 0
                      ? "No guests match your search."
                      : emptyMessage}
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedAdId(row.id)}
                    className={`cursor-pointer transition-colors ${
                      activeGuest?.id === row.id ? t.rowSelected : t.rowHover
                    }`}
                  >
                    <td className={`py-4 font-mono-code text-xs ${t.accentText}`}>
                      {row.id}
                    </td>
                    <td className="py-4">
                      <p className={`font-semibold ${t.heading}`}>{row.guest}</p>
                      {!isInHouse && (
                        <p className={`text-[11px] font-mono-code mt-0.5 ${t.muted}`}>
                          {row.checkIn} → {row.checkOut}
                        </p>
                      )}
                    </td>
                    <td className={`py-4 font-mono-code text-xs ${t.subText}`}>
                      {row.room}
                    </td>
                    <td className="py-4">
                      <PortalBadge status={row.payment} isDark={isDark} />
                    </td>
                    <td className="py-4">
                      <PortalBadge status={row.status} isDark={isDark} />
                    </td>
                    <td className="py-4 text-right whitespace-nowrap">
                      {adFilter === "Departures" && row.status === "Confirmed" ? (
                        <span className={`text-xs ${t.muted}`}>Scheduled</span>
                      ) : row.status === "Confirmed" ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            requestCheckIn(row);
                          }}
                          className={`text-xs px-3.5 py-1.5 rounded-full ${t.primaryBtn}`}
                        >
                          Check in
                        </button>
                      ) : row.status === "Checked-In" ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCheckOut(row.id);
                          }}
                          className={`border text-xs font-medium px-3.5 py-1.5 rounded-full ${t.outlineBtn}`}
                        >
                          Check out
                        </button>
                      ) : (
                        <span className={`text-xs ${t.muted}`}>View</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {activeGuest ? (
          <div className={`border rounded-2xl p-6 space-y-5 transition-colors ${t.card}`}>
            <div>
              <p className={`text-xs font-bold uppercase tracking-[0.2em] mb-1 ${t.eyebrow}`}>
                Selected guest
              </p>
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>
                {activeGuest.guest}
              </h3>
              <p className={`text-xs font-mono-code mt-1 ${t.accentText}`}>
                {activeGuest.id} · {activeGuest.room}
              </p>
              <p className={`text-xs mt-1 ${t.muted}`}>
                {!isInHouse &&
                  `${activeGuest.checkIn} → ${activeGuest.checkOut} · `}
                {pad2(activeGuest.guestsCount || 1)} guests
              </p>
            </div>

            <div className={`space-y-3 pt-3 border-t text-sm ${t.border}`}>
              {[
                ["idVerified", "ID or passport verified"],
                ["contactConfirmed", "Contact details confirmed"],
                ["paymentSettled", "Payment settled"],
                ["keyIssued", "Room key issued"],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className={`flex items-center gap-3 cursor-pointer ${t.checkLabel}`}
                >
                  <input
                    type="checkbox"
                    disabled={!isSynced}
                    checked={isSynced ? Boolean(activeChecklist[key]) : false}
                    onChange={(e) => toggleChecklistItem(key, e.target.checked)}
                    className="accent-[#C89B4B] w-4 h-4 rounded"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className={`pt-4 border-t flex items-center justify-between ${t.border}`}>
              <span className={`text-xs font-medium ${t.muted}`}>Balance due</span>
              <span className={`font-mono-code text-lg font-semibold ${t.accentText}`}>
                ${hideBalance ? 0 : isSynced ? selectedAdBalance : 0}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {activeGuest.status === "Confirmed" &&
                (adFilter !== "Departures" || !isFutureDate) && (
                  <button
                    type="button"
                    onClick={() => requestCheckIn(activeGuest)}
                    className={`w-full text-sm py-2.5 rounded-xl ${t.primaryBtn}`}
                  >
                    Check in guest
                  </button>
                )}
              <button
                type="button"
                onClick={() => goToBilling(activeGuest)}
                className={`w-full border text-sm font-medium py-2.5 rounded-xl transition-colors ${t.outlineBtn}`}
              >
                {activeGuest.payment === "Paid" ? "View folio" : "Collect payment"}
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`border rounded-2xl p-6 text-center text-sm transition-colors ${t.card} ${t.muted}`}
          >
            {emptyMessage}
          </div>
        )}
      </div>
    </section>
  );
}