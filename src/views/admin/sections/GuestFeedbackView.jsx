"use client";

/**
 * @file sections/GuestFeedbackView.jsx
 * @description Guest Feedback moderation view for approving/publishing reviews, sending template replies, notifying Housekeeping on low room ratings, and reporting spam to Owner.
 */


import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  ChevronDown,
  Eye,
  Flag,
  History,
  MessageSquare,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
  Utensils,
  Waves,
} from "lucide-react";
import { ModalWrapper } from "../FrontDeskUI";

const CATEGORY_TABS = [
  { key: "All", label: "All", icon: null },
  { key: "Rooms", label: "Rooms", icon: BedDouble },
  { key: "Activities", label: "Activities", icon: Waves },
  { key: "Dining", label: "Dining", icon: Utensils },
  { key: "Spa", label: "Spa", icon: Sparkles },
];

const REPORT_REASONS = [
  "Spam / Fake review",
  "Inappropriate language",
  "Wrong resort / Off-topic",
  "Privacy violation",
];

const REPLY_TEMPLATES = [
  {
    label: "Cleanliness apology",
    text: "Thank you for bringing this to our attention. We sincerely apologize that the room did not meet our cleanliness standards. We have notified our housekeeping team immediately to inspect and resolve this.",
  },
  {
    label: "5-star thank you",
    text: "Thank you so much for your kind words! We are delighted you enjoyed your time at Sea Breeze Resort and look forward to welcoming you back soon.",
  },
  {
    label: "General follow-up",
    text: "Thank you for sharing your honest feedback with us. Our team has reviewed your comments and will use them to improve our guest experience.",
  },
];

