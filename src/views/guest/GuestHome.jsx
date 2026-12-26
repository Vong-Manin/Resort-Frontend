"use client";

import React, { useState, useEffect, useCallback } from "react";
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
import { resortApi } from "../../lib/api";

/**
 * Editorial Home page orchestrator for Sea Breeze Resort.
 * Shares a single reviews list across ReviewsAndLocation and ReviewsModal
 * so new, edited, or deleted reviews appear immediately on Home.
 */
export function GuestHome({
  t,
  isDark,
  currency,
  rooms = [],
  services = [],
  currentUser = null,
  onDetails,
  onAvailabilitySearch,
  onRequireReviewAuth,
  navigate,
}) {
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsVersion, setReviewsVersion] = useState(0);

  // Fetch latest reviews from MySQL via Laravel API
  const fetchReviews = useCallback(async () => {
    try {
      const data = await resortApi.getReviews();
      if (Array.isArray(data)) {
        setReviews(data);
        setReviewsVersion((v) => v + 1);
      }
    } catch (err) {
      console.error("Failed to load reviews for Home:", err);
    }
  }, []);

  // Load on mount and re-sync whenever ReviewsModal dispatches an update
  useEffect(() => {
    fetchReviews();
    const onUpdated = () => fetchReviews();
    window.addEventListener("sbr-reviews-updated", onUpdated);
    return () => window.removeEventListener("sbr-reviews-updated", onUpdated);
  }, [fetchReviews]);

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
        <StatsBar
          t={t}
          isDark={isDark}
          roomsCount={rooms.length}
          reviews={reviews}
        />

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
          reviews={reviews}
          reviewsVersion={reviewsVersion}
          onOpenReviewsModal={() => setReviewsModalOpen(true)}
          navigate={navigate}
        />

        {/* 8. Full Verified Reviews Modal */}
        <ReviewsModal
          isOpen={reviewsModalOpen}
          onClose={() => setReviewsModalOpen(false)}
          onRequireAuth={onRequireReviewAuth}
          currentUser={currentUser}
          initialReviews={reviews}
          onReviewsChange={(nextReviews) => {
            if (Array.isArray(nextReviews)) {
              setReviews(nextReviews);
              setReviewsVersion((v) => v + 1);
            }
          }}
          isDark={isDark}
        />
      </div>
    </div>
  );
}