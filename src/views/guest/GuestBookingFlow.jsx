"use client";

/**
 * src/views/guest/GuestBookingFlow.jsx
 * --------------------------------------------------------------------------
 * Reviewer Overview:
 * Four-step guest reservation wizard — Editorial Open (Sea Breeze Resort):
 *   01. Dates & Suite   02. Experiences   03. Guest Details   04. Review & Confirm
 *
 * Key Safety & Data Guarantees:
 *   - Uses live `room.status` and `room.bookedDates` from Laravel in Step 1 so
 *     conflicts (Maintenance, Dirty today, or overlapping stays) block progress
 *     before guests reach guest details or final confirmation.
 *   - Initializes `guestPhone` from the user's real profile (`""` if absent)
 *     instead of a hardcoded phone number.
 *   - Maps MySQL `total_amount` cleanly into the confirmation voucher.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Minus,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { getAvailabilityInfo, resortApi } from "../../lib/api";
import {
  RESORT_TODAY_ISO,
  addDaysIso,
  calculateNights,
  formatMoney,
  formatShortDate,
  parseIsoDate,
  printOfficialReceipt,
  resolveImg,
} from "../../utils/helpers";
import { LuxuryTierBadge } from "../../components/common/UIPrimitives";
import { LuxuryReceiptVoucher } from "../../components/common/LuxuryReceiptVoucher";

// === SECTION 2: CONSTANTS & HELPERS ===

// Static wizard step definitions for the top progress bar (desktop & mobile)
const BOOKING_STEPS = [
  { n: 1, code: "01", label: "Dates & Suite" },
  { n: 2, code: "02", label: "Experiences" },
  { n: 3, code: "03", label: "Guest Details" },
  { n: 4, code: "04", label: "Review & Confirm" },
];

// Static chapter tabs used to organize optional add-ons inside Step 2
const EXPERIENCE_CHAPTERS = [
  { id: "all", label: "All Chapters" },
  { id: "dining", label: "Dining & Drinks" },
  { id: "spa", label: "Spa & Wellness" },
  { id: "excursions", label: "Excursions & Transfers" },
];

// Keeps each Step 2 spread balanced in a 2-column grid (3 rows x 2 columns)
const ITEMS_PER_BOOK_PAGE = 6;

/**
 * Classifies a backend service record into one of the 3 editorial book chapters
 * using keyword matching across category, unit type, and name.
 * Why: Keeps Step 2 browsable even when database categories vary slightly.
 */
function classifyExperienceChapter(srv) {
  const raw = `${srv?.category || ""} ${srv?.unit_type || ""} ${srv?.name || ""}`.toLowerCase();
  if (
    raw.includes("transfer") ||
    raw.includes("chauffeur") ||
    raw.includes("yacht") ||
    raw.includes("speedboat") ||
    raw.includes("tender") ||
    raw.includes("tour") ||
    raw.includes("hike") ||
    raw.includes("snorkel") ||
    raw.includes("sail") ||
    raw.includes("walk") ||
    raw.includes("excursion")
  ) {
    return "excursions";
  }
  if (
    raw.includes("spa") ||
    raw.includes("yoga") ||
    raw.includes("sound bath") ||
    raw.includes("body glow") ||
    raw.includes("facial") ||
    raw.includes("hydrotherapy") ||
    raw.includes("wellness") ||
    raw.includes("stretch") ||
    raw.includes("yin")
  ) {
    return "spa";
  }
  return "dining";
}