const DEFAULT_REVIEWS = [
  {
    id: "REV-2026-401",
    date: "2026-12-30",
    time: "10:15 AM",
    category: "Rooms",
    itemTitle: "Oceanfront Villa · V-102",
    room: "V-102",
    guest: "Sophea Sok",
    bookingId: "SBR-2026-1031",
    rating: 2,
    title: "Room was not clean on arrival",
    comment:
      "The view was beautiful, but when we checked in there was sand on the bathroom floor and the towels smelled slightly damp. We had to wait for fresh towels.",
    visibility: "Pending", // Pending | Published | Reported
    status: "Needs Reply",
    housekeepingNotified: false,
    reply: null,
    report: null,
    history: [
      {
        id: "h-401-1",
        action: "Review submitted",
        by: "Sophea Sok",
        time: "12-30 · 10:15 AM",
        note: "Rated 2/5 stars for Oceanfront Villa V-102 (awaiting approval)",
      },
    ],
  },
  {
    id: "REV-2026-402",
    date: "2026-12-30",
    time: "09:05 AM",
    category: "Activities",
    itemTitle: "Private Yacht Island Charter",
    room: "V-101",
    guest: "Claire Moreau",
    bookingId: "SRV-2026-305",
    rating: 5,
    title: "Unforgettable sunset trip!",
    comment:
      "Capt. Dara and the crew were fantastic. They even prepared child-size life vests ahead of time and kept the deck spotless. Worth every dollar.",
    visibility: "Published",
    status: "Replied",
    housekeepingNotified: false,
    reply: {
      text: "Thank you so much for your kind words, Claire! We will pass your compliments along to Capt. Dara and the crew.",
      by: "Rathana Keo",
      time: "12-30 · 09:45 AM",
    },
    report: null,
    history: [
      {
        id: "h-402-2",
        action: "Reply sent",
        by: "Rathana Keo",
        time: "12-30 · 09:45 AM",
        note: "Thanked guest and shared feedback with boat crew",
      },
      {
        id: "h-402-1",
        action: "Review approved & published",
        by: "Rathana Keo",
        time: "12-30 · 09:20 AM",
        note: "Now visible on Customer UI",
      },
    ],
  },
  {
    id: "REV-2026-403",
    date: "2026-12-29",
    time: "08:20 PM",
    category: "Dining",
    itemTitle: "Beachfront Seafood Degustation",
    room: "S-201",
    guest: "David Chen",
    bookingId: "SRV-2026-306",
    rating: 5,
    title: "Incredible seafood & allergy care",
    comment:
      "Chef Visal remembered our shellfish allergy immediately and prepared an amazing alternative course. The quiet table near the water was perfect.",
    visibility: "Pending",
    status: "Needs Reply",
    housekeepingNotified: false,
    reply: null,
    report: null,
    history: [
      {
        id: "h-403-1",
        action: "Review submitted",
        by: "David Chen",
        time: "12-29 · 08:20 PM",
        note: "Rated 5/5 stars (awaiting approval)",
      },
    ],
  },
  {
    id: "REV-2026-404",
    date: "2026-12-29",
    time: "04:40 PM",
    category: "Spa",
    itemTitle: "Khmer Herbal Compress Massage",
    room: "V-103",
    guest: "Dara Meas",
    bookingId: "SRV-2026-304",
    rating: 4,
    title: "Very relaxing massage",
    comment:
      "Great herbal aroma and very attentive therapist. Only minor suggestion is to play the ambient music a little softer.",
    visibility: "Published",
    status: "Replied",
    housekeepingNotified: false,
    reply: {
      text: "Thank you for the helpful suggestion, Dara! We have shared this with our spa team to adjust the room volume.",
      by: "Rathana Keo",
      time: "12-29 · 05:30 PM",
    },
    report: null,
    history: [
      {
        id: "h-404-2",
        action: "Reply sent",
        by: "Rathana Keo",
        time: "12-29 · 05:30 PM",
        note: "Shared music volume feedback with Spa team",
      },
      {
        id: "h-404-1",
        action: "Review approved & published",
        by: "Rathana Keo",
        time: "12-29 · 05:00 PM",
        note: "Now visible on Customer UI",
      },
    ],
  },
  {
    id: "REV-2026-405",
    date: "2026-12-28",
    time: "02:10 PM",
    category: "Dining",
    itemTitle: "Coastal Set Lunch",
    room: "D-301",
    guest: "Vannak Pich",
    bookingId: "SRV-2026-302",
    rating: 3,
    title: "Food was good, service a bit slow",
    comment:
      "The grilled fish tasted fresh, though our starter took around 25 minutes to arrive during the lunch rush.",
    visibility: "Published",
    status: "Needs Reply",
    housekeepingNotified: false,
    reply: null,
    report: null,
    history: [
      {
        id: "h-405-1",
        action: "Review approved & published",
        by: "Rathana Keo",
        time: "12-28 · 02:30 PM",
        note: "Now visible on Customer UI",
      },
    ],
  },
  {
    id: "REV-2026-406",
    date: "2026-12-28",
    time: "11:00 AM",
    category: "Rooms",
    itemTitle: "Garden Deluxe · D-302",
    room: "D-302",
    guest: "Anonymous User",
    bookingId: "N/A",
    rating: 1,
    title: "BUY CHEAP WATCHES ONLINE",
    comment: "Spam promotional message posted inside the room feedback form.",
    visibility: "Reported",
    status: "Reported",
    housekeepingNotified: false,
    reply: null,
    report: {
      reason: "Spam / Fake review",
      note: "Forwarded to Owner for removal.",
      by: "Rathana Keo",
      time: "12-28 · 11:25 AM",
    },
    history: [
      {
        id: "h-406-2",
        action: "Reported to Owner",
        by: "Rathana Keo",
        time: "12-28 · 11:25 AM",
        note: "Reason: Spam / Fake review (hidden from Customer UI)",
      },
      {
        id: "h-406-1",
        action: "Review submitted",
        by: "Anonymous User",
        time: "12-28 · 11:00 AM",
        note: "Rated 1/5 stars",
      },
    ],
  },
];

