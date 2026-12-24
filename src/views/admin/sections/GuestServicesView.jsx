"use client";

import React from "react";
import { Plus } from "lucide-react";
import { FilterBar, PortalBadge } from "../FrontDeskUI";

export default function GuestServicesView({
  requests,
  activities,
  reqFilter,
  setReqFilter,
  setShowLogRequest,
  handleUpdateRequestStatus,
  matchesSearch,
  isDark,
  t,
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterBar
          options={["All", "New", "Assigned", "Done"]}
          active={reqFilter}
          onChange={setReqFilter}
          isDark={isDark}
        />
        <button
          type="button"
          onClick={() => setShowLogRequest(true)}
          className={`inline-flex items-center gap-1.5 border text-xs font-semibold px-4 py-2 rounded-xl transition-colors ${t.accentOutlineBtn}`}
        >
          <Plus className="w-3.5 h-3.5" />
          Log request
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {requests
          .filter((r) => reqFilter === "All" || r.status === reqFilter)
          .filter((r) => matchesSearch(r.room + r.guest + r.text))
          .map((req) => (
            <div
              key={req.id}
              className={`border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${t.card}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-mono-code text-sm font-semibold ${t.accentText}`}>
                    {req.room}
                  </span>
                  <div className="flex items-center gap-2">
                    <PortalBadge status={req.priority} isDark={isDark} />
                    <PortalBadge status={req.status} isDark={isDark} />
                  </div>
                </div>
                <p className={`text-sm ${t.bodyText}`}>{req.text}</p>
                <p className={`text-xs mt-2 ${t.muted}`}>
                  {req.guest} · {req.time}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {req.status === "New" && (
                  <button
                    type="button"
                    onClick={() => handleUpdateRequestStatus(req.id, "Assigned")}
                    className={`border text-xs font-medium px-3.5 py-1.5 rounded-full transition-colors ${t.outlineBtn}`}
                  >
                    Assign
                  </button>
                )}
                {req.status !== "Done" && (
                  <button
                    type="button"
                    onClick={() => handleUpdateRequestStatus(req.id, "Done")}
                    className={`text-xs px-3.5 py-1.5 rounded-full ${t.primaryBtn}`}
                  >
                    Mark done
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>

      <div className={`border rounded-2xl p-6 overflow-x-auto transition-colors ${t.card}`}>
        <h3 className={`font-luxury font-semibold text-2xl mb-5 ${t.heading}`}>
          Today&apos;s spa, tours and dining
        </h3>
        <table className="w-full text-left border-collapse text-sm min-w-[720px]">
          <thead>
            <tr className={`border-b text-xs ${t.border} ${t.muted}`}>
              <th className="pb-3 font-medium">Time</th>
              <th className="pb-3 font-medium">Guest</th>
              <th className="pb-3 font-medium">Room</th>
              <th className="pb-3 font-medium">Service</th>
              <th className="pb-3 font-medium">Staff</th>
              <th className="pb-3 font-medium">Payment</th>
              <th className="pb-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${t.divider}`}>
            {activities.map((act) => (
              <tr key={act.id} className={t.rowHover}>
                <td className={`py-4 font-mono-code text-xs ${t.accentText}`}>{act.time}</td>
                <td className={`py-4 font-semibold ${t.heading}`}>{act.guest}</td>
                <td className={`py-4 font-mono-code text-xs ${t.subText}`}>{act.room}</td>
                <td className={`py-4 ${t.bodyText}`}>{act.service}</td>
                <td className={`py-4 text-xs ${t.subText}`}>{act.staff}</td>
                <td className="py-4">
                  <PortalBadge status={act.payment} isDark={isDark} />
                </td>
                <td className="py-4">
                  <PortalBadge status={act.status} isDark={isDark} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}