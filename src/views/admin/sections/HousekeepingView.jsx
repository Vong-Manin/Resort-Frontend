"use client";

import React from "react";
import { Tooltip } from "../../../components/common/UIPrimitives";
import { FilterBar } from "../FrontDeskUI";

export default function HousekeepingView({
  housekeeping,
  hkFilter,
  setHkFilter,
  handleUpdateHousekeeping,
  matchesSearch,
  isDark,
  t,
}) {
  return (
    <section className="space-y-5">
      <FilterBar
        options={["All rooms", "Villas", "Suites", "Deluxe"]}
        active={hkFilter}
        onChange={setHkFilter}
        isDark={isDark}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {["Needs cleaning", "In cleaning", "Ready", "Out of order"].map((group) => {
          const items = housekeeping.filter((h) => {
            const matchType =
              hkFilter === "All rooms" ||
              (hkFilter === "Villas" && h.type === "Villa") ||
              (hkFilter === "Suites" && h.type === "Suite") ||
              (hkFilter === "Deluxe" && h.type === "Deluxe");
            return h.status === group && matchType && matchesSearch(h.room + h.type);
          });

          return (
            <div key={group} className={`border rounded-2xl p-6 space-y-4 transition-colors ${t.card}`}>
              <h3 className={`font-luxury font-semibold text-2xl ${t.heading}`}>{group}</h3>
              <div className="space-y-3">
                {items.length === 0 ? (
                  <p className={`text-xs py-2 ${t.subtle}`}>No rooms in this status.</p>
                ) : (
                  items.map((item) => (
                    <div key={item.room} className={`border rounded-xl p-4 ${t.cardInset}`}>
                      <div className="flex items-center justify-between">
                        <span className={`font-mono-code text-sm font-semibold ${t.heading}`}>
                          {item.room}
                        </span>
                        <span className={`text-xs ${t.muted}`}>{item.type}</span>
                      </div>
                      <p className={`text-xs mt-1 ${t.muted}`}>{item.detail}</p>

                      {group === "Needs cleaning" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateHousekeeping(
                              item.room,
                              "In cleaning",
                              "Housekeeping · Started now"
                            )
                          }
                          className={`mt-3 border text-xs font-medium px-4 py-1.5 rounded-full transition-colors ${t.outlineBtn}`}
                        >
                          Start cleaning
                        </button>
                      )}
                      {group === "In cleaning" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateHousekeeping(item.room, "Ready", "Inspected")
                          }
                          className={`mt-3 border text-xs font-medium px-4 py-1.5 rounded-full transition-colors ${t.outlineBtn}`}
                        >
                          Mark ready
                        </button>
                      )}
                      {group === "Out of order" && (
                        <Tooltip label="Clear maintenance & mark dirty" position="top" align="left">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateHousekeeping(
                                item.room,
                                "Needs cleaning",
                                "Maintenance cleared"
                              )
                            }
                            className={`mt-3 border text-xs font-medium px-4 py-1.5 rounded-full transition-colors ${t.outlineBtn}`}
                          >
                            Back in service
                          </button>
                        </Tooltip>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}