function getVisibilityBadgeClass(visibility, isDark) {
  switch (visibility) {
    case "Pending":
      return isDark
        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
        : "bg-amber-50 text-amber-800 border-amber-200";
    case "Published":
      return isDark
        ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Reported":
      return isDark
        ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
        : "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return isDark
        ? "bg-white/10 text-slate-300 border-white/15"
        : "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function getStatusBadgeClass(status, isDark) {
  switch (status) {
    case "Needs Reply":
      return isDark
        ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
        : "bg-sky-50 text-sky-800 border-sky-200";
    case "Replied":
      return isDark
        ? "bg-white/5 text-slate-300 border-white/15"
        : "bg-[#F3EFE6] text-[#102A34] border-[#DCD5C9]";
    case "Reported":
      return isDark
        ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
        : "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return isDark
        ? "bg-white/10 text-slate-300 border-white/15"
        : "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function StarRow({ rating, size = "w-3.5 h-3.5" }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${
            n <= rating
              ? "fill-[#C89B4B] text-[#C89B4B]"
              : "text-slate-300 dark:text-slate-600"
          }`}
        />
      ))}
    </div>
  );
}

export default function GuestFeedbackView({
  initialReviews = DEFAULT_REVIEWS,
  staffName = "Rathana Keo",
  matchesSearch = () => true,
  onNotifyHousekeeping,
  isDark = false,
  t = {},
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [activeCategory, setActiveCategory] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const [reportingReviewId, setReportingReviewId] = useState(null);

  const selectedReview = useMemo(
    () => reviews.find((r) => r.id === selectedReviewId) || null,
    [reviews, selectedReviewId]
  );

  const reportingReview = useMemo(
    () => reviews.find((r) => r.id === reportingReviewId) || null,
    [reviews, reportingReviewId]
  );

  const categoryCounts = useMemo(() => {
    const counts = { All: reviews.length, Rooms: 0, Activities: 0, Dining: 0, Spa: 0 };
    reviews.forEach((r) => {
      if (counts[r.category] !== undefined) counts[r.category] += 1;
    });
    return counts;
  }, [reviews]);

  const overview = useMemo(() => {
    const total = reviews.length || 1;
    const avg = (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1);
    return {
      avg,
      pending: reviews.filter((r) => r.visibility === "Pending").length,
      lowRatings: reviews.filter((r) => r.rating <= 2).length,
      reported: reviews.filter((r) => r.visibility === "Reported").length,
    };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews
      .filter((r) => (activeCategory === "All" ? true : r.category === activeCategory))
      .filter((r) => {
        if (ratingFilter === "All") return true;
        if (ratingFilter === "low") return r.rating <= 2;
        return String(r.rating) === ratingFilter;
      })
      .filter((r) => {
        if (statusFilter === "All") return true;
        if (statusFilter === "Pending" || statusFilter === "Published") {
          return r.visibility === statusFilter;
        }
        return r.status === statusFilter;
      })
      .filter((r) =>
        matchesSearch(
          `${r.id} ${r.guest} ${r.room} ${r.itemTitle} ${r.title} ${r.comment}`
        )
      )
      .sort((a, b) => {
        if (sortBy === "lowest") return a.rating - b.rating;
        if (sortBy === "highest") return b.rating - a.rating;
        return b.date.localeCompare(a.date);
      });
  }, [reviews, activeCategory, ratingFilter, statusFilter, sortBy, matchesSearch]);

  const nowStamp = () =>
    new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const handleApprovePublish = (id) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        return {
          ...r,
          visibility: "Published",
          history: [
            {
              id: `pub-${Date.now()}`,
              action: "Approved & published",
              by: staffName,
              time: `Today · ${nowStamp()}`,
              note: "Now visible on the Customer UI",
            },
            ...(r.history || []),
          ],
        };
      })
    );
  };

  const handleSaveReply = (id, text) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const isEdit = Boolean(r.reply);
        return {
          ...r,
          status: r.status === "Reported" ? "Reported" : "Replied",
          reply: {
            text,
            by: staffName,
            time: `Today · ${nowStamp()}`,
          },
          history: [
            {
              id: `h-${Date.now()}`,
              action: isEdit ? "Reply updated" : "Reply sent",
              by: staffName,
              time: `Today · ${nowStamp()}`,
              note: text,
            },
            ...(r.history || []),
          ],
        };
      })
    );
  };

  const handleNotifyHousekeeping = (review) => {
    if (onNotifyHousekeeping) {
      onNotifyHousekeeping(
        review.room,
        "Needs cleaning",
        `Guest feedback (${review.rating}★): ${review.title}`
      );
    }
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== review.id) return r;
        return {
          ...r,
          housekeepingNotified: true,
          history: [
            {
              id: `hk-${Date.now()}`,
              action: "Notified Housekeeping",
              by: staffName,
              time: `Today · ${nowStamp()}`,
              note: `Sent room ${review.room} cleanliness alert to Housekeeping`,
            },
            ...(r.history || []),
          ],
        };
      })
    );
  };

  const handleReportReview = (id, reason, note) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        return {
          ...r,
          visibility: "Reported",
          status: "Reported",
          report: {
            reason,
            note,
            by: staffName,
            time: `Today · ${nowStamp()}`,
          },
          history: [
            {
              id: `rep-${Date.now()}`,
              action: "Reported to Owner",
              by: staffName,
              time: `Today · ${nowStamp()}`,
              note: note ? `${reason} — ${note}` : `${reason} (hidden from Customer UI)`,
            },
            ...(r.history || []),
          ],
        };
      })
    );
    setReportingReviewId(null);
  };

  const cardClass =
    t.card ||
    (isDark ? "bg-[#0E1E25] border-white/10" : "bg-white border-[#E5DEC9]");
  const headingClass = t.heading || (isDark ? "text-white" : "text-[#102A34]");
  const mutedClass = t.muted || (isDark ? "text-slate-400" : "text-slate-500");
  const bodyClass = t.bodyText || (isDark ? "text-slate-200" : "text-slate-700");
  const insetClass =
    t.cardInset ||
    (isDark ? "bg-white/[0.03] border-white/10" : "bg-[#FAF8F4] border-[#ECE7DE]");

  return (
    <section className="space-y-4 sm:space-y-5">
      {/* Rating Overview KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
            Average Rating
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`font-luxury text-3xl font-semibold ${headingClass}`}>
              {overview.avg}
            </span>
            <Star className="w-5 h-5 fill-[#C89B4B] text-[#C89B4B]" />
          </div>
        </div>

        <div className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
            Pending Approval
          </p>
          <p className="font-luxury text-3xl font-semibold mt-1 text-amber-600 dark:text-amber-300">
            {overview.pending}
          </p>
        </div>

        <div className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
            Low Ratings (1–2★)
          </p>
          <p className="font-luxury text-3xl font-semibold mt-1 text-rose-600 dark:text-rose-300">
            {overview.lowRatings}
          </p>
        </div>

        <div className={`rounded-2xl border px-4 py-3.5 ${cardClass}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${mutedClass}`}>
            Reported to Owner
          </p>
          <p className={`font-luxury text-3xl font-semibold mt-1 ${headingClass}`}>
            {overview.reported}
          </p>
        </div>
      </div>

      {/* Category Tabs & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
          <div
            role="tablist"
            aria-label="Review categories"
            className={`inline-flex items-center gap-1 min-w-max min-h-11 p-1 rounded-2xl border ${
              isDark
                ? "bg-[#111c21] border-white/10"
                : "bg-[#EFEBE2] border-[#DFD8C9]"
            }`}
          >
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.key)}
                  className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-xl text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-[#1C2C33] text-[#E5C17B] font-semibold shadow-sm ring-1 ring-[#C89B4B]/40"
                        : "bg-white text-[#102A34] font-semibold shadow-sm ring-1 ring-[#DCD5C9]"
                      : isDark
                      ? "text-slate-400 hover:text-slate-100 hover:bg-white/5 font-medium"
                      : "text-slate-600 hover:text-[#102A34] hover:bg-white/50 font-medium"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      active
                        ? isDark
                          ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                          : "bg-[#F3EFE6] text-[#102A34]"
                        : isDark
                        ? "bg-white/5 text-slate-400"
                        : "bg-[#E4DEC9]/70 text-slate-600"
                    }`}
                  >
                    {categoryCounts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              aria-label="Filter by rating"
              className={`h-9 pl-3 pr-8 rounded-xl border text-xs font-medium outline-none appearance-none cursor-pointer ${
                t.input ||
                (isDark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-white border-[#DCD5C9] text-[#102A34]")
              }`}
            >
              <option value="All">All ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="low">1–2 Stars</option>
            </select>
            <ChevronDown
              className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedClass}`}
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className={`h-9 pl-3 pr-8 rounded-xl border text-xs font-medium outline-none appearance-none cursor-pointer ${
                t.input ||
                (isDark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-white border-[#DCD5C9] text-[#102A34]")
              }`}
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending Approval</option>
              <option value="Published">Published</option>
              <option value="Needs Reply">Needs Reply</option>
              <option value="Replied">Replied</option>
              <option value="Reported">Reported</option>
            </select>
            <ChevronDown
              className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedClass}`}
            />
          </div>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort reviews"
              className={`h-9 pl-3 pr-8 rounded-xl border text-xs font-medium outline-none appearance-none cursor-pointer ${
                t.input ||
                (isDark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-white border-[#DCD5C9] text-[#102A34]")
              }`}
            >
              <option value="newest">Newest first</option>
              <option value="lowest">Lowest rating first</option>
              <option value="highest">Highest rating first</option>
            </select>
            <ChevronDown
              className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedClass}`}
            />
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div
        className={`border rounded-2xl overflow-hidden divide-y ${cardClass} ${
          t.divider || (isDark ? "divide-white/5" : "divide-[#F0EBE1]")
        }`}
      >
        {filteredReviews.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <MessageSquare className={`w-8 h-8 mx-auto mb-2.5 opacity-40 ${mutedClass}`} />
            <p className={`font-luxury font-semibold text-2xl ${headingClass}`}>
              No matching reviews
            </p>
            <p className={`text-xs mt-1 ${mutedClass}`}>
              Try adjusting your category, rating, or search filters.
            </p>
          </div>
        ) : (
          filteredReviews.map((rev) => {
            const isUrgent = rev.rating <= 2 && rev.visibility !== "Reported";

            return (
              <article
                key={rev.id}
                onClick={() => setSelectedReviewId(rev.id)}
                className={`p-5 transition-colors cursor-pointer ${
                  isUrgent ? "border-l-4 border-l-rose-400" : ""
                } ${
                  t.rowHover ||
                  (isDark ? "hover:bg-white/[0.03]" : "hover:bg-[#FAF8F4]")
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StarRow rating={rev.rating} />
                      <span className={`text-sm font-semibold ${headingClass}`}>
                        {rev.title}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getVisibilityBadgeClass(
                          rev.visibility,
                          isDark
                        )}`}
                      >
                        <Eye className="w-3 h-3" />
                        {rev.visibility === "Pending"
                          ? "Pending Approval"
                          : rev.visibility}
                      </span>
                      {rev.visibility !== "Reported" && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                            rev.status,
                            isDark
                          )}`}
                        >
                          {rev.status}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs ${mutedClass}`}>
                      <span className={`font-medium ${bodyClass}`}>{rev.guest}</span> ·{" "}
                      {rev.category}: <span className={bodyClass}>{rev.itemTitle}</span> ·{" "}
                      <span className="font-mono-code">
                        {rev.date} ({rev.time})
                      </span>
                    </p>
                  </div>
                </div>

                <p className={`text-sm leading-relaxed mt-3 ${bodyClass}`}>
                  {rev.comment}
                </p>

                {rev.reply && (
                  <div className={`mt-3 rounded-xl border p-3 text-xs ${insetClass}`}>
                    <p className={`font-semibold ${headingClass}`}>
                      Resort Reply · {rev.reply.by}{" "}
                      <span className={`font-normal ${mutedClass}`}>({rev.reply.time})</span>
                    </p>
                    <p className={`mt-1 leading-relaxed ${bodyClass}`}>{rev.reply.text}</p>
                  </div>
                )}

                {rev.report && (
                  <div
                    className={`mt-3 rounded-xl border p-3 text-xs flex items-start gap-2 ${
                      isDark
                        ? "bg-rose-500/10 border-rose-400/30 text-rose-200"
                        : "bg-rose-50 border-rose-200 text-rose-900"
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        Reported to Owner: {rev.report.reason}
                      </p>
                      {rev.report.note && <p className="mt-0.5">{rev.report.note}</p>}
                    </div>
                  </div>
                )}

                {/* Action Bar — NO Delete button for Front Desk staff */}
                <div
                  className="mt-4 flex flex-wrap items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {rev.visibility === "Pending" && (
                    <button
                      type="button"
                      onClick={() => handleApprovePublish(rev.id)}
                      className="h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve &amp; Publish
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedReviewId(rev.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      rev.reply
                        ? t.outlineBtn ||
                          (isDark
                            ? "border border-white/15 hover:bg-white/10 text-slate-200"
                            : "border border-[#DCD5C9] bg-white hover:bg-[#F3EFE6] text-[#102A34]")
                        : t.primaryBtn ||
                          "bg-[#C89B4B] hover:bg-[#B5893E] text-[#091217]"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {rev.reply ? "Edit Reply" : "Reply"}
                  </button>

                  {rev.category === "Rooms" && rev.rating <= 2 && (
                    <button
                      type="button"
                      disabled={rev.housekeepingNotified}
                      onClick={() => handleNotifyHousekeeping(rev)}
                      className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                        rev.housekeepingNotified
                          ? isDark
                            ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                            : "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : isDark
                          ? "bg-amber-500/15 border-amber-400/30 text-amber-200 hover:bg-amber-500/25"
                          : "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                      }`}
                    >
                      {rev.housekeepingNotified ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Housekeeping Notified
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Notify Housekeeping
                        </>
                      )}
                    </button>
                  )}

                  {rev.visibility !== "Reported" && (
                    <button
                      type="button"
                      onClick={() => setReportingReviewId(rev.id)}
                      className={`h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border cursor-pointer ${
                        t.outlineBtn ||
                        (isDark
                          ? "border-white/15 hover:bg-white/10 text-slate-300"
                          : "border-[#DCD5C9] bg-white hover:bg-[#F3EFE6] text-slate-600")
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      Report to Owner
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Review Details & Reply Modal */}
      {selectedReview && (
        <ReviewDetailModal
          review={selectedReview}
          onClose={() => setSelectedReviewId(null)}
          onApprovePublish={() => handleApprovePublish(selectedReview.id)}
          onSaveReply={(text) => handleSaveReply(selectedReview.id, text)}
          onNotifyHousekeeping={() => handleNotifyHousekeeping(selectedReview)}
          onOpenReport={() => {
            const id = selectedReview.id;
            setSelectedReviewId(null);
            setReportingReviewId(id);
          }}
          isDark={isDark}
          t={t}
        />
      )}

      {/* Report to Owner Modal */}
      {reportingReview && (
        <ReportReviewModal
          review={reportingReview}
          onClose={() => setReportingReviewId(null)}
          onSubmit={(reason, note) =>
            handleReportReview(reportingReview.id, reason, note)
          }
          isDark={isDark}
          t={t}
        />
      )}
    </section>
  );
}

function ReviewDetailModal({
  review,
  onClose,
  onApprovePublish,
  onSaveReply,
  onNotifyHousekeeping,
  onOpenReport,
  isDark,
  t,
}) {
  const [replyText, setReplyText] = useState(review.reply?.text || "");
  const headingClass = t.heading || (isDark ? "text-white" : "text-[#102A34]");
  const mutedClass = t.muted || (isDark ? "text-slate-400" : "text-slate-500");
  const borderClass = t.border || (isDark ? "border-white/10" : "border-[#ECE7DE]");
  const insetClass =
    t.cardInset ||
    (isDark ? "bg-white/[0.03] border-white/10" : "bg-[#FAF8F4] border-[#ECE7DE]");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onSaveReply(replyText.trim());
  };

  return (
    <ModalWrapper title="Review Details" onClose={onClose} t={t}>
      <div className="space-y-5 text-xs">
        {/* Review Content */}
        <div className={`rounded-xl border p-4 space-y-2 ${insetClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StarRow rating={review.rating} size="w-4 h-4" />
            <div className="flex items-center gap-1.5">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getVisibilityBadgeClass(
                  review.visibility,
                  isDark
                )}`}
              >
                {review.visibility === "Pending" ? "Pending Approval" : review.visibility}
              </span>
              {review.visibility !== "Reported" && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                    review.status,
                    isDark
                  )}`}
                >
                  {review.status}
                </span>
              )}
            </div>
          </div>
          <p className={`text-sm font-semibold ${headingClass}`}>{review.title}</p>
          <p className={mutedClass}>
            <span className={`font-medium ${headingClass}`}>{review.guest}</span> ·{" "}
            {review.category}: {review.itemTitle} · Ref{" "}
            <span className="font-mono-code">{review.bookingId}</span>
          </p>
          <p className={`pt-2 border-t text-xs leading-relaxed ${borderClass} ${headingClass}`}>
            {review.comment}
          </p>
        </div>

        {/* Pending Approval Banner */}
        {review.visibility === "Pending" && (
          <div
            className={`rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2 ${
              isDark
                ? "bg-amber-500/10 border-amber-400/30 text-amber-200"
                : "bg-amber-50 border-amber-200 text-amber-900"
            }`}
          >
            <span>This review is hidden from customers until approved.</span>
            <button
              type="button"
              onClick={onApprovePublish}
              className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approve &amp; Publish
            </button>
          </div>
        )}

        {/* Reply Form */}
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className={`font-semibold text-sm ${headingClass}`}>
              {review.reply ? "Edit Resort Reply" : "Reply to Guest"}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {REPLY_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => setReplyText(tpl.text)}
                  className={`px-2 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                    t.outlineBtn ||
                    (isDark
                      ? "border-white/15 hover:bg-white/10 text-slate-300"
                      : "border-[#DCD5C9] bg-white hover:bg-[#F3EFE6] text-slate-600")
                  }`}
                >
                  + {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={4}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a polite, professional response..."
            className={`w-full border rounded-xl p-3 text-xs outline-none ${
              t.input ||
              (isDark
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-white border-[#DCD5C9] text-[#102A34]")
            }`}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {review.category === "Rooms" && review.rating <= 2 && (
                <button
                  type="button"
                  disabled={review.housekeepingNotified}
                  onClick={onNotifyHousekeeping}
                  className={`h-9 px-3 rounded-xl text-xs font-semibold border cursor-pointer disabled:opacity-60 ${
                    isDark
                      ? "bg-amber-500/15 border-amber-400/30 text-amber-200"
                      : "bg-amber-50 border-amber-300 text-amber-800"
                  }`}
                >
                  {review.housekeepingNotified
                    ? "Housekeeping Notified"
                    : "Notify Housekeeping"}
                </button>
              )}

              {review.visibility !== "Reported" && (
                <button
                  type="button"
                  onClick={onOpenReport}
                  className={`h-9 px-3 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer ${
                    t.outlineBtn ||
                    (isDark
                      ? "border-white/15 text-slate-300 hover:bg-white/10"
                      : "border-[#DCD5C9] text-slate-600 hover:bg-[#F3EFE6]")
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report to Owner
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!replyText.trim()}
              className={`h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 ${
                t.primaryBtn ||
                "bg-[#C89B4B] hover:bg-[#B5893E] text-[#091217]"
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              {review.reply ? "Update Reply" : "Send Reply"}
            </button>
          </div>
        </form>

        {/* Feedback History */}
        <div className={`space-y-2 pt-3 border-t ${borderClass}`}>
          <p className={`font-semibold text-sm flex items-center gap-1.5 ${headingClass}`}>
            <History className="w-4 h-4 opacity-70" />
            Feedback History ({review.history?.length || 0})
          </p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {(review.history || []).map((entry) => (
              <div key={entry.id} className={`rounded-xl border p-2.5 ${insetClass}`}>
                <p className={`font-semibold ${headingClass}`}>{entry.action}</p>
                {entry.note && <p className={`mt-0.5 ${mutedClass}`}>{entry.note}</p>}
                <p className={`text-[11px] mt-0.5 ${mutedClass}`}>
                  {entry.by} · {entry.time}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
}

function ReportReviewModal({ review, onClose, onSubmit, isDark, t }) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState("");
  const mutedClass = t.muted || (isDark ? "text-slate-400" : "text-slate-500");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(reason, note.trim());
  };

  return (
    <ModalWrapper title="Report Review to Owner" onClose={onClose} t={t}>
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div
          className={`rounded-xl border p-3 flex items-start gap-2 ${
            isDark
              ? "bg-amber-500/10 border-amber-400/30 text-amber-200"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Front Desk staff cannot delete genuine negative reviews. Reporting hides this review (<strong>{review.id}</strong>) from customers and forwards it to the <strong>Owner</strong> for moderation.
          </p>
        </div>

        <div>
          <label className={`block font-medium mb-1 ${mutedClass}`}>Reason</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={`w-full h-9 px-3 rounded-xl border outline-none cursor-pointer ${
              t.input ||
              (isDark
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-white border-[#DCD5C9] text-[#102A34]")
            }`}
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={`block font-medium mb-1 ${mutedClass}`}>
            Note for Owner (optional)
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Explain why this review should be reviewed by the Owner..."
            className={`w-full border rounded-xl p-3 outline-none ${
              t.input ||
              (isDark
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-white border-[#DCD5C9] text-[#102A34]")
            }`}
          />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${
              t.outlineBtn ||
              (isDark
                ? "border-white/15 text-slate-300"
                : "border-[#DCD5C9] text-slate-600")
            }`}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            Forward to Owner
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}