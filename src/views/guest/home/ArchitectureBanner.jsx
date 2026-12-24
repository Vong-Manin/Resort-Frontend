"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { TERRACE_IMG } from "../../../data/media";
import { TRANSLATIONS } from "../../../data/translations";
import {
  KhmerPkaChanBackdrop,
  RevealOnScroll,
} from "../../../components/common/UIPrimitives";

/**
 * Full-width dark teal architecture spotlight linking to the About page.
 */
export function ArchitectureBanner({ t, navigate }) {
  const secT = t?.sections || TRANSLATIONS.EN.sections;

  return (
    <RevealOnScroll delay={80}>
      <section
        id="home-architecture"
        className="relative rounded-3xl overflow-hidden bg-[#102A34] text-white grid grid-cols-1 lg:grid-cols-12 scroll-mt-24"
      >
        <KhmerPkaChanBackdrop tone="sandstone" />
        <div className="relative z-10 lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4">
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#E5C17B]">
            {secT.archEyebrow}
          </span>
          <h2 className="font-luxury text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight leading-tight">
            {secT.archTitle}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {secT.archBody}
          </p>
          <div>
            <button
              type="button"
              onClick={() => navigate("about")}
              className="h-11 px-6 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              {secT.archCta} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="relative z-10 lg:col-span-6 photo-light-sweep min-h-[220px] sm:min-h-[280px]">
          <img
            src={TERRACE_IMG}
            alt="Sea Breeze Architecture"
            className="w-full h-full object-cover"
          />
        </div>
      </section>
    </RevealOnScroll>
  );
}