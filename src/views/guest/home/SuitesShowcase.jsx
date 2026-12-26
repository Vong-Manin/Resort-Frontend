"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { TRANSLATIONS } from "../../../data/translations";
import { formatMoney, resolveImg } from "../../../utils/helpers";
import {
  LuxuryTierBadge,
  RevealOnScroll,
} from "../../../components/common/UIPrimitives";
import { EditorialSuiteShowcaseCard } from "../../../components/cards/ShowcaseCards";

/**
 * Three distinct luxury accommodation layouts:
 * 1. VIP & Private Pool Villas (interactive split showcase)
 * 2. Signature Coastal Suites (responsive 3-column gallery)
 * 3. Best Price & Coastal Deluxe (horizontal architectural rows)
 */
export function SuitesShowcase({
  t,
  isDark,
  currency,
  rooms = [],
  onDetails,
  navigate,
}) {
  const [activeVipIdx, setActiveVipIdx] = useState(0);
  const secT = t?.sections || TRANSLATIONS.EN.sections;

  const vipRooms = rooms.filter((r) => r.tier === "vip").slice(0, 3);
  const suiteRooms = rooms.filter((r) => r.tier === "suite").slice(0, 3);
  const bestRooms = rooms.filter((r) => r.tier === "best").slice(0, 3);

  const activeVip = vipRooms[activeVipIdx] || vipRooms[0];
  const activeVipImg = resolveImg(activeVip?.gallery?.[0]?.url);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* 1. VIP & Private Pool Villas */}
      {vipRooms.length > 0 && (
        <RevealOnScroll delay={60}>
          <section id="home-vip" className="space-y-5 sm:space-y-6 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C89B4B]">
                  {secT.vipEyebrow}
                </span>
                <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                  {secT.vipTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate("suites")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4EFE6] hover:bg-[#102A34] text-[#102A34] hover:text-white dark:bg-[#C89B4B]/15 dark:text-[#F1D399] dark:hover:bg-[#C89B4B] dark:hover:text-[#091217] text-xs font-bold transition-colors cursor-pointer"
              >
                <span>View All Suites</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              className={`grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border ${
                isDark
                  ? "bg-[#111c21] border-white/[0.08]"
                  : "bg-white border-stone-200/80 shadow-[0_12px_40px_rgb(15,23,42,0.06)]"
              }`}
            >
              <div
                onClick={() => onDetails(activeVip)}
                className="relative lg:col-span-7 min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] overflow-hidden cursor-pointer group"
              >
                {activeVipImg && (
                  <img
                    key={activeVip?.id}
                    src={activeVipImg}
                    alt={activeVip?.name || "VIP Villa"}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
                <div className="absolute top-4 left-4 sm:top-5 sm:left-5 z-10">
                  <LuxuryTierBadge
                    tier={activeVip?.tier}
                    label={activeVip?.badge}
                  />
                </div>
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 z-10 text-white">
                  <div className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#F1D399]">
                    {activeVip?.size} m² · {activeVip?.view}
                  </div>
                  <h3 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                    {activeVip?.name}
                  </h3>
                </div>
              </div>

              <div className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p
                    className={`text-sm leading-relaxed ${
                      isDark ? "text-slate-300" : "text-[#4A5560]"
                    }`}
                  >
                    {activeVip?.description}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div>
                      <span className="font-mono-code text-xl sm:text-2xl font-bold text-[#9a7836] dark:text-[#F1D399]">
                        {formatMoney(activeVip?.price, currency)}
                      </span>
                      <span className="text-xs opacity-65"> / night</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDetails(activeVip)}
                      className="h-10 px-5 rounded-full bg-[#102A34] hover:bg-[#19404F] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] text-white dark:text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <span>Explore Villa</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="border-t border-stone-200/70 dark:border-white/10 pt-4 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-55">
                    Select VIP Residence
                  </div>
                  {vipRooms.map((r, idx) => {
                    const isSelected = idx === activeVipIdx;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setActiveVipIdx(idx)}
                        className={`w-full px-3 sm:px-3.5 py-2.5 sm:py-3 rounded-2xl text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                          isSelected
                            ? isDark
                              ? "bg-[#C89B4B]/15 border border-[#C89B4B]/50"
                              : "bg-[#F8F3EA] border border-[#C89B4B]/50"
                            : "border border-transparent hover:bg-black/5 dark:hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                          <span className="font-mono-code text-xs font-bold text-[#C89B4B] shrink-0">
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold truncate">
                              {r.name}
                            </div>
                            <div className="text-[11px] opacity-65 truncate">
                              {r.size} m² · {r.view}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-code text-xs font-bold shrink-0">
                          {formatMoney(r.price, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </RevealOnScroll>
      )}

      {/* 2. Signature Coastal Suites */}
      {suiteRooms.length > 0 && (
        <RevealOnScroll delay={60}>
          <section
            id="home-signature"
            className="space-y-5 sm:space-y-6 scroll-mt-24"
          >
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C89B4B]">
                {secT.suiteEyebrow}
              </span>
              <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                {secT.suiteTitle}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {suiteRooms.map((r) => (
                <EditorialSuiteShowcaseCard
                  key={r.id}
                  room={r}
                  t={t}
                  currency={currency}
                  className="sm:last:col-span-2 lg:last:col-span-1"
                  onClick={() => onDetails(r)}
                />
              ))}
            </div>
          </section>
        </RevealOnScroll>
      )}

      {/* 3. Best Price & Coastal Deluxe */}
      {bestRooms.length > 0 && (
        <RevealOnScroll delay={60}>
          <section
            id="home-deluxe"
            className="space-y-5 sm:space-y-6 scroll-mt-24"
          >
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C89B4B]">
                {secT.bestEyebrow}
              </span>
              <h2 className="font-luxury text-2xl sm:text-4xl font-normal tracking-tight mt-0.5">
                {secT.bestTitle}
              </h2>
            </div>
            <div
              className={`rounded-3xl border divide-y overflow-hidden ${
                isDark
                  ? "bg-[#111c21] border-white/[0.08] divide-white/[0.08]"
                  : "bg-white border-stone-200/80 divide-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)]"
              }`}
            >
              {bestRooms.map((r) => {
                const deluxeImg = resolveImg(r?.gallery?.[0]?.url);
                return (
                  <div
                    key={r.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onDetails(r)}
                    onKeyDown={(e) =>
                      (e.key === "Enter" || e.key === " ") && onDetails(r)
                    }
                    className="group p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 cursor-pointer hover:bg-[#FAF8F5] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="relative w-full sm:w-48 md:w-52 h-44 sm:h-32 rounded-2xl overflow-hidden shrink-0">
                      {deluxeImg && (
                        <img
                          src={deluxeImg}
                          alt={r.name}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <LuxuryTierBadge tier={r.tier} label={r.badge} />
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] opacity-60">
                          {r.size} m² · {r.view}
                        </span>
                      </div>
                      <h3 className="font-luxury text-xl sm:text-[26px] font-normal group-hover:text-[#C89B4B] transition-colors truncate">
                        {r.name}
                      </h3>
                      <p
                        className={`text-xs sm:text-sm line-clamp-2 leading-relaxed ${
                          isDark ? "text-slate-300" : "text-[#4A5560]"
                        }`}
                      >
                        {r.description}
                      </p>
                    </div>
                    <div className="w-full sm:w-auto sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 sm:pl-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-500/10">
                      <div>
                        <span className="font-mono-code text-lg sm:text-xl font-bold text-[#9a7836] dark:text-[#F1D399]">
                          {formatMoney(r.price, currency)}
                        </span>
                        <span className="text-xs opacity-60"> / night</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4EFE6] text-[#102A34] group-hover:bg-[#102A34] group-hover:text-white dark:bg-[#C89B4B]/20 dark:text-[#F1D399] dark:group-hover:bg-[#C89B4B] dark:group-hover:text-[#091217] text-[11px] font-bold uppercase tracking-wider transition-colors">
                        Explore{" "}
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </RevealOnScroll>
      )}
    </div>
  );
}