// Formats YYYY-MM-DD into a full readable date label (e.g., "Thu, Dec 31, 2026")
function formatFullDate(iso) {
  const dt = parseIsoDate(iso);
  if (!dt) return "Select date";
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Formats a compact stay range for the sticky summary sidebar (e.g., "Dec 31 – Jan 2")
function formatCompactRange(checkInIso, checkOutIso) {
  const start = parseIsoDate(checkInIso);
  const end = parseIsoDate(checkOutIso);
  if (!start || !end) return "";
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

// Shows a free-cancellation cutoff 2 days prior to check-in when still in the future
function getCancellationCopy(checkInIso) {
  const cutoffIso = addDaysIso(checkInIso, -2);
  if (cutoffIso && cutoffIso > RESORT_TODAY_ISO) {
    return `Free cancellation until ${formatShortDate(cutoffIso)}`;
  }
  return "Flexible pay-at-resort reservation";
}

// Safely resolves the lead cover image URL for a room regardless of payload shape
function getRoomImage(rm) {
  const first = Array.isArray(rm?.gallery) ? rm.gallery[0] : null;
  const raw =
    typeof first === "string"
      ? first
      : first?.url || rm?.image || rm?.thumbnail || null;
  return resolveImg(raw);
}

// Safely resolves an optional experience thumbnail URL from backend service fields
function getServiceImage(srv) {
  const raw = srv?.image || srv?.photo || srv?.thumbnail || null;
  return resolveImg(raw);
}

// === SECTION 3: MAIN BOOKING FLOW COMPONENT ===
export function GuestBookingFlow({
  rooms = [],
  services = [],
  initialRoom,
  searchCriteria = null,
  currentUser,
  isDark = false,
  currency = "USD",
  onInspectRoom,
  onComplete,
  onCancel,
}) {
  // Derive initial room, maximum allowed guests, and pre-filled guest count
  const defaultRoom = initialRoom || rooms[0];
  const initialCapacity = Math.max(1, Number(defaultRoom?.capacity) || 2);
  const initialGuests = searchCriteria
    ? (Number(searchCriteria.adults) || 0) +
      (Number(searchCriteria.children) || 0)
    : 2;

  // --- Wizard & Suite State ---
  const [step, setStep] = useState(1);
  const [room, setRoom] = useState(defaultRoom);
  const [pickerOpen, setPickerOpen] = useState(false);

  // --- Stay Dates & Guest Count State (clamped to current suite capacity) ---
  const [checkIn, setCheckIn] = useState(
    searchCriteria?.checkIn || RESORT_TODAY_ISO,
  );
  const [checkOut, setCheckOut] = useState(
    searchCriteria?.checkOut || addDaysIso(RESORT_TODAY_ISO, 2),
  );
  const [guests, setGuests] = useState(
    Math.max(1, Math.min(initialGuests || 2, initialCapacity)),
  );

  // --- Step 2 Experience Book State (selected IDs, chapter tab, search, page) ---
  const [selectedSrvs, setSelectedSrvs] = useState([]);
  const [activeChapter, setActiveChapter] = useState("all");
  const [expSearch, setExpSearch] = useState("");
  const [bookPage, setBookPage] = useState(1);

  // --- Step 3 Guest Contact & Submission State ---
  // Pre-fills from the authenticated user only; leaves phone empty if unset
  // so no hardcoded mock phone number ever enters MySQL.
  const [guestName, setGuestName] = useState(currentUser?.name || "");
  const [guestEmail, setGuestEmail] = useState(currentUser?.email || "");
  const [guestPhone, setGuestPhone] = useState(currentUser?.phone || "");
  const [paymentMethod, setPaymentMethod] = useState("Pay at Resort");
  const [specialRequest, setSpecialRequest] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Request lifecycle & post-confirmation voucher record
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmed, setConfirmed] = useState(null);

  // Refs for scroll-to-wizard-top on step changes and programmatic native date pickers
  const topRef = useRef(null);
  const checkInRef = useRef(null);
  const checkOutRef = useRef(null);

  // Close the "Choose Your Suite" modal when pressing Escape
  useEffect(() => {
    if (!pickerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setPickerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickerOpen]);

  // Reset pagination to page 1 whenever chapter filter or search query changes
  // so the user never lands on an empty high page number after narrowing results.
  useEffect(() => {
    setBookPage(1);
  }, [activeChapter, expSearch]);

  // Exclude deactivated services before counting or filtering chapters
  const activeServices = useMemo(
    () => services.filter((s) => s && s.active !== false),
    [services],
  );

  // Pre-compute badge counts for every chapter tab in a single pass
  const chapterCounts = useMemo(() => {
    const counts = { all: activeServices.length, dining: 0, spa: 0, excursions: 0 };
    for (const s of activeServices) {
      const ch = classifyExperienceChapter(s);
      counts[ch] = (counts[ch] || 0) + 1;
    }
    return counts;
  }, [activeServices]);

  // Filter experiences by selected chapter and free-text query across key fields
  const filteredExperiences = useMemo(() => {
    const q = expSearch.trim().toLowerCase();
    return activeServices.filter((s) => {
      const matchesChapter =
        activeChapter === "all" || classifyExperienceChapter(s) === activeChapter;
      if (!matchesChapter) return false;
      if (!q) return true;
      return (
        String(s.name || "").toLowerCase().includes(q) ||
        String(s.category || "").toLowerCase().includes(q) ||
        String(s.duration || "").toLowerCase().includes(q)
      );
    });
  }, [activeServices, activeChapter, expSearch]);

  // Slice filtered items into fixed-size spreads for Step 2 pagination
  const totalBookPages = Math.max(
    1,
    Math.ceil(filteredExperiences.length / ITEMS_PER_BOOK_PAGE),
  );
  const safeBookPage = Math.min(bookPage, totalBookPages);
  const paginatedExperiences = useMemo(() => {
    const start = (safeBookPage - 1) * ITEMS_PER_BOOK_PAGE;
    return filteredExperiences.slice(start, start + ITEMS_PER_BOOK_PAGE);
  }, [filteredExperiences, safeBookPage]);

  /**
   * Real-time availability guard for Step 1.
   * Why: Prevents guests from filling out Steps 2–4 only to fail at MySQL insert.
   * Overlap uses a half-open interval (`bookedStart < reqEnd && bookedEnd > reqStart`)
   * so same-day checkout -> new check-in turnover remains allowed.
   */
  const dateConflictMessage = useMemo(() => {
    if (!room) return "";
    if (room.status === "Maintenance") {
      return "This suite is currently under maintenance and cannot be booked.";
    }
    if (room.status === "Dirty" && checkIn === RESORT_TODAY_ISO) {
      return "This suite is currently being cleaned and is not ready for check-in today. Please choose tomorrow or a later date.";
    }
    const bookedList = Array.isArray(room.bookedDates) ? room.bookedDates : [];
    const conflict = bookedList.find(
      (b) => b.check_in < checkOut && b.check_out > checkIn,
    );
    if (conflict) {
      return `Already booked from ${formatShortDate(conflict.check_in)} to ${formatShortDate(conflict.check_out)}. Please select different dates.`;
    }
    return "";
  }, [room, checkIn, checkOut]);

  // Guard clause if the user navigates to booking with no loaded rooms
  if (!room) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-28 pb-20 text-center space-y-4">
        <h2 className="font-luxury text-3xl font-semibold">
          No suite selected
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="h-11 px-6 rounded-xl bg-[#102A34] text-white text-sm font-semibold cursor-pointer"
        >
          Browse Suites
        </button>
      </div>
    );
  }

  // --- Derived Pricing Breakdown (10% Coastal VAT applied on suite + add-ons) ---
  const maxGuests = Math.max(1, Number(room.capacity) || 2);
  const nights = calculateNights(checkIn, checkOut);
  const roomPrice = Number(room.price) || 0;
  const roomSubtotal = roomPrice * nights;

  const srvObjs = services.filter((s) => selectedSrvs.includes(s.id));
  const experiencesTotal = srvObjs.reduce(
    (sum, s) => sum + (Number(s?.price) || 0),
    0,
  );
  const subtotal = roomSubtotal + experiencesTotal;
  const vat = subtotal * 0.1;
  const total = subtotal + vat;

  const activeStepMeta =
    BOOKING_STEPS.find((s) => s.n === step) || BOOKING_STEPS[0];
  const roomImgUrl = getRoomImage(room);
  const cancellationCopy = getCancellationCopy(checkIn);

  // --- Shared theme tokens (light / dark editorial surface palette) ---
  const hairline = isDark ? "border-white/10" : "border-[#E3DCD0]";
  const mutedText = isDark ? "text-slate-400" : "text-[#5E6C72]";
  const goldText = isDark ? "text-[#DEC083]" : "text-[#9A7430]";
  const primaryText = isDark ? "text-[#F3EDE2]" : "text-[#102A34]";
  const cardSurface = isDark
    ? "bg-[#111C21] border-white/10"
    : "bg-white border-[#E5DDD0] shadow-[0_8px_28px_rgba(16,42,52,0.04)]";

  const inputCls = (hasError = false) =>
    `w-full h-11 px-3.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#C89B4B]/40 ${
      hasError
        ? "border-rose-500/80"
        : isDark
          ? "bg-[#0D171B] border-white/15 text-slate-100 placeholder:text-slate-500"
          : "bg-[#FAF8F5] border-[#DDD5C7] text-[#102A34] placeholder:text-slate-400"
    }`;

  // --- Step navigation & form handlers ---
  const goToStep = (nextStep) => {
    setStep(nextStep);
    if (typeof window !== "undefined" && topRef.current) {
      topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Keeps check-out at least 1 night after check-in whenever check-in advances
  const handleCheckInChange = (e) => {
    const nextIn = e.target.value;
    if (!nextIn || !parseIsoDate(nextIn)) return;
    setCheckIn(nextIn);
    if (!checkOut || checkOut <= nextIn) {
      setCheckOut(addDaysIso(nextIn, 1));
    }
  };

  const handleCheckOutChange = (e) => {
    const nextOut = e.target.value;
    if (!nextOut || !parseIsoDate(nextOut)) return;
    setCheckOut(nextOut <= checkIn ? addDaysIso(checkIn, 1) : nextOut);
  };

  // Triggers the native browser date picker when clicking anywhere on the date card
  const openDatePicker = (inputRef) => {
    try {
      inputRef.current?.showPicker?.();
    } catch {
      inputRef.current?.focus();
    }
  };

  const toggleService = (serviceId) => {
    setSelectedSrvs((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  };

  // Validates required primary guest contact fields before entering Step 4 Review
  const validateGuestDetails = () => {
    const errors = {};
    if (!guestName.trim()) {
      errors.name = "Please enter the primary guest's full name.";
    }
    if (
      !guestEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())
    ) {
      errors.email = "Please enter a valid email address for your voucher.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Submits the reservation to Laravel (`POST /api/reservations`) and normalizes
   * the saved response into the voucher format consumed by LuxuryReceiptVoucher
   * and GuestAccount -> My Stays.
   */
  const confirmBooking = async () => {
    if (submitting) return; // Guard against accidental double-clicks
    setSubmitting(true);
    setSubmitError("");

    // Combine selected optional experiences and guest notes for staff visibility
    const noteParts = [];
    if (srvObjs.length > 0) {
      noteParts.push(
        `Optional experiences: ${srvObjs.map((s) => s.name).join(", ")}`,
      );
    }
    if (specialRequest.trim()) {
      noteParts.push(`Special request: ${specialRequest.trim()}`);
    }

    try {
      const res = await resortApi.createReservation({
        room_id: room.id,
        guest_name: guestName.trim() || currentUser?.name || "Resort Guest",
        guest_email: guestEmail.trim() || currentUser?.email || null,
        guest_phone: guestPhone.trim() || null,
        check_in: checkIn,
        check_out: checkOut,
        guests,
        payment_method: paymentMethod,
        notes: noteParts.length > 0 ? noteParts.join(" | ") : null,
      });

      const saved = res?.data || {};
      const newRes = {
        id: saved.booking_code || `SBR-${saved.id}`,
        dbId: saved.id,
        guestName: saved.guest_name || guestName || "Resort Guest",
        guestEmail: saved.guest_email || guestEmail,
        guestPhone: saved.guest_phone || guestPhone,
        roomId: saved.room_id || room.id,
        roomNumber: room.number || room.code,
        roomName: room.name,
        category: room.category,
        checkIn: saved.check_in || checkIn,
        checkOut: saved.check_out || checkOut,
        nights: saved.nights || nights,
        guests: saved.guests || guests,
        services: srvObjs.map((s) => s.name),
        // Read backend `total_amount` first so voucher matches the MySQL row exactly
        total: Number(saved.total_amount ?? saved.total ?? total),
        status: saved.status || "Confirmed",
        paymentStatus:
          saved.payment_status ||
          (paymentMethod === "Pay at Resort" ? "Unpaid" : "Pending"),
        paymentMethod: saved.payment_method || paymentMethod,
      };

      setConfirmed(newRes);
      await onComplete?.(newRes);
    } catch (err) {
      setSubmitError(
        err.message || "Could not complete your reservation. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Single dispatcher for the active step's primary CTA button
  const handlePrimaryAction = () => {
    if (step === 1) {
      // Block progression when selected dates overlap or suite is unavailable
      if (dateConflictMessage) return;
      return goToStep(2);
    }
    if (step === 2) return goToStep(3);
    if (step === 3) {
      if (!validateGuestDetails()) return;
      setSubmitError("");
      return goToStep(4);
    }
    if (step === 4) confirmBooking();
  };

  // Contextual button text per wizard step
  const primaryCtaLabel =
    step === 1
      ? "Continue to Experiences"
      : step === 2
        ? selectedSrvs.length > 0
          ? `Continue with ${selectedSrvs.length} Selected`
          : "Continue to Guest Details"
        : step === 3
          ? "Review Reservation"
          : submitting
            ? "Confirming..."
            : "Confirm Reservation";

  // === SECTION 4: INSTANT CONFIRMATION VIEW ===
  // Rendered after a successful POST /api/reservations response.
  if (confirmed) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-24 sm:pb-16 space-y-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div
            className={`text-xs font-semibold uppercase tracking-[0.2em] ${goldText}`}
          >
            Instant Confirmation
          </div>
          <h1
            className={`font-luxury text-3xl sm:text-4xl font-semibold leading-tight ${primaryText}`}
          >
            We look forward to welcoming you, {confirmed.guestName}.
          </h1>
          <p className={`text-sm ${mutedText}`}>
            Your voucher and check-in details are ready below.
          </p>
        </div>

        {/* Printable official booking voucher with QR code */}
        <LuxuryReceiptVoucher
          reservation={confirmed}
          room={room}
          isDark={isDark}
          currency={currency}
        />

        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            onClick={() => printOfficialReceipt(confirmed, currency)}
            className={`w-full sm:w-auto h-11 px-6 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              isDark
                ? "bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217]"
                : "bg-[#102A34] hover:bg-[#19404F] text-[#FAF8F5]"
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Print Official Voucher</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={`w-full sm:w-auto h-11 px-6 rounded-xl border text-sm font-semibold cursor-pointer transition-colors ${
              isDark
                ? "border-white/15 hover:bg-white/10"
                : "border-[#D8CFC0] hover:bg-[#EFE9DE]"
            }`}
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  // === SECTION 5: EDITORIAL OPEN BOOKING WIZARD ===
  return (
    <div
      ref={topRef}
      className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-24 sm:pb-16 space-y-8 sm:space-y-10 scroll-mt-32"
    >
      {/* --- 5A. Minimalist Hairline Stepper (01–04) --- */}
      {/* Users can jump back to completed steps only, preventing skipped validation */}
      <div className={`border-b ${hairline}`}>
        {/* Mobile compact progress bar */}
        <div className="sm:hidden pb-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2 min-w-0">
              <span className={`text-xs font-semibold tabular-nums ${goldText}`}>
                {activeStepMeta.code} / 04
              </span>
              <span className={`text-sm font-semibold truncate ${primaryText}`}>
                {activeStepMeta.label}
              </span>
            </div>
            {step > 1 && (
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                className={`text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer ${mutedText}`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {BOOKING_STEPS.map((s) => (
              <button
                key={s.n}
                type="button"
                aria-label={`Step ${s.n}: ${s.label}`}
                disabled={s.n >= step}
                onClick={() => s.n < step && goToStep(s.n)}
                className={`h-[3px] rounded-full transition-colors ${
                  s.n <= step
                    ? isDark
                      ? "bg-[#C89B4B]"
                      : "bg-[#102A34]"
                    : isDark
                      ? "bg-white/15"
                      : "bg-[#DDD5C7]"
                } ${s.n < step ? "cursor-pointer" : "cursor-default"}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop 4-column horizontal stepper */}
        <nav
          aria-label="Reservation Progress"
          className="hidden sm:grid sm:grid-cols-4 gap-6"
        >
          {BOOKING_STEPS.map((s) => {
            const isActive = step === s.n;
            const isCompleted = step > s.n;
            return (
              <button
                key={s.n}
                type="button"
                disabled={!isCompleted}
                onClick={() => isCompleted && goToStep(s.n)}
                className={`relative pb-4 text-left flex items-center gap-2.5 transition-colors ${
                  isCompleted ? "cursor-pointer" : "cursor-default"
                } ${
                  isActive
                    ? primaryText
                    : isCompleted
                      ? isDark
                        ? "text-slate-300 hover:text-white"
                        : "text-[#384A52] hover:text-[#102A34]"
                      : `${mutedText} opacity-65`
                }`}
              >
                <span
                  className={`text-xs font-semibold tabular-nums inline-flex items-center justify-center ${
                    isActive || isCompleted ? goldText : ""
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    s.code
                  )}
                </span>
                <span
                  className={`text-sm whitespace-nowrap ${
                    isActive ? "font-semibold" : "font-medium"
                  }`}
                >
                  {s.label}
                </span>

                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-px h-[2px] ${
                      isDark ? "bg-[#C89B4B]" : "bg-[#102A34]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* --- 5B. Main Two-Column Editorial Layout (Left: Active Step | Right: Summary) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
        {/* Left Column: Active wizard step content */}
        <div className="lg:col-span-8 min-w-0 space-y-6">
          {/* STEP 1: DATES, GUEST COUNT & SELECTED SUITE */}
          {step === 1 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1
                  className={`font-luxury text-3xl sm:text-[36px] font-semibold leading-tight ${primaryText}`}
                >
                  Selected Suite &amp; Stay Dates
                </h1>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className={`h-9 px-4 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    isDark
                      ? "border-[#DEC083]/50 text-[#DEC083] hover:bg-[#DEC083]/10"
                      : "border-[#C89B4B]/70 text-[#8F6B29] hover:bg-[#C89B4B]/10"
                  }`}
                >
                  Change Suite
                </button>
              </div>

              {/* Selected Suite Preview Card */}
              <div className={`rounded-2xl border p-5 sm:p-6 ${cardSurface}`}>
                <div className="flex flex-col md:flex-row gap-5 md:gap-6 items-start md:items-center">
                  <button
                    type="button"
                    onClick={() => onInspectRoom?.(room)}
                    className="group relative w-full md:w-[300px] shrink-0 overflow-hidden rounded-xl aspect-[16/10] cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B4B]/60"
                  >
                    {roomImgUrl ? (
                      <img
                        src={roomImgUrl}
                        alt={room.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className={`w-full h-full flex items-center justify-center text-xs ${
                          isDark ? "bg-[#0D171B]" : "bg-[#EFE9DE]"
                        } ${mutedText}`}
                      >
                        Suite Preview Unavailable
                      </div>
                    )}
                  </button>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <LuxuryTierBadge tier={room.tier} label={room.badge} />
                    <h2
                      onClick={() => onInspectRoom?.(room)}
                      className={`font-luxury text-2xl sm:text-[26px] font-semibold leading-snug cursor-pointer hover:text-[#C89B4B] transition-colors ${primaryText}`}
                    >
                      {room.name}
                    </h2>
                    <div
                      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px] ${mutedText}`}
                    >
                      {room.size && <span>{room.size} m²</span>}
                      {room.size && <span aria-hidden="true">·</span>}
                      {room.bed && <span>{room.bed}</span>}
                      {room.bed && <span aria-hidden="true">·</span>}
                      <span>Max {maxGuests} Guests</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>{cancellationCopy}</span>
                    </div>
                    <div className="pt-1 flex items-baseline gap-1.5">
                      <span
                        className={`text-xl sm:text-2xl font-bold tabular-nums ${primaryText}`}
                      >
                        {formatMoney(roomPrice, currency)}
                      </span>
                      <span className={`text-xs ${mutedText}`}>/ night</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Check-in / Check-out / Guest Count Selector & Conflict Guard */}
              <div className={`rounded-2xl border overflow-hidden ${cardSurface}`}>
                <div
                  className={`grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x ${
                    isDark ? "divide-white/10" : "divide-[#E5DDD0]"
                  }`}
                >
                  <div className="md:col-span-8 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Invisible native date input overlaid so entire block is clickable */}
                    <div
                      onClick={() => openDatePicker(checkInRef)}
                      className="relative flex-1 min-w-0 cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold uppercase tracking-[0.16em] ${goldText}`}
                        >
                          Check-In
                        </span>
                        <Calendar className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div
                        className={`mt-1.5 text-base font-semibold tabular-nums ${primaryText}`}
                      >
                        {formatFullDate(checkIn)}
                      </div>
                      <div
                        className={`mt-1 text-xs inline-flex items-center gap-1 ${mutedText}`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>From 2:00 PM</span>
                      </div>
                      <input
                        ref={checkInRef}
                        type="date"
                        aria-label="Check-in date"
                        value={checkIn}
                        min={RESORT_TODAY_ISO}
                        onChange={handleCheckInChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>

                    <span
                      className={`self-center px-3 py-1 rounded-full text-xs font-semibold tabular-nums shrink-0 ${
                        isDark
                          ? "bg-[#C89B4B]/20 text-[#DEC083]"
                          : "bg-[#F3ECE0] text-[#8F6B29]"
                      }`}
                    >
                      {nights} night{nights > 1 ? "s" : ""}
                    </span>

                    <div
                      onClick={() => openDatePicker(checkOutRef)}
                      className="relative flex-1 min-w-0 cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold uppercase tracking-[0.16em] ${goldText}`}
                        >
                          Check-Out
                        </span>
                        <Calendar className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div
                        className={`mt-1.5 text-base font-semibold tabular-nums ${primaryText}`}
                      >
                        {formatFullDate(checkOut)}
                      </div>
                      <div
                        className={`mt-1 text-xs inline-flex items-center gap-1 ${mutedText}`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Until 12:00 PM</span>
                      </div>
                      <input
                        ref={checkOutRef}
                        type="date"
                        aria-label="Check-out date"
                        value={checkOut}
                        min={addDaysIso(checkIn, 1)}
                        onChange={handleCheckOutChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Guest Stepper (bounded between 1 and suite `maxGuests`) */}
                  <div className="md:col-span-4 p-5 sm:p-6 flex flex-col justify-center">
                    <div
                      className={`text-[11px] font-bold uppercase tracking-[0.16em] ${goldText}`}
                    >
                      Guests
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-label="Decrease guests"
                        disabled={guests <= 1}
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                        className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                          guests <= 1
                            ? "opacity-30 cursor-not-allowed"
                            : "cursor-pointer hover:border-[#C89B4B]"
                        } ${
                          isDark
                            ? "border-white/20 text-slate-200"
                            : "border-[#D5CCB9] text-[#102A34]"
                        }`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <span
                        className={`text-sm sm:text-[15px] font-semibold tabular-nums inline-flex items-center gap-1.5 ${primaryText}`}
                      >
                        <Users className="w-4 h-4 opacity-60" />
                        {guests} Guest{guests > 1 ? "s" : ""}
                      </span>

                      <button
                        type="button"
                        aria-label="Increase guests"
                        disabled={guests >= maxGuests}
                        onClick={() =>
                          setGuests((g) => Math.min(maxGuests, g + 1))
                        }
                        className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                          guests >= maxGuests
                            ? "opacity-30 cursor-not-allowed"
                            : "cursor-pointer hover:border-[#C89B4B]"
                        } ${
                          isDark
                            ? "border-white/20 text-slate-200"
                            : "border-[#D5CCB9] text-[#102A34]"
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className={`mt-1.5 text-center text-xs ${mutedText}`}>
                      (Max {maxGuests})
                    </div>
                  </div>
                </div>

                {/* Inline warning banner displayed when dates overlap or suite isn't ready today */}
                {dateConflictMessage && (
                  <div className="px-5 sm:px-6 py-3 bg-rose-500/10 border-t border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs sm:text-sm font-medium">
                    {dateConflictMessage}
                  </div>
                )}

                {/* Step 1 Footer Bar: disables Continue until dates are conflict-free */}
                <div
                  className={`px-5 sm:px-6 py-4 border-t ${hairline} flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isDark ? "bg-white/[0.02]" : "bg-[#FAF8F5]/75"
                  }`}
                >
                  <div
                    className={`text-xs sm:text-sm inline-flex items-center gap-2 ${mutedText}`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0 opacity-75" />
                    <span>You won’t be charged yet · Instant QR voucher</span>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(dateConflictMessage)}
                    onClick={handlePrimaryAction}
                    className={`w-full sm:w-auto h-11 px-6 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      isDark
                        ? "bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217]"
                        : "bg-[#102A34] hover:bg-[#19404F] text-[#FAF8F5]"
                    }`}
                  >
                    <span>{primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* STEP 2: EDITORIAL EXPERIENCE BOOK (Optional add-ons, Back | Skip | Continue) */}
          {step === 2 && (
            <div className={`rounded-2xl border p-5 sm:p-7 space-y-6 ${cardSurface}`}>
              <div className="flex flex-col gap-4">
                <div className="space-y-1">
                  <div
                    className={`text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-1.5 ${goldText}`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Coastal Compendium</span>
                  </div>
                  <h1
                    className={`font-luxury text-3xl font-semibold ${primaryText}`}
                  >
                    Optional Experiences Book
                  </h1>
                  <p className={`text-sm ${mutedText}`}>
                    Browse by chapter, or skip straight to Guest Details below.
                  </p>
                </div>

                {/* Chapter Tabs + Live Experience Search Input */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {EXPERIENCE_CHAPTERS.map((ch) => {
                      const isActive = activeChapter === ch.id;
                      const count = chapterCounts[ch.id] ?? 0;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setActiveChapter(ch.id)}
                          className={`h-9 px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                            isActive
                              ? isDark
                                ? "bg-[#C89B4B] border-[#C89B4B] text-[#091217]"
                                : "bg-[#102A34] border-[#102A34] text-[#FAF8F5]"
                              : isDark
                                ? "border-white/15 text-slate-300 hover:border-white/30"
                                : "border-[#DDD5C7] text-[#3A4A52] hover:border-[#C89B4B]"
                          }`}
                        >
                          <span>{ch.label}</span>
                          <span className="text-[11px] tabular-nums opacity-75">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full md:w-60 shrink-0">
                    <Search
                      className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                    />
                    <input
                      value={expSearch}
                      onChange={(e) => setExpSearch(e.target.value)}
                      placeholder="Search dining, spa, tours..."
                      aria-label="Search experiences"
                      className={`w-full h-10 pl-9 pr-8 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#C89B4B]/40 ${
                        isDark
                          ? "bg-[#0D171B] border-white/15 text-slate-100 placeholder:text-slate-500"
                          : "bg-[#FAF8F5] border-[#DDD5C7] text-[#102A34] placeholder:text-slate-400"
                      }`}
                    />
                    {expSearch && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setExpSearch("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full opacity-70 hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Removable pill summary of currently selected optional add-ons */}
              {srvObjs.length > 0 && (
                <div
                  className={`p-3.5 rounded-xl border flex flex-wrap items-center gap-2 ${
                    isDark
                      ? "bg-[#0D171B] border-white/10"
                      : "bg-[#FAF8F5] border-[#E5DDD0]"
                  }`}
                >
                  <span className={`text-xs font-semibold mr-1 ${goldText}`}>
                    Selected ({srvObjs.length}):
                  </span>
                  {srvObjs.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleService(s.id)}
                      className={`h-7 px-2.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                        isDark
                          ? "bg-[#C89B4B]/15 border-[#C89B4B]/40 text-[#F1D399]"
                          : "bg-white border-[#D8CFC0] text-[#102A34]"
                      }`}
                    >
                      <span className="truncate max-w-[180px]">{s.name}</span>
                      <X className="w-3 h-3 opacity-75" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSelectedSrvs([])}
                    className={`ml-auto text-xs underline underline-offset-2 cursor-pointer ${mutedText}`}
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Empty state vs paginated 2-column selectable experience cards */}
              {paginatedExperiences.length === 0 ? (
                <div
                  className={`py-12 text-center rounded-xl border border-dashed ${hairline} space-y-2`}
                >
                  <div className={`text-sm font-semibold ${primaryText}`}>
                    No experiences match your filter
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChapter("all");
                      setExpSearch("");
                    }}
                    className={`text-xs font-semibold underline underline-offset-4 cursor-pointer ${goldText}`}
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {paginatedExperiences.map((s) => {
                    const picked = selectedSrvs.includes(s.id);
                    const hasStockField =
                      s.stock_quantity !== undefined &&
                      s.stock_quantity !== null;
                    const avail = hasStockField ? getAvailabilityInfo(s) : null;
                    // Out-of-stock items are disabled unless already picked (so guest can unpick)
                    const disabled = Boolean(avail?.isOutOfStock) && !picked;
                    const srvImg = getServiceImage(s);
                    const chapterLabel =
                      EXPERIENCE_CHAPTERS.find(
                        (c) => c.id === classifyExperienceChapter(s),
                      )?.label || "Experience";

                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleService(s.id)}
                        className={`p-3.5 rounded-xl border text-left flex gap-3.5 items-start transition-all ${
                          disabled
                            ? "opacity-45 cursor-not-allowed"
                            : "cursor-pointer"
                        } ${
                          picked
                            ? isDark
                              ? "border-[#C89B4B] bg-[#C89B4B]/10"
                              : "border-[#102A34] bg-[#F3ECDF]/75"
                            : isDark
                              ? "bg-[#0D171B] border-white/10 hover:border-white/25"
                              : "bg-[#FAF8F5]/75 border-[#E5DDD0] hover:border-[#C89B4B]"
                        }`}
                      >
                        {srvImg ? (
                          <img
                            src={srvImg}
                            alt={s.name}
                            className="w-16 h-16 rounded-lg object-cover shrink-0"
                          />
                        ) : (
                          <div
                            className={`w-16 h-16 rounded-lg flex items-center justify-center shrink-0 ${
                              isDark ? "bg-white/5" : "bg-[#EFE9DE]"
                            }`}
                          >
                            <Sparkles className={`w-5 h-5 ${goldText}`} />
                          </div>
                        )}

                        <div className="flex-1 min-w-0 space-y-1">
                          <div
                            className={`text-[11px] font-semibold uppercase tracking-wider ${goldText}`}
                          >
                            {chapterLabel}
                          </div>
                          <div
                            className={`text-sm font-semibold leading-snug line-clamp-1 ${primaryText}`}
                          >
                            {s.name}
                          </div>
                          <div className={`text-xs line-clamp-1 ${mutedText}`}>
                            {avail ? avail.metaLine : s.duration || s.category}
                          </div>
                          <div
                            className={`text-sm font-semibold tabular-nums pt-0.5 ${primaryText}`}
                          >
                            +{formatMoney(Number(s.price) || 0, currency)}
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            picked
                              ? isDark
                                ? "bg-[#C89B4B] border-[#C89B4B] text-[#091217]"
                                : "bg-[#102A34] border-[#102A34] text-[#FAF8F5]"
                              : isDark
                                ? "border-white/25"
                                : "border-[#C7BFAF]"
                          }`}
                        >
                          {picked && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Spread pagination bar */}
              <div
                className={`pt-4 border-t ${hairline} flex flex-wrap items-center justify-between gap-3`}
              >
                <div className={`text-xs tabular-nums ${mutedText}`}>
                  Showing {paginatedExperiences.length} of{" "}
                  {filteredExperiences.length} entries · Page {safeBookPage} of{" "}
                  {totalBookPages}
                </div>

                {totalBookPages > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeBookPage <= 1}
                      onClick={() => setBookPage((p) => Math.max(1, p - 1))}
                      className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 ${
                        safeBookPage <= 1
                          ? "opacity-35 cursor-not-allowed"
                          : "cursor-pointer hover:border-[#C89B4B]"
                      } ${isDark ? "border-white/15" : "border-[#D8CFC0]"}`}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={safeBookPage >= totalBookPages}
                      onClick={() =>
                        setBookPage((p) => Math.min(totalBookPages, p + 1))
                      }
                      className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 ${
                        safeBookPage >= totalBookPages
                          ? "opacity-35 cursor-not-allowed"
                          : "cursor-pointer hover:border-[#C89B4B]"
                      } ${isDark ? "border-white/15" : "border-[#D8CFC0]"}`}
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Separate Back | Skip | Continue action controls */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className={`h-11 px-5 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#D8CFC0] hover:bg-[#EFE9DE]"
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className={`h-11 px-5 rounded-xl border text-sm font-semibold inline-flex items-center justify-center cursor-pointer transition-colors ${
                      isDark
                        ? "border-white/15 text-slate-300 hover:border-[#C89B4B] hover:text-[#DEC083]"
                        : "border-[#D8CFC0] text-[#5E6C72] hover:border-[#102A34] hover:text-[#102A34]"
                    }`}
                  >
                    Skip
                  </button>

                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className={`h-11 px-6 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      isDark
                        ? "bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217]"
                        : "bg-[#102A34] hover:bg-[#19404F] text-[#FAF8F5]"
                    }`}
                  >
                    <span>{primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PRIMARY GUEST CONTACT DETAILS, PAYMENT CHOICE & NOTES */}
          {step === 3 && (
            <div className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${cardSurface}`}>
              <div className="space-y-1">
                <h1
                  className={`font-luxury text-3xl font-semibold ${primaryText}`}
                >
                  Guest Details &amp; Payment
                </h1>
                <p className={`text-sm ${mutedText}`}>
                  Enter the primary guest details for your reservation voucher.
                </p>
              </div>

              {/* Contact inputs with inline validation error clearing on edit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-guest-name"
                    className={`text-xs font-semibold uppercase tracking-[0.12em] ${goldText}`}
                  >
                    Full Name *
                  </label>
                  <input
                    id="booking-guest-name"
                    value={guestName}
                    placeholder="e.g. Ra Daro"
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      if (fieldErrors.name) {
                        setFieldErrors((p) => ({ ...p, name: "" }));
                      }
                    }}
                    className={`mt-1.5 ${inputCls(Boolean(fieldErrors.name))}`}
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-rose-500 mt-1">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-guest-email"
                    className={`text-xs font-semibold uppercase tracking-[0.12em] ${goldText}`}
                  >
                    Email Address *
                  </label>
                  <input
                    id="booking-guest-email"
                    type="email"
                    value={guestEmail}
                    placeholder="guest@example.com"
                    onChange={(e) => {
                      setGuestEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((p) => ({ ...p, email: "" }));
                      }
                    }}
                    className={`mt-1.5 ${inputCls(Boolean(fieldErrors.email))}`}
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-rose-500 mt-1">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]">
                  <label
                    htmlFor="booking-guest-phone"
                    className={`text-xs font-semibold uppercase tracking-[0.12em] ${goldText}`}
                  >
                    Phone Number
                  </label>
                  <input
                    id="booking-guest-phone"
                    type="tel"
                    value={guestPhone}
                    placeholder="+855 12 880 412"
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className={`mt-1.5 ${inputCls(false)}`}
                  />
                </div>
              </div>

              {/* Radio-style payment preference cards */}
              <div className={`pt-5 border-t ${hairline} space-y-3`}>
                <div
                  className={`text-xs font-semibold uppercase tracking-[0.14em] ${goldText}`}
                >
                  Payment Preference
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      value: "Pay at Resort",
                      title: "Pay at Resort upon Arrival",
                      desc: "No upfront charge today. Settle at Front Desk.",
                    },
                    {
                      value: "Bank Transfer",
                      title: "Instant Bank Transfer",
                      desc: "Pay via ABA Pay or KHQR using your voucher.",
                    },
                  ].map((opt) => {
                    const active = paymentMethod === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPaymentMethod(opt.value)}
                        className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? isDark
                              ? "border-[#C89B4B] bg-[#C89B4B]/10"
                              : "border-[#102A34] bg-[#F3ECDF]/70"
                            : isDark
                              ? "border-white/15 hover:border-white/30"
                              : "border-[#DDD5C7] hover:border-[#C89B4B]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-semibold ${primaryText}`}>
                            {opt.title}
                          </span>
                          <span
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              active
                                ? isDark
                                  ? "border-[#C89B4B]"
                                  : "border-[#102A34]"
                                : isDark
                                  ? "border-white/30"
                                  : "border-[#C5BBA9]"
                            }`}
                          >
                            {active && (
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isDark ? "bg-[#C89B4B]" : "bg-[#102A34]"
                                }`}
                              />
                            )}
                          </span>
                        </div>
                        <p className={`text-xs sm:text-sm mt-1.5 ${mutedText}`}>
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Free-text special requests appended to reservation notes */}
              <div className={`pt-5 border-t ${hairline} space-y-2`}>
                <label
                  htmlFor="booking-special-request"
                  className={`text-xs font-semibold uppercase tracking-[0.12em] ${goldText}`}
                >
                  Special Requests (Optional)
                </label>
                <textarea
                  id="booking-special-request"
                  rows={3}
                  value={specialRequest}
                  placeholder="Airport pickup, late check-in, or dietary notes..."
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  className={`w-full p-3.5 rounded-lg border text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#C89B4B]/40 ${
                    isDark
                      ? "bg-[#0D171B] border-white/15 text-slate-100 placeholder:text-slate-500"
                      : "bg-[#FAF8F5] border-[#DDD5C7] text-[#102A34] placeholder:text-slate-400"
                  }`}
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className={`h-11 px-5 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#D8CFC0] hover:bg-[#EFE9DE]"
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className={`w-full sm:w-auto h-11 px-6 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                    isDark
                      ? "bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217]"
                      : "bg-[#102A34] hover:bg-[#19404F] text-[#FAF8F5]"
                  }`}
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: FINAL REVIEW & API SUBMISSION */}
          {step === 4 && (
            <div className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${cardSurface}`}>
              <div className="space-y-1">
                <h1
                  className={`font-luxury text-3xl font-semibold ${primaryText}`}
                >
                  Review &amp; Confirm
                </h1>
                <p className={`text-sm ${mutedText}`}>
                  Double-check your details before confirming your reservation.
                </p>
              </div>

              {/* Editable review summary rows linking directly back to Steps 1–3 */}
              <div
                className={`divide-y ${
                  isDark ? "divide-white/10" : "divide-[#E5DDD0]"
                } border-y ${hairline} text-sm`}
              >
                <div className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div
                      className={`text-xs font-semibold uppercase tracking-[0.12em] ${goldText}`}
                    >
                      Suite &amp; Stay Dates
                    </div>
                    <div className={`font-semibold ${primaryText}`}>
                      {room.number ? `${room.number} · ` : ""}
                      {room.name}
                    </div>
                    <div className={`text-xs sm:text-sm tabular-nums ${mutedText}`}>
                      {formatFullDate(checkIn)} → {formatFullDate(checkOut)} ·{" "}
                      {nights} night{nights > 1 ? "s" : ""} · {guests} guest
                      {guests > 1 ? "s" : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className={`text-sm font-semibold underline underline-offset-4 cursor-pointer shrink-0 ${goldText}`}
                  >
                    Edit
                  </button>
                </div>

                <div className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div
                      className={`text-xs font-semibold uppercase tracking-[0.12em] ${goldText}`}
                    >
                      Optional Experiences
                    </div>
                    <div
                      className={`text-xs sm:text-sm ${
                        srvObjs.length === 0 ? mutedText : primaryText
                      }`}
                    >
                      {srvObjs.length === 0
                        ? "None selected"
                        : srvObjs.map((s) => s.name).join(" · ")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className={`text-sm font-semibold underline underline-offset-4 cursor-pointer shrink-0 ${goldText}`}
                  >
                    Edit
                  </button>
                </div>

                <div className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div
                      className={`text-xs font-semibold uppercase tracking-[0.12em] ${goldText}`}
                    >
                      Primary Guest &amp; Payment
                    </div>
                    <div className={`font-semibold break-words ${primaryText}`}>
                      {guestName}
                    </div>
                    <div className={`text-xs sm:text-sm break-words ${mutedText}`}>
                      {guestEmail}
                      {guestPhone ? ` · ${guestPhone}` : ""}
                    </div>
                    <div className={`text-xs sm:text-sm ${mutedText}`}>
                      {paymentMethod}
                    </div>
                    {specialRequest.trim() && (
                      <div className={`text-xs sm:text-sm italic ${mutedText}`}>
                        “{specialRequest.trim()}”
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className={`text-sm font-semibold underline underline-offset-4 cursor-pointer shrink-0 ${goldText}`}
                  >
                    Edit
                  </button>
                </div>
              </div>

              {/* Displays backend validation or race-condition conflict messages */}
              {submitError && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm font-medium">
                  {submitError}
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => goToStep(3)}
                  className={`h-11 px-5 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                    isDark
                      ? "border-white/15 hover:bg-white/10"
                      : "border-[#D8CFC0] hover:bg-[#EFE9DE]"
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePrimaryAction}
                  className="w-full sm:w-auto h-11 px-7 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>{primaryCtaLabel}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Live Price & Reservation Summary */}
        <aside className="lg:col-span-4 min-w-0">
          <div
            className={`lg:sticky lg:top-28 rounded-2xl border p-6 space-y-5 ${cardSurface}`}
          >
            <div
              className={`text-xs font-semibold uppercase tracking-[0.18em] ${goldText}`}
            >
              Reservation Summary
            </div>

            <button
              type="button"
              onClick={() => onInspectRoom?.(room)}
              className="w-full flex items-center gap-3.5 text-left cursor-pointer group"
            >
              {roomImgUrl ? (
                <img
                  src={roomImgUrl}
                  alt={room.name}
                  className="w-16 h-14 rounded-xl object-cover shrink-0 transition-opacity group-hover:opacity-90"
                />
              ) : (
                <div
                  className={`w-16 h-14 rounded-xl shrink-0 ${
                    isDark ? "bg-white/5" : "bg-[#E6DFD2]"
                  }`}
                />
              )}
              <div className="min-w-0">
                <div
                  className={`font-luxury text-lg font-semibold leading-snug truncate ${primaryText}`}
                >
                  {room.name}
                </div>
                <div className={`text-xs tabular-nums mt-0.5 ${mutedText}`}>
                  {formatCompactRange(checkIn, checkOut)} · {nights} night
                  {nights > 1 ? "s" : ""} · {guests} guest{guests > 1 ? "s" : ""}
                </div>
              </div>
            </button>

            {/* Line-item breakdown: Suite + removable experiences + Subtotal + 10% VAT */}
            <div className={`pt-4 border-t ${hairline} space-y-3 text-sm`}>
              <div className="flex items-baseline justify-between gap-2">
                <span className={mutedText}>
                  Suite ({nights} night{nights > 1 ? "s" : ""})
                </span>
                <span
                  className={`font-medium tabular-nums shrink-0 ${primaryText}`}
                >
                  {formatMoney(roomSubtotal, currency)}
                </span>
              </div>

              {srvObjs.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold uppercase tracking-wider ${mutedText}`}
                    >
                      Experiences ({srvObjs.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className={`text-xs font-semibold underline underline-offset-2 cursor-pointer ${goldText}`}
                    >
                      Edit
                    </button>
                  </div>
                  {srvObjs.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className={`truncate ${mutedText}`}>{s.name}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`font-medium tabular-nums ${primaryText}`}
                        >
                          {formatMoney(Number(s.price) || 0, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleService(s.id)}
                          aria-label={`Remove ${s.name}`}
                          className={`p-0.5 rounded-full transition-colors cursor-pointer ${
                            isDark
                              ? "text-slate-500 hover:text-rose-400 hover:bg-white/10"
                              : "text-slate-400 hover:text-rose-600 hover:bg-black/5"
                          }`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className={`pt-3 border-t ${hairline} space-y-2`}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className={mutedText}>Subtotal</span>
                  <span
                    className={`font-medium tabular-nums shrink-0 ${primaryText}`}
                  >
                    {formatMoney(subtotal, currency)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className={mutedText}>10% Coastal VAT</span>
                  <span
                    className={`font-medium tabular-nums shrink-0 ${primaryText}`}
                  >
                    {formatMoney(vat, currency)}
                  </span>
                </div>
              </div>

              <div
                className={`pt-3.5 border-t ${hairline} flex items-end justify-between gap-2`}
              >
                <div>
                  <div className={`text-sm font-semibold ${primaryText}`}>
                    Total Payable
                  </div>
                  <div className={`text-xs ${mutedText}`}>
                    {currency} · All taxes included
                  </div>
                </div>
                <div
                  className={`text-2xl font-bold tabular-nums leading-none shrink-0 ${primaryText}`}
                >
                  {formatMoney(total, currency)}
                </div>
              </div>
            </div>

            <div
              className={`pt-3 border-t ${hairline} text-center text-xs ${mutedText}`}
            >
              Secure checkout · Instant voucher
            </div>
          </div>
        </aside>
      </div>

      {/* === SECTION 6: SUITE PICKER MODAL === */}
      {/* Lets guests switch suites inside Step 1 while clamping guest count to capacity */}
      {pickerOpen && (
        <div
          onClick={() => setPickerOpen(false)}
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-3xl w-full max-h-[85vh] flex flex-col rounded-2xl border overflow-hidden shadow-2xl ${
              isDark
                ? "bg-[#111C21] border-white/15 text-[#F3EDE2]"
                : "bg-[#FAF8F5] border-[#E3DCD0] text-[#102A34]"
            }`}
          >
            <div
              className={`px-5 sm:px-6 py-4 border-b ${hairline} flex justify-between items-center shrink-0`}
            >
              <h3 className="font-luxury text-2xl sm:text-3xl font-semibold">
                Choose Your Suite
              </h3>
              <button
                type="button"
                aria-label="Close suite picker"
                onClick={() => setPickerOpen(false)}
                className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                  isDark
                    ? "border-white/15 hover:bg-white/10"
                    : "border-[#D8CFC0] hover:bg-[#EFE9DE]"
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {rooms.map((rm) => {
                const isSelected = rm.id === room.id;
                const thumb = getRoomImage(rm);
                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => {
                      setRoom(rm);
                      setGuests((g) =>
                        Math.min(g, Math.max(1, Number(rm.capacity) || 2)),
                      );
                      setPickerOpen(false);
                    }}
                    className={`p-3 rounded-xl border text-left flex gap-3.5 items-center cursor-pointer transition-colors ${
                      isSelected
                        ? isDark
                          ? "border-[#C89B4B] bg-[#C89B4B]/10"
                          : "border-[#102A34] bg-[#F2EBDF]"
                        : isDark
                          ? "bg-[#0D171B] border-white/10 hover:border-white/25"
                          : "bg-white/75 border-[#E3DCD0] hover:border-[#C89B4B]"
                    }`}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={rm.name}
                        className="w-20 h-16 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-20 h-16 rounded-lg shrink-0 ${
                          isDark ? "bg-white/5" : "bg-[#EFE9DE]"
                        }`}
                      />
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-luxury text-lg font-semibold leading-tight truncate">
                        {rm.name}
                      </div>
                      <div className={`text-xs tabular-nums ${mutedText}`}>
                        {rm.size ? `${rm.size} m² · ` : ""}Max {rm.capacity}{" "}
                        guests
                      </div>
                      <div
                        className={`text-sm font-semibold tabular-nums pt-0.5 ${goldText}`}
                      >
                        {formatMoney(Number(rm.price) || 0, currency)} / night
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}