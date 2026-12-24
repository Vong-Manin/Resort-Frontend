"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Award,
  ChevronDown,
  ChevronUp,
  FileText,
  History,
  Plus,
  UserCheck,
} from "lucide-react";
import { FilterBar, KpiCard, PortalBadge } from "../FrontDeskUI";
import {
  getFolioTotals,
  getGuestHistory,
  getGuestKey,
  getGuestTier,
  pad2,
} from "../frontDeskData";

export default function GuestHistoryView({
  reservations,
  folios,
  matchesSearch,
  initialExpandedKey,
  onViewFolio,
  onNewBooking,
  isDark,
  t,
}) {
  const [filter, setFilter] = useState("All History");
  const [expandedKey, setExpandedKey] = useState(initialExpandedKey || null);

  useEffect(() => {
    if (initialExpandedKey) {
      setExpandedKey(initialExpandedKey);
    }
  }, [initialExpandedKey]);

  // Only Checked-Out and Cancelled bookings appear in Guest History
  const pastReservations = useMemo(
    () =>
      reservations.filter(
        (r) => r.status === "Checked-Out" || r.status === "Cancelled"
      ),
    [reservations]
  );

  // Build one summary record per unique guest who has past history
  const guestSummaries = useMemo(() => {
    const map = new Map();
    pastReservations.forEach((r) => {
      const key = getGuestKey(r);
      if (!key) return;
      if (!map.has(key)) {
        map.set(key, r);
      }
    });

    return Array.from(map.entries())
      .map(([key, sample]) => {
        const history = getGuestHistory(pastReservations, sample);
        // Use all reservations for tier so a guest's 3rd booking immediately qualifies for VIP 5%
        const tier = getGuestTier(reservations, sample);
        return {
          key,
          guest: sample,
          history,
          tier,
        };
      })
      .sort((a, b) => {
        if (a.tier.label === "VIP" && b.tier.label !== "VIP") return -1;
        if (b.tier.label === "VIP" && a.tier.label !== "VIP") return 1;
        if (b.tier.timesStayed !== a.tier.timesStayed) {
          return b.tier.timesStayed - a.tier.timesStayed;
        }
        return b.tier.totalSpent - a.tier.totalSpent;
      });
  }, [pastReservations, reservations]);

  // KPI metrics
  const oldAndVipGuests = guestSummaries.filter((g) => g.tier.isOldGuest);
  const vipGuests = guestSummaries.filter((g) => g.tier.label === "VIP");
  const almostVipGuests = guestSummaries.filter(
    (g) =>
      g.tier.label !== "VIP" &&
      (g.tier.timesStayed === 2 || g.tier.totalSpent >= 1400)
  );
  const totalCompletedStays = pastReservations.filter(
    (r) => r.status === "Checked-Out"
    ).length;

  // Filter pills + search bar
  const visibleGuests = guestSummaries.filter((entry) => {
    const matchFilter =
      filter === "All History" ||
      (filter === "VIP · 5% Discount" && entry.tier.label === "VIP") ||
      (filter === "Old Guest (1-2 Stays)" && entry.tier.label === "Old Guest") ||
      (filter === "Cancelled" &&
        entry.history.some((h) => h.status === "Cancelled"));

    const matchQuery = matchesSearch(
      `${entry.guest.guest} ${entry.guest.email} ${entry.guest.phone} ${entry.history
        .map((h) => `${h.id} ${h.room}`)
        .join(" ")}`
    );

    return matchFilter && matchQuery;
  });

  return (
    <section className="space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Old & VIP guests" value={pad2(oldAndVipGuests.length)} t={t} />
        <KpiCard label="VIP (5% discount)" value={pad2(vipGuests.length)} t={t} />
        <KpiCard label="Almost VIP" value={pad2(almostVipGuests.length)} t={t} />
        <KpiCard label="Total completed stays" value={pad2(totalCompletedStays)} t={t} />
     
      </div>

      {/* Filter Pills + VIP Rule Reminder */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterBar
          options={[
            "All History",
            "VIP · 5% Discount",
            "Old Guest (1-2 Stays)",
            "Cancelled",
          ]}
          active={filter}
          onChange={setFilter}
          isDark={isDark}
        />

        <div
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-medium ${t.cardInset} ${t.subText}`}
        >
          <Award className={`w-4 h-4 shrink-0 ${t.accentText}`} />
          <span>
            <strong className={t.heading}>VIP Rule:</strong> 3rd stay or{" "}
            <span className="font-mono-code font-semibold">$2,000+</span> spent →{" "}
            <strong className={t.accentText}>5% Discount</strong>
          </span>
        </div>
      </div>

      {/* Full-Width Guest History Table */}
      <div className={`border rounded-2xl p-5 transition-colors ${t.card}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className={`border-b text-sm ${t.border} ${t.muted}`}>
                <th className="pb-3 pr-3 font-semibold">Guest &amp; Mark</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Stays</th>
                <th className="pb-3 pr-3 font-semibold whitespace-nowrap">Total Spent</th>
                <th className="pb-3 pr-3 font-semibold">VIP 5% Discount Status</th>
                <th className="pb-3 font-semibold text-right whitespace-nowrap">Bookings</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${t.divider}`}>
              {visibleGuests.length === 0 ? (
                <tr>
                  <td colSpan={5} className={`py-10 text-center text-sm ${t.muted}`}>
                    No checked-out or cancelled guest history found for this filter.
                  </td>
                </tr>
              ) : (
                visibleGuests.map(({ key, guest, history, tier }) => {
                  const isExpanded = expandedKey === key;
                  const progressPct = Math.max(tier.staysProgress, tier.spendProgress);
                  const remainingStays = Math.max(0, 3 - tier.timesStayed);
                  const remainingSpend = Math.max(0, 2000 - tier.totalSpent);
                  const onlyCancelled = history.every((h) => h.status === "Cancelled");

                  return (
                    <React.Fragment key={key}>
                      <tr
                        onClick={() => setExpandedKey(isExpanded ? null : key)}
                        className={`cursor-pointer transition-colors ${t.rowHover}`}
                      >
                        <td className="py-4 pr-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`font-semibold text-sm ${t.heading}`}>
                              {guest.guest}
                            </span>

                            {tier.label === "VIP" && (
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                  isDark
                                    ? "bg-[#C89B4B]/20 text-[#E5C17B] border-[#C89B4B]/45"
                                    : "bg-[#C89B4B]/15 text-[#9A6F26] border-[#C89B4B]/45"
                                }`}
                              >
                                <Award className="w-3.5 h-3.5" />
                                VIP · 5% Off
                              </span>
                            )}

                            {tier.label === "Old Guest" && (
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                  isDark
                                    ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
                                    : "bg-sky-50 text-sky-700 border-sky-200"
                                }`}
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                Old Guest
                              </span>
                            )}

                            {onlyCancelled && (
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                  isDark
                                    ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
                                    : "bg-rose-50 text-rose-700 border-rose-200"
                                }`}
                              >
                                Cancelled
                              </span>
                            )}
                          </div>
                          <p className={`text-xs mt-1 break-words ${t.muted}`}>
                            {guest.email}
                            {guest.phone ? (
                              <>
                                {" · "}
                                <span className="font-mono-code whitespace-nowrap">
                                  {guest.phone}
                                </span>
                              </>
                            ) : null}
                          </p>
                        </td>

                        <td className="py-4 pr-3 whitespace-nowrap">
                          <span className={`font-mono-code text-sm font-semibold ${t.heading}`}>
                            {tier.timesStayed} {tier.timesStayed === 1 ? "time" : "times"}
                          </span>
                          <p className={`text-xs mt-0.5 ${t.muted}`}>
                            {tier.completedCount} checked-out
                          </p>
                        </td>

                        <td className="py-4 pr-3 whitespace-nowrap">
                          <span className={`font-mono-code text-sm font-semibold ${t.accentText}`}>
                            ${tier.totalSpent.toLocaleString()}
                          </span>
                        </td>

                        <td className="py-4 pr-3">
                          {tier.label === "VIP" ? (
                            <div>
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${t.emeraldText}`}
                              >
                                ✓ 5% Discount Unlocked
                              </span>
                              <p className={`text-xs mt-0.5 ${t.muted}`}>{tier.vipReason}</p>
                            </div>
                          ) : onlyCancelled ? (
                            <span className={`text-xs ${t.muted}`}>
                              Cancelled stays
                            </span>
                          ) : (
                            <div className="space-y-1.5 max-w-[200px]">
                              <div className={`text-xs ${t.subText}`}>
                                {remainingStays} more stay{remainingStays === 1 ? "" : "s"} or $
                                {remainingSpend.toLocaleString()} left
                              </div>
                              <div
                                className={`h-1.5 w-full rounded-full overflow-hidden ${
                                  isDark ? "bg-white/10" : "bg-[#E7E1D5]"
                                }`}
                              >
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#C89B4B] to-[#E5C17B]"
                                  style={{ width: `${progressPct}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedKey(isExpanded ? null : key);
                            }}
                            className={`inline-flex items-center gap-1.5 border text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${t.outlineBtn}`}
                          >
                            {isExpanded ? (
                              <>
                                Hide
                                <ChevronUp className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                Stays ({history.length})
                                <ChevronDown className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td colSpan={5} className="pb-5 pt-1">
                            <div className={`border rounded-2xl p-5 space-y-4 ${t.cardInset}`}>
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <History className={`w-4 h-4 ${t.accentText}`} />
                                  <h4 className={`font-luxury font-semibold text-xl ${t.heading}`}>
                                    Booking Breakdown — {guest.guest}
                                  </h4>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  {tier.label === "VIP" && (
                                    <span
                                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                                        isDark
                                          ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                                          : "bg-emerald-50 border-emerald-300 text-emerald-800"
                                      }`}
                                    >
                                      ✓ Qualified: 5% VIP Discount Active
                                    </span>
                                  )}
                                  {onNewBooking && (
                                    <button
                                      type="button"
                                      onClick={() => onNewBooking(guest)}
                                      className={`inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-xl ${t.primaryBtn}`}
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                      New booking
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-sm">
                                  <thead>
                                    <tr className={`border-b text-xs ${t.border} ${t.muted}`}>
                                      <th className="pb-2.5 pr-3 font-semibold">#</th>
                                      <th className="pb-2.5 pr-3 font-semibold">Booking ID</th>
                                      <th className="pb-2.5 pr-3 font-semibold">Dates</th>
                                      <th className="pb-2.5 pr-3 font-semibold">
                                        Booked Room &amp; Services
                                      </th>
                                      <th className="pb-2.5 pr-3 font-semibold">Spent</th>
                                      <th className="pb-2.5 pr-3 font-semibold">Status</th>
                                      <th className="pb-2.5 font-semibold text-right">Folio</th>
                                    </tr>
                                  </thead>
                                  <tbody className={`divide-y ${t.divider}`}>
                                    {history.map((visit, idx) => {
                                      const stayNumber = history.length - idx;
                                      const isCancelled = visit.status === "Cancelled";
                                      const folio = getFolioTotals(visit, folios);
                                      const extraServices = folio.items.slice(1);

                                      return (
                                        <tr
                                          key={visit.id}
                                          className={isCancelled ? "opacity-60" : ""}
                                        >
                                          <td className={`py-3 pr-3 font-mono-code text-xs font-semibold ${t.muted}`}>
                                            #{stayNumber}
                                          </td>
                                          <td className={`py-3 pr-3 font-mono-code text-xs whitespace-nowrap ${t.accentText}`}>
                                            {visit.id}
                                          </td>
                                          <td className={`py-3 pr-3 text-xs whitespace-nowrap ${t.subText}`}>
                                            <div>
                                              {visit.checkIn} → {visit.checkOut}
                                            </div>
                                            {visit.nights && (
                                              <div className={`text-[11px] ${t.muted}`}>
                                                {visit.nights} nights · {visit.guestsCount || 2} guests
                                              </div>
                                            )}
                                          </td>
                                          <td className="py-3 pr-3">
                                            <div className={`font-semibold text-sm ${t.heading}`}>
                                              <span className="font-mono-code text-xs mr-1.5">
                                                {visit.room}
                                              </span>
                                              {visit.roomName || "Resort Room"}
                                            </div>
                                            {extraServices.length > 0 && (
                                              <p className={`text-xs mt-0.5 ${t.subText}`}>
                                                Extras:{" "}
                                                {extraServices
                                                  .map((e) => `${e.desc} ($${e.amount})`)
                                                  .join(", ")}
                                              </p>
                                            )}
                                            {visit.notes && (
                                              <p className={`text-xs mt-0.5 ${t.muted}`}>
                                                Note: {visit.notes}
                                              </p>
                                            )}
                                          </td>
                                          <td className="py-3 pr-3 whitespace-nowrap">
                                            <span
                                              className={`font-mono-code text-sm font-semibold ${
                                                isCancelled ? `line-through ${t.muted}` : t.heading
                                              }`}
                                            >
                                              ${visit.total}
                                            </span>
                                            <div className={`text-[11px] ${t.muted}`}>
                                              {isCancelled ? "Not counted" : visit.payment}
                                            </div>
                                          </td>
                                          <td className="py-3 pr-3 whitespace-nowrap">
                                            <PortalBadge status={visit.status} isDark={isDark} />
                                          </td>
                                          <td className="py-3 text-right whitespace-nowrap">
                                            {!isCancelled && onViewFolio && (
                                              <button
                                                type="button"
                                                onClick={() => onViewFolio(visit)}
                                                className={`inline-flex items-center gap-1 border text-xs font-medium px-3 py-1 rounded-lg transition-colors ${t.outlineBtn}`}
                                              >
                                                <FileText className="w-3.5 h-3.5" />
                                                Folio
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
      </div>
    </section>
  );
}