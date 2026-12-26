"use client";

import React, { useState, useEffect, useCallback } from "react";
import { TRANSLATIONS } from "../../../data/translations";
import { RevealOnScroll, Tooltip } from "../../../components/common/UIPrimitives";
import { resortApi } from "../../../lib/api";

/**
 * Resort key metrics bar (Suites count, Shoreline, Rating, Concierge).
 */
export function StatsBar({ t, isDark, roomsCount = 24 }) {
  const statsT = t?.stats || TRANSLATIONS.EN.stats;

  const [reviewStats, setReviewStats] = useState({
    count: 0,
    avg: "0.00",
  });

  const loadReviewStats = useCallback(async () => {
    try {
      const list = await resortApi.getReviews();
      if (!Array.isArray(list)) return;

      if (list.length === 0) {
        setReviewStats({ count: 0, avg: "0.00" });
        return;
      }

      const avgNum =
        list.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / list.length;

      setReviewStats({
        count: list.length,
        avg: avgNum.toFixed(2),
      });
    } catch {
      setReviewStats({ count: 0, avg: "0.00" });
    }
  }, []);

  useEffect(() => {
    loadReviewStats();
    window.addEventListener("sbr-reviews-updated", loadReviewStats);
    return () => window.removeEventListener("sbr-reviews-updated", loadReviewStats);
  }, [loadReviewStats]);

  const statsItems = [
    {
      v: String(roomsCount || 24),
      l: statsT[0],
      tip: "VIP Pool Villas · Signature Suites · Deluxe Rooms",
    },
    {
      v: "140m",
      l: statsT[1],
      tip: "Direct uncrowded Kep Bay beachfront & sunset deck",
    },
    {
      v: `${reviewStats.avg}★`,
      l: statsT[2],
      tip: `Based on ${reviewStats.count} verified guest stays`,
    },
    {
      v: "24/7",
      l: statsT[3],
      tip: "Round-the-clock butler, dining & transfer service",
    },
  ];

  return (
    <RevealOnScroll className="overflow-visible">
      <div
        className={`grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 rounded-3xl border overflow-visible ${
          isDark
            ? "bg-[#111c21]/95 backdrop-blur-xl border-white/[0.08] shadow-2xl"
            : "bg-white border-stone-200/70 shadow-[0_14px_40px_rgb(15,23,42,0.08)]"
        }`}
      >
        {statsItems.map((m, idx) => (
          <div key={m.l} className="flex justify-center overflow-visible">
            <Tooltip
              label={m.tip}
              position="top"
              align={
                idx === 0
                  ? "left"
                  : idx === statsItems.length - 1
                    ? "right"
                    : "center"
              }
            >
              <div className="group cursor-default transition-transform duration-300 hover:-translate-y-0.5 text-center px-1 sm:px-2 py-1">
                <div className="font-luxury text-2xl sm:text-3xl lg:text-4xl font-normal text-[#C89B4B] font-mono-code group-hover:text-[#d4b475] transition-colors">
                  {m.v}
                </div>
                <div className="text-[11px] sm:text-xs font-medium opacity-75 group-hover:opacity-100 mt-1 transition-opacity">
                  {m.l}
                </div>
              </div>
            </Tooltip>
          </div>
        ))}
      </div>
    </RevealOnScroll>
  );
}