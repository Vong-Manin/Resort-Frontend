"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  CheckCircle2,
  Pencil,
  PenLine,
  Send,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { resortApi } from "../../../lib/api";

/**
 * Full-screen modal displaying dynamic rating summary, filterable guest reviews
 * from MySQL (/api/reviews), and an authenticated "Write / Edit / Delete Review" flow.
 */
export function ReviewsModal({
  isOpen,
  onClose,
  onRequireAuth,
  currentUser = null,
  initialReviews = [],
  onReviewsChange,
  isDark,
}) {
  const [reviewFilter, setReviewFilter] = useState("All");
  const [reviews, setReviews] = useState(initialReviews);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserRole, setCurrentUserRole] = useState(null);

  // Create / Edit form state
  const [editingId, setEditingId] = useState(null);
  const [country, setCountry] = useState("Cambodia");
  const [suite, setSuite] = useState("Oceanfront Horizon Villa");
  const [category, setCategory] = useState("VIP Villas");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const commitReviews = useCallback(
    (nextList) => {
      setReviews(nextList);
      if (typeof onReviewsChange === "function") {
        onReviewsChange(nextList);
      }
    },
    [onReviewsChange],
  );

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await resortApi.getReviews();
      if (Array.isArray(data)) {
        setReviews(data);
      }
    } catch (err) {
      console.error("Failed to load reviews:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const syncAuthUser = useCallback(async () => {
    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("sb_token")
        : null;
    const hasUser = Boolean(currentUser);
    const signedIn = Boolean(token || hasUser);
    setIsSignedIn(signedIn);

    if (currentUser?.id != null) setCurrentUserId(Number(currentUser.id));
    if (currentUser?.role) setCurrentUserRole(String(currentUser.role));

    if (!signedIn) {
      setShowForm(false);
      setCurrentUserId(null);
      setCurrentUserRole(null);
      return;
    }

    if (!token) return;

    try {
      const me = await resortApi.me?.();
      const userObj = me?.user || me?.data || me;
      if (userObj?.id != null) setCurrentUserId(Number(userObj.id));
      if (userObj?.role) setCurrentUserRole(String(userObj.role));
    } catch {
      // Keep currentUser/token fallback if /auth/me isn't available
    }
  }, [currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    syncAuthUser();
    if (Array.isArray(initialReviews) && initialReviews.length > 0) {
      setReviews(initialReviews);
    }
    fetchReviews();
  }, [isOpen, syncAuthUser, fetchReviews, initialReviews]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setEditingId(null);
    setCountry("Cambodia");
    setSuite("Oceanfront Horizon Villa");
    setCategory("VIP Villas");
    setRating(5);
    setQuote("");
    setErrorMsg("");
  };

  const openSignInOrRegister = () => {
    setShowForm(false);
    onClose();
    if (typeof onRequireAuth === "function") {
      onRequireAuth();
    }
  };

  const handleWriteReviewClick = () => {
    if (!isSignedIn) {
      openSignInOrRegister();
      return;
    }
    if (showForm) {
      resetForm();
      setShowForm(false);
    } else {
      resetForm();
      setShowForm(true);
    }
  };

  const startEditReview = (rev) => {
    if (!isSignedIn) {
      openSignInOrRegister();
      return;
    }

    const primaryCategory = Array.isArray(rev.categories)
      ? rev.categories[0]
      : rev.category;
    const safeCategory = [
      "VIP Villas",
      "Signature Suites",
      "Dining & Spa",
    ].includes(primaryCategory)
      ? primaryCategory
      : "VIP Villas";

    setEditingId(rev.id);
    setCountry(rev.country || "Cambodia");
    setSuite(rev.suite || "Oceanfront Horizon Villa");
    setCategory(safeCategory);
    setRating(Number(rev.rating) || 5);
    setQuote(rev.quote || "");
    setErrorMsg("");
    setShowForm(true);
  };

  const canManageReview = (rev) => {
    if (!isSignedIn) return false;
    if (
      ["admin", "owner"].includes(String(currentUserRole || "").toLowerCase())
    ) {
      return true;
    }
    return (
      currentUserId != null && Number(rev.user_id) === Number(currentUserId)
    );
  };

  const totalCount = reviews.length;
  const avgRating = totalCount
    ? (
        reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
        totalCount
      ).toFixed(2)
    : "0.00";

  const filteredModalReviews =
    reviewFilter === "All"
      ? reviews
      : reviews.filter((r) => r.categories?.includes(reviewFilter));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSignedIn) {
      openSignInOrRegister();
      return;
    }
    if (!quote.trim()) return;

    setSubmitting(true);
    setErrorMsg("");
    const payload = {
      country: country.trim() || "Cambodia",
      suite,
      category,
      rating,
      quote: quote.trim(),
    };

    try {
      let nextList = reviews;
      if (editingId != null) {
        const updated = await resortApi.updateReview(editingId, payload);
        nextList = reviews.map((r) => (r.id === editingId ? updated : r));
      } else {
        const created = await resortApi.createReview(payload);
        nextList = [created, ...reviews];
      }

      commitReviews(nextList);
      window.dispatchEvent(new Event("sbr-reviews-updated"));
      resetForm();
      setShowForm(false);
      setReviewFilter("All");
    } catch (err) {
      setErrorMsg(
        err?.message || "Unable to save review. Please sign in again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (rev) => {
    if (!rev?.id) return;
    if (!isSignedIn) {
      openSignInOrRegister();
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );
    if (!confirmed) return;

    setDeletingId(rev.id);
    setErrorMsg("");
    try {
      await resortApi.deleteReview(rev.id);
      const nextList = reviews.filter((r) => r.id !== rev.id);
      commitReviews(nextList);
      if (editingId === rev.id) {
        resetForm();
        setShowForm(false);
      }
      window.dispatchEvent(new Event("sbr-reviews-updated"));
    } catch (err) {
      setErrorMsg(err?.message || "Unable to delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-3xl w-full max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
          isDark
            ? "bg-[#111c21] border-white/15 text-slate-100"
            : "bg-white border-stone-200 text-[#182026]"
        }`}
      >
        {/* Modal Header */}
        <div
          className={`px-4 sm:px-6 py-4 sm:py-5 border-b flex items-start justify-between gap-4 shrink-0 ${
            isDark ? "border-white/10" : "border-stone-200/80"
          }`}
        >
          <div>
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C89B4B]">
              Verified Guest Feedback
            </span>
            <h3 className="font-luxury text-xl sm:text-3xl font-normal mt-0.5">
              Guest Impressions · Sea Breeze Resort
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleWriteReviewClick}
              className="h-9 px-3.5 rounded-full bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>{showForm ? "Close Form" : "Write a Review"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close reviews modal"
              className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                isDark
                  ? "hover:bg-white/10 text-slate-300"
                  : "hover:bg-stone-100 text-slate-600"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Inline Write / Edit Review Form (Signed-in users only) */}
        {showForm && isSignedIn && (
          <div
            className={`px-4 sm:px-6 py-4 border-b shrink-0 ${
              isDark
                ? "bg-[#0b1215] border-white/10"
                : "bg-[#FAF8F5] border-stone-200/80"
            }`}
          >
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#C89B4B]">
                  {editingId != null
                    ? "Edit Your Review"
                    : "Share Your Stay Experience"}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= rating
                            ? "fill-[#C89B4B] text-[#C89B4B]"
                            : "text-slate-400/50"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {errorMsg && (
                <div className="text-xs text-rose-500 font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="City, Country (e.g. Phnom Penh, Cambodia)"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={`h-9 px-3 rounded-xl border text-xs ${
                    isDark
                      ? "bg-[#111c21] border-white/15 text-white"
                      : "bg-white border-stone-200 text-[#182026]"
                  }`}
                />
                <select
                  value={category}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCategory(val);
                    if (val === "VIP Villas")
                      setSuite("Oceanfront Horizon Villa");
                    else if (val === "Signature Suites")
                      setSuite("Sea Breeze Terrace Suite");
                    else setSuite("Coastal Dining & Spa");
                  }}
                  className={`h-9 px-3 rounded-xl border text-xs ${
                    isDark
                      ? "bg-[#111c21] border-white/15 text-white"
                      : "bg-white border-stone-200 text-[#182026]"
                  }`}
                >
                  <option value="VIP Villas">VIP Villas</option>
                  <option value="Signature Suites">Signature Suites</option>
                  <option value="Dining & Spa">Dining &amp; Spa</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Write a short impression of your stay... *"
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  className={`flex-1 h-9 px-3 rounded-xl border text-xs ${
                    isDark
                      ? "bg-[#111c21] border-white/15 text-white"
                      : "bg-white border-stone-200 text-[#182026]"
                  }`}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {submitting
                      ? "Saving..."
                      : editingId != null
                        ? "Update Review"
                        : "Submit Review"}
                  </span>
                </button>
                {editingId != null && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setShowForm(false);
                    }}
                    className="h-9 px-3 rounded-xl border border-stone-300 dark:border-white/15 text-xs font-bold cursor-pointer shrink-0"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Rating Summary Bars */}
        <div
          className={`px-4 sm:px-6 py-4 sm:py-5 border-b grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-center shrink-0 ${
            isDark
              ? "bg-[#0b1215]/70 border-white/10"
              : "bg-[#FAF8F5] border-stone-200/80"
          }`}
        >
          <div className="sm:col-span-4 text-center sm:text-left">
            <div className="inline-flex items-baseline gap-2">
              <span className="font-luxury text-4xl sm:text-5xl font-normal text-[#C89B4B] font-mono-code">
                {avgRating}
              </span>
              <Star className="w-5 h-5 sm:w-6 sm:h-6 fill-[#C89B4B] text-[#C89B4B]" />
            </div>
            <div className="text-xs font-semibold opacity-75 mt-1">
              Based on {totalCount} verified guest stays
            </div>
          </div>
          <div className="sm:col-span-8 grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-2.5">
            {[
              { label: "Hospitality", score: 4.98 },
              { label: "Architecture", score: 4.97 },
              { label: "Dining", score: 4.95 },
              { label: "Location", score: 4.96 },
            ].map((cat) => (
              <div key={cat.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold opacity-80">{cat.label}</span>
                  <span className="font-mono-code font-bold text-[#C89B4B]">
                    {cat.score.toFixed(2)}
                  </span>
                </div>
                <div
                  className={`h-1.5 rounded-full overflow-hidden ${
                    isDark ? "bg-white/10" : "bg-stone-200"
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#c9a96e] to-[#e5c17b]"
                    style={{ width: `${(cat.score / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          className={`px-4 sm:px-6 py-3 border-b flex flex-wrap gap-2 shrink-0 ${
            isDark ? "border-white/10" : "border-stone-200/80"
          }`}
        >
          {["All", "VIP Villas", "Signature Suites", "Dining & Spa"].map(
            (pill) => (
              <button
                key={pill}
                type="button"
                onClick={() => setReviewFilter(pill)}
                className={`h-8 px-3 sm:px-3.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  reviewFilter === pill
                    ? "bg-[#C89B4B] text-[#091217] border-[#C89B4B]"
                    : isDark
                      ? "bg-[#0b1215] border-white/15 text-slate-300 hover:border-[#C89B4B]"
                      : "bg-white border-stone-200 text-[#182026] hover:border-[#C89B4B]"
                }`}
              >
                {pill}
              </button>
            ),
          )}
        </div>

        {/* Scrollable Reviews List */}
        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-3.5 sm:space-y-4">
          {loading ? (
            <div className="text-center py-8 text-xs opacity-70">
              Loading guest reviews...
            </div>
          ) : filteredModalReviews.length === 0 ? (
            <div className="text-center py-8 text-xs opacity-70">
              No reviews in this category yet.
            </div>
          ) : (
            filteredModalReviews.map((rev) => (
              <div
                key={rev.id}
                className={`relative p-4 sm:p-5 rounded-2xl border space-y-3 ${
                  isDark
                    ? "bg-[#0b1215] border-white/[0.08]"
                    : "bg-[#FAF8F5] border-stone-200/80"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    {rev.avatar ? (
                      <img
                        src={rev.avatar}
                        alt={rev.author}
                        className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#C89B4B]/40"
                      />
                    ) : (
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono-code shrink-0 ${
                          isDark
                            ? "bg-[#C89B4B]/20 text-[#E5C17B]"
                            : "bg-[#102A34] text-[#F1D399]"
                        }`}
                      >
                        {rev.initials}
                      </div>
                    )}
                    <div className="text-xs min-w-0">
                      <div className="font-bold text-sm truncate">
                        {rev.author}{" "}
                        <span className="font-normal opacity-65">
                          · {rev.country}
                        </span>
                      </div>
                      <div className="opacity-70 truncate">
                        {rev.suite} · {rev.date}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5 text-[#C89B4B]">
                      {Array.from({ length: Number(rev.rating) || 5 }).map(
                        (_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5 fill-[#C89B4B]"
                          />
                        ),
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        isDark
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-emerald-50 text-emerald-800 border border-emerald-200/70"
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" /> Verified Stay
                    </span>
                    {canManageReview(rev) && (
                      <div className="flex items-center gap-1 ml-1">
                        <button
                          type="button"
                          onClick={() => startEditReview(rev)}
                          aria-label="Edit review"
                          className="p-1.5 rounded-lg hover:bg-amber-500/15 text-[#C89B4B] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === rev.id}
                          onClick={() => handleDeleteReview(rev)}
                          aria-label="Delete review"
                          className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-sm leading-relaxed opacity-90">
                  “{rev.quote}”
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
