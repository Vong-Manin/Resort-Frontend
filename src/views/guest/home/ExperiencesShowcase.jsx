"use client";

import React from "react";
import { RevealOnScroll } from "../../../components/common/UIPrimitives";
import { EditorialExperienceShowcaseCard } from "../../../components/cards/ShowcaseCards";

/**
 * Dining & Wellness/Activities showcase sections with contained editorial banners.
 */
export function ExperiencesShowcase({ t, currency, services = [], navigate }) {
  const visibleServices = services.filter((s) => s.active);
  const diningServices = visibleServices
    .filter((s) => s.category === "Dining")
    .slice(0, 3);

  const spaAndActivities = [
    ...visibleServices.filter((s) => s.category === "Spa"),
    ...visibleServices
      .filter((s) => s.category === "Excursions")
      .sort(
        (a, b) =>
          (b.name.includes("Yacht") ? 1 : 0) -
          (a.name.includes("Yacht") ? 1 : 0)
      ),
  ].slice(0, 3);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Coastal Dining & Drinks */}
      <section id="home-dining" className="space-y-5 sm:space-y-6 scroll-mt-24">
        <RevealOnScroll delay={60}>
          <div className="relative rounded-3xl min-h-[220px] sm:min-h-[260px] md:min-h-[300px] flex items-center justify-center overflow-hidden shadow-lg border border-stone-200/70 dark:border-white/[0.08]">
            <img
              src="/images/banners/coastal-dining-banner.jpg"
              alt="Coastal Dining & Drinks at Kep Bay"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b1215]/70 via-[#0b1215]/55 to-[#0b1215]/75 pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 sm:px-6 sm:py-12 text-center text-white space-y-3">
              <span className="inline-block text-[11px] font-medium uppercase tracking-[0.28em] text-[#E5C17B]">
                SAVOUR · KEP BAY
              </span>
              <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight leading-tight">
                Coastal Dining &amp; Drinks
              </h2>
              <p className="text-xs sm:text-base text-slate-200 leading-relaxed">
                Freshly landed Kep blue crab, organic Kampot peppercorn tasting
                menus, and handcrafted botanical sunset cocktails steps from the
                tide.
              </p>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={80}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {diningServices.map((srv) => (
              <EditorialExperienceShowcaseCard
                key={srv.id}
                srv={srv}
                t={t}
                currency={currency}
                className="sm:last:col-span-2 lg:last:col-span-1"
                onClick={() => navigate("restaurant")}
              />
            ))}
          </div>
        </RevealOnScroll>
      </section>

      {/* Spa Rituals & Coastal Activities */}
      <section
        id="home-activities"
        className="space-y-5 sm:space-y-6 scroll-mt-24"
      >
        <RevealOnScroll delay={60}>
          <div className="relative rounded-3xl min-h-[220px] sm:min-h-[260px] md:min-h-[300px] flex items-center justify-center overflow-hidden shadow-lg border border-stone-200/70 dark:border-white/[0.08]">
            <img
              src="/images/hero/slide-2.jpg"
              alt="Spa Rituals & Coastal Activities at Kep Bay"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b1215]/70 via-[#0b1215]/55 to-[#0b1215]/75 pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 sm:px-6 sm:py-12 text-center text-white space-y-3">
              <span className="inline-block text-[11px] font-medium uppercase tracking-[0.28em] text-[#E5C17B]">
                RESET · WELLNESS &amp; SEA
              </span>
              <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight leading-tight">
                Spa Rituals &amp; Coastal Activities
              </h2>
              <p className="text-xs sm:text-base text-slate-200 leading-relaxed">
                Traditional Kru Khmer botanical spa rituals, cliffside sunrise
                yoga, and private Koh Tonsay island yacht charters.
              </p>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={80}>
          <div
            id="home-experiences"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 scroll-mt-24"
          >
            {spaAndActivities.map((srv) => (
              <EditorialExperienceShowcaseCard
                key={srv.id}
                srv={srv}
                t={t}
                currency={currency}
                className="sm:last:col-span-2 lg:last:col-span-1"
                onClick={() => navigate("activities")}
              />
            ))}
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}