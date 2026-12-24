"use client";

import React, { useState, useEffect } from "react";
import { ArrowRight, Waves } from "lucide-react";
import { TERRACE_IMG, TERRACE_IMG_2 } from "../../../data/media";
import { TRANSLATIONS } from "../../../data/translations";
import { resolveImg } from "../../../utils/helpers";
import {
  KhmerPkaChanBackdrop,
  RevealOnScroll,
} from "../../../components/common/UIPrimitives";

/**
 * Four-card resort highlight grid + "Our Story" editorial split with live Kep local clock.
 */
export function StorySection({ t, isDark, rooms = [], services = [], navigate }) {
  const [kepTime, setKepTime] = useState("");
  const storyT = t?.story || TRANSLATIONS.EN.story;

  // Live Cambodia local time (updates every 30s)
  useEffect(() => {
    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Phnom_Penh",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
      setKepTime(formatted);
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const storyHighlights = [
    {
      num: "01",
      label: "Private Plunge Pools",
      desc: "Saltwater infinity terraces overlooking calm Kep Bay tides.",
      img: resolveImg(rooms[0]?.gallery?.[0]?.url),
      target: "home-vip",
    },
    {
      num: "02",
      label: "Kep Crab Dining",
      desc: "Freshly landed blue crab and organic Kampot pepper menus.",
      img: resolveImg(services[1]?.image),
      target: "home-dining",
    },
    {
      num: "03",
      label: "Cliffside Spa & Yoga",
      desc: "Traditional Kru Khmer botanical rituals and sunrise meditation.",
      img: resolveImg(services[3]?.image),
      target: "home-activities",
    },
    {
      num: "04",
      label: "Island Yacht Charters",
      desc: "Private day cruises to secluded Koh Tonsay coral coves.",
      img: resolveImg(services.find((s) => s.name?.includes("Yacht"))?.image),
      target: "home-activities",
    },
  ];

  return (
    <section id="home-story" className="space-y-10 sm:space-y-12 scroll-mt-24">
      {/* 4 Highlight Anchor Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {storyHighlights.map((item, idx) => (
          <RevealOnScroll key={item.num} delay={idx * 65}>
            <button
              type="button"
              onClick={() => scrollToSection(item.target)}
              className="group w-full h-full flex flex-col text-left rounded-2xl overflow-hidden border border-stone-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111c21] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                {item.img && (
                  <img
                    src={item.img}
                    alt={item.label}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <span className="font-mono-code text-xs font-bold text-[#9a7836] dark:text-[#E5C17B]">
                  {item.num}
                </span>
                <h3 className="font-luxury text-lg sm:text-xl font-normal mt-1 text-[#182026] dark:text-white group-hover:text-[#C89B4B] transition-colors">
                  {item.label}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </button>
          </RevealOnScroll>
        ))}
      </div>

      {/* Our Story Editorial Card */}
      <RevealOnScroll delay={100}>
        <div
          className={`relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center p-5 sm:p-8 lg:p-10 rounded-3xl border ${
            isDark
              ? "bg-[#111c21] border-white/[0.08]"
              : "bg-white border-stone-200/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)]"
          }`}
        >
          <KhmerPkaChanBackdrop tone={isDark ? "gold" : "sandstone"} />
          <div className="relative z-10 lg:col-span-6 space-y-4 sm:space-y-5">
            <span className="inline-block text-[11px] font-medium uppercase tracking-[0.24em] text-[#C89B4B]">
              {storyT.eyebrow}
            </span>
            <h2 className="font-luxury text-2xl sm:text-4xl lg:text-[2.75rem] font-normal tracking-tight leading-[1.15]">
              {storyT.title}
            </h2>
            <p
              className={`text-sm sm:text-base leading-relaxed ${
                isDark ? "text-slate-300" : "text-[#4A5560]"
              }`}
            >
              {storyT.body}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate("about")}
                className="h-11 px-6 rounded-xl bg-[#102A34] hover:bg-[#19404F] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] text-white dark:text-[#091217] text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                {storyT.cta} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative z-10 lg:col-span-6 pb-0 sm:pb-10">
            <div className="photo-light-sweep relative rounded-2xl overflow-hidden aspect-[4/3] shadow-xl border border-stone-200/70 dark:border-white/10">
              <img
                src={TERRACE_IMG_2}
                alt="Sunlit Kep Bay Sanctuary"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] sm:text-xs font-semibold shadow-lg">
                <Waves className="w-3.5 h-3.5 text-[#F1D399] shrink-0" />
                <span>{storyT.breezePill}</span>
              </div>
            </div>
            <div className="hidden sm:block absolute bottom-0 -left-5 w-44 lg:w-52 aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-[#111c21]">
              <img
                src={TERRACE_IMG}
                alt="Kampot limestone terrace"
                className="w-full h-full object-cover"
              />
            </div>
            {kepTime && (
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#091217]/80 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-mono-code text-white flex items-center gap-1.5 sm:gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span>LOCAL TIME · KEP {kepTime}</span>
              </div>
            )}
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}