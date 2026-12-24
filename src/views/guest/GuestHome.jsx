"use client";

import React, { useState } from "react";
import { KhmerDivider } from "../../components/common/UIPrimitives";
import { LuxuryDateRangePicker } from "../../components/common/LuxuryDateRangePicker";
import { HeroSection } from "./home/HeroSection";
import { StatsBar } from "./home/StatsBar";
import { StorySection } from "./home/StorySection";
import { SuitesShowcase } from "./home/SuitesShowcase";
import { ExperiencesShowcase } from "./home/ExperiencesShowcase";
import { ArchitectureBanner } from "./home/ArchitectureBanner";
import { ReviewsAndLocation } from "./home/ReviewsAndLocation";
import { ReviewsModal } from "./home/ReviewsModal";

/**
 * Editorial Home page orchestrator for Sea Breeze Resort.
 * Composes modular sections from ./home/ to isolate state and keep re-renders minimal.
 */
export function GuestHome({
  t,
  isDark,
  currency,
  rooms = [],
  services = [],
  onDetails,
  onAvailabilitySearch,
  navigate,
}) {
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);

  return (
    <div className="space-y-12 sm:space-y-16 pb-16 sm:pb-20">
      {/* 1. Cinematic Video Hero */}
      <HeroSection t={t} navigate={navigate} />

      {/* Main Contained Content (max-w-1280px) */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-16 lg:-mt-20 relative z-30 space-y-12 sm:space-y-16">
        {/* 2. Availability Picker & Stats Bar */}
        <LuxuryDateRangePicker
          isDark={isDark}
          onSearch={(criteria) => {
            if (onAvailabilitySearch) onAvailabilitySearch(criteria);
            else navigate("suites");
          }}
        />
        <StatsBar t={t} isDark={isDark} roomsCount={rooms.length} />

        {/* 3. Story Highlights & Our Story */}
        <StorySection
          t={t}
          isDark={isDark}
          rooms={rooms}
          services={services}
          navigate={navigate}
        />

        <KhmerDivider />

        {/* 4. VIP, Signature & Deluxe Suites */}
        <SuitesShowcase
          t={t}
          isDark={isDark}
          currency={currency}
          rooms={rooms}
          onDetails={onDetails}
          navigate={navigate}
        />

        {/* 5. Coastal Dining & Spa/Activities */}
        <ExperiencesShowcase
          t={t}
          currency={currency}
          services={services}
          navigate={navigate}
        />

        <KhmerDivider />

        {/* 6. Architecture Highlight */}
        <ArchitectureBanner t={t} navigate={navigate} />

        <KhmerDivider />

        {/* 7. Guest Impressions & Kep Location */}
        <ReviewsAndLocation
          isDark={isDark}
          onOpenReviewsModal={() => setReviewsModalOpen(true)}
          navigate={navigate}
        />

        {/* 8. Full Verified Reviews Modal */}
        <ReviewsModal
          isOpen={reviewsModalOpen}
          onClose={() => setReviewsModalOpen(false)}
          isDark={isDark}
        />
      </div>
    </div>
  );
}
