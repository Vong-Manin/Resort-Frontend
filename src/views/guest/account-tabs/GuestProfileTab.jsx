"use client";

/**
 * GuestProfileTab.jsx
 * --------------------------------------------------------------------------
 * Guest Account -> My Profile tab:
 * - Member summary card with Cloudinary avatar upload & crop modal
 * - Personal Information form (Full Name, Email with Laravel Mail OTP,
 *   Country / Region, and formatted Phone Number)
 * - Persists `name`, `country` (clean name without dial code), and `phone`
 *   to MySQL via `PUT /api/profile` (`profileApi.update`).
 * --------------------------------------------------------------------------
 */

import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { AvatarCropModal } from "../../../components/modals/AvatarCropModal";
import { profileApi } from "../../../lib/api";

const COUNTRY_OPTIONS = [
  {
    name: "Cambodia",
    dialCode: "+855",
    format: [2, 3, 4],
    placeholder: "12 345 678",
  },
  {
    name: "Vietnam",
    dialCode: "+84",
    format: [2, 3, 4],
    placeholder: "91 234 5678",
  },
  {
    name: "Laos",
    dialCode: "+856",
    format: [2, 3, 3],
    placeholder: "20 123 4567",
  },
  {
    name: "China",
    dialCode: "+86",
    format: [3, 4, 4],
    placeholder: "138 0013 8000",
  },
  {
    name: "Japan",
    dialCode: "+81",
    format: [2, 4, 4],
    placeholder: "90 1234 5678",
  },
  {
    name: "South Korea",
    dialCode: "+82",
    format: [2, 4, 4],
    placeholder: "10 1234 5678",
  },
  {
    name: "Singapore",
    dialCode: "+65",
    format: [4, 4],
    placeholder: "9123 4567",
  },
  {
    name: "Malaysia",
    dialCode: "+60",
    format: [2, 3, 4],
    placeholder: "12 345 6789",
  },
  {
    name: "Indonesia",
    dialCode: "+62",
    format: [3, 4, 4],
    placeholder: "812 3456 7890",
  },
  {
    name: "Philippines",
    dialCode: "+63",
    format: [3, 3, 4],
    placeholder: "917 123 4567",
  },
  {
    name: "United States",
    dialCode: "+1",
    format: [3, 3, 4],
    placeholder: "555 123 4567",
  },
  {
    name: "Canada",
    dialCode: "+1",
    format: [3, 3, 4],
    placeholder: "416 123 4567",
  },
  {
    name: "United Kingdom",
    dialCode: "+44",
    format: [4, 6],
    placeholder: "7911 123456",
  },
  {
    name: "France",
    dialCode: "+33",
    format: [1, 2, 2, 2, 2],
    placeholder: "6 12 34 56 78",
  },
  {
    name: "Germany",
    dialCode: "+49",
    format: [3, 4, 4],
    placeholder: "151 2345 6789",
  },
  {
    name: "Australia",
    dialCode: "+61",
    format: [3, 3, 3],
    placeholder: "412 345 678",
  },
];

/**
 * Strips any legacy " (+855)" suffix from a country string so only the
 * clean country name (e.g. "Cambodia") is stored and matched.
 */
function normalizeCountryName(rawCountry) {
  if (!rawCountry) return "Cambodia";
  return String(rawCountry).replace(/\s*\(\+\d+\)\s*$/, "").trim() || "Cambodia";
}

/**
 * Formats raw local phone digits into readable groups (e.g., "87 819 707").
 */
function formatLocalPhone(rawDigits, groups = [3, 3, 4]) {
  const maxLen = groups.reduce((a, b) => a + b, 0);
  const digits = String(rawDigits || "").replace(/\D/g, "").slice(0, maxLen);
  const parts = [];
  let idx = 0;
  for (const size of groups) {
    if (idx >= digits.length) break;
    parts.push(digits.slice(idx, idx + size));
    idx += size;
  }
  return parts.join(" ");
}

export function GuestProfileTab({
  currentUser,
  stats,
  savedRoomsCount = 0,
  currency,
  isDark,
  cardSurface,
  onUpdateProfile,
}) {
  // Avatar upload & crop modal states
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [cropImageSrc, setCropImageSrc] = useState(null);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const fileInputRef = useRef(null);

  // Profile form state (synced with MySQL `users` table columns)
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    country: normalizeCountryName(
      currentUser?.country || currentUser?.nationality,
    ),
  });

  // Save button status feedback
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  // Email OTP verification states (Laravel Mail)
  const [verifiedEmail, setVerifiedEmail] = useState(
    currentUser?.email_verified_at ? currentUser.email : "",
  );
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState("");

  // Re-sync local form whenever `currentUser` updates from backend
  useEffect(() => {
    if (!currentUser) return;
    setProfileForm((prev) => ({
      ...prev,
      name: currentUser.name || prev.name,
      email: currentUser.email || prev.email,
      phone: currentUser.phone ?? prev.phone,
      country: normalizeCountryName(
        currentUser.country || currentUser.nationality || prev.country,
      ),
    }));
    setVerifiedEmail(currentUser.email_verified_at ? currentUser.email : "");
  }, [currentUser]);

  const selectedCountry = useMemo(
    () =>
      COUNTRY_OPTIONS.find((c) => c.name === profileForm.country) ||
      COUNTRY_OPTIONS[0],
    [profileForm.country],
  );

  // Display local digits formatted with spaces (works for both "+85587819707" and "+855 87 819 707")
  const localPhoneDisplay = useMemo(() => {
    if (!profileForm.phone) return "";
    const withoutDial = profileForm.phone
      .replace(selectedCountry.dialCode, "")
      .replace(/^\+\d+\s*/, "");
    return formatLocalPhone(withoutDial, selectedCountry.format);
  }, [profileForm.phone, selectedCountry]);

  const hasEmailInput = profileForm.email.trim().length > 0;
  const isEmailVerified =
    hasEmailInput &&
    profileForm.email.trim().toLowerCase() ===
      String(verifiedEmail || "")
        .trim()
        .toLowerCase();

  const inputCls = isDark
    ? "bg-[#0b1215] border-white/15 text-slate-100 focus:border-[#C89B4B]"
    : "bg-[#FAF8F5] border-stone-300 text-[#182026] focus:border-[#102A34]";

  const getToken = () =>
    typeof window !== "undefined" ? localStorage.getItem("sb_token") : null;

  // Update country name and re-apply the new country's dial code & digit grouping
  const handleCountryChange = (e) => {
    const nextCountry =
      COUNTRY_OPTIONS.find((c) => c.name === e.target.value) ||
      COUNTRY_OPTIONS[0];
    setSaveError("");
    setSaveSuccess("");
    setProfileForm((prev) => {
      const localDigits = prev.phone
        .replace(/^\+\d+\s*/, "")
        .replace(/\D/g, "");
      const formatted = formatLocalPhone(localDigits, nextCountry.format);
      return {
        ...prev,
        country: nextCountry.name,
        phone: formatted ? `${nextCountry.dialCode} ${formatted}` : "",
      };
    });
  };

  // Format local digits as the user types and store with the active dial code
  const handlePhoneInputChange = (e) => {
    setSaveError("");
    setSaveSuccess("");
    const formatted = formatLocalPhone(e.target.value, selectedCountry.format);
    setProfileForm((prev) => ({
      ...prev,
      phone: formatted ? `${selectedCountry.dialCode} ${formatted}` : "",
    }));
  };

  // Send 6-digit Email OTP via Laravel Mail (Gmail SMTP)
  const handleSendEmailOtp = async () => {
    setOtpError("");
    setOtpSuccess("");
    const email = profileForm.email.trim();
    if (!email || !email.includes("@")) {
      setOtpError("Please enter a valid email address.");
      return;
    }

    setOtpSending(true);
    try {
      const token = getToken();
      const res = await fetch(
        "http://localhost:8000/api/profile/send-email-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ email }),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.message || "Failed to send verification code.");
        return;
      }

      setOtpSent(true);
      setOtpSuccess(data.message || `Verification code sent to ${email}`);
    } catch {
      setOtpError("Network error while sending email code.");
    } finally {
      setOtpSending(false);
    }
  };

  // Verify 6-digit Email OTP via Laravel
  const handleVerifyEmailOtp = async () => {
    setOtpError("");
    setOtpSuccess("");
    const cleanCode = otpCode.replace(/\D/g, "");
    if (cleanCode.length !== 6) {
      setOtpError("Please enter the 6-digit verification code.");
      return;
    }

    setOtpVerifying(true);
    try {
      const token = getToken();
      const res = await fetch(
        "http://localhost:8000/api/profile/verify-email-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ otp: cleanCode }),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.message || "Invalid or expired verification code.");
        return;
      }

      setVerifiedEmail(profileForm.email.trim());
      setOtpSent(false);
      setOtpCode("");
      setOtpSuccess("Email verified successfully!");

      onUpdateProfile?.({
        email: profileForm.email.trim(),
        email_verified_at: new Date().toISOString(),
      });
    } catch {
      setOtpError("Network error while verifying code.");
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSelectAvatarFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError("");
    const reader = new FileReader();
    reader.onload = () => setCropImageSrc(reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleEditCurrentAvatar = () => {
    if (!currentUser?.avatar) return;
    setAvatarMenuOpen(false);
    setCropImageSrc(currentUser.avatar);
  };

  const handleUploadCroppedAvatar = async (croppedBlob) => {
    setAvatarError("");
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("avatar", croppedBlob, "avatar.jpg");
      const token = getToken();

      const res = await fetch("http://localhost:8000/api/profile/avatar", {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setAvatarError(data.message || "Failed to upload profile photo.");
        return;
      }

      if (data.avatar) {
        onUpdateProfile?.({ avatar: data.avatar });
        setCropImageSrc(null);
      }
    } catch {
      setAvatarError("Network error while uploading photo.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  /**
   * Persist profile changes (name, clean country name, phone) to MySQL
   * via PUT /api/profile and sync the updated user back to app state.
   */
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaveError("");
    setSaveSuccess("");

    // Require email OTP verification first if the user changed their email
    if (hasEmailInput && !isEmailVerified) {
      if (!otpSent) {
        await handleSendEmailOtp();
      } else {
        setOtpError(
          "Please enter the 6-digit verification code sent to your email.",
        );
      }
      return;
    }

    const payload = {
      name: profileForm.name.trim() || currentUser?.name || "",
      country: selectedCountry.name, // Clean name only (e.g., "Cambodia")
      phone: profileForm.phone.trim() || null,
    };

    setSavingProfile(true);
    try {
      const res = await profileApi.update(payload);
      const updatedUser = res.user || res.data || payload;

      // Sync updated MySQL user record into parent state (`currentUser`)
      onUpdateProfile?.({
        name: updatedUser.name ?? payload.name,
        email: updatedUser.email ?? (profileForm.email.trim() || currentUser?.email),
        country: updatedUser.country ?? payload.country,
        nationality: updatedUser.country ?? payload.country,
        phone: updatedUser.phone ?? payload.phone,
        phone_verified_at: updatedUser.phone_verified_at ?? null,
      });

      setSaveSuccess(res.message || "Profile saved successfully.");
    } catch (err) {
      setSaveError(err?.message || "Failed to save profile changes.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
      {/* Left Member Card */}
      <div
        className={`p-5 sm:p-6 rounded-3xl border space-y-5 h-fit ${cardSurface}`}
      >
        <div className="flex flex-col items-center text-center gap-3">
          <div
            className="relative shrink-0"
            onMouseEnter={() => !uploadingAvatar && setAvatarMenuOpen(true)}
            onMouseLeave={() => setAvatarMenuOpen(false)}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/webp"
              onChange={(e) => {
                setAvatarMenuOpen(false);
                handleSelectAvatarFile(e);
              }}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              title="Hover or click to upload / edit photo"
              className="relative block rounded-full cursor-pointer group focus:outline-none"
            >
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={profileForm.name || "Profile"}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-[#C89B4B]/60 shadow-lg transition-opacity group-hover:opacity-85"
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#102A34] dark:bg-[#C89B4B] text-[#F1D399] dark:text-[#091217] font-mono-code text-2xl sm:text-3xl font-bold flex items-center justify-center uppercase shadow-lg transition-opacity group-hover:opacity-90">
                  {(profileForm.name || "G").slice(0, 2)}
                </div>
              )}

              {uploadingAvatar && (
                <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-[#E5C17B] animate-spin" />
                </div>
              )}
            </button>

            {avatarMenuOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-30">
                <div
                  className={`w-44 rounded-2xl border shadow-xl p-1.5 ${
                    isDark
                      ? "bg-[#111c21] border-white/15 text-slate-100"
                      : "bg-white border-stone-200 text-[#182026]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer ${
                      isDark ? "hover:bg-white/10" : "hover:bg-stone-100"
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5 text-[#C89B4B]" />
                    <span>Upload New Photo</span>
                  </button>

                  {currentUser?.avatar && (
                    <button
                      type="button"
                      onClick={handleEditCurrentAvatar}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer ${
                        isDark ? "hover:bg-white/10" : "hover:bg-stone-100"
                      }`}
                    >
                      <User className="w-3.5 h-3.5 text-[#C89B4B]" />
                      <span>Edit / Crop Photo</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="h-8 px-3 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Upload</span>
            </button>

            {currentUser?.avatar && (
              <button
                type="button"
                onClick={handleEditCurrentAvatar}
                disabled={uploadingAvatar}
                className={`h-8 px-3 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isDark
                    ? "border-white/20 text-slate-200 hover:bg-white/10"
                    : "border-stone-300 text-[#182026] hover:bg-stone-100"
                }`}
              >
                <User className="w-3.5 h-3.5 text-[#C89B4B]" />
                <span>Edit</span>
              </button>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="font-luxury text-xl sm:text-2xl font-semibold truncate">
              {profileForm.name || "Guest Member"}
            </h3>
            <p className="text-xs opacity-70 truncate">{profileForm.email}</p>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#C89B4B]/20 text-[#9a6f1d] dark:text-[#E5C17B]">
              {currentUser?.role === "owner"
                ? "Managing Owner"
                : currentUser?.role === "admin"
                  ? "Front Desk"
                  : "Verified Guest Member"}
            </span>
          </div>
        </div>

        {avatarError && (
          <p className="text-xs text-rose-500 font-medium text-center">
            {avatarError}
          </p>
        )}

        <div className="pt-4 border-t border-stone-200/75 dark:border-white/10 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="opacity-65">Confirmed Stays</span>
            <strong className="font-mono-code">{stats.confirmedCount}</strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="opacity-65">Saved Suites</span>
            <strong className="font-mono-code">{savedRoomsCount}</strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="opacity-65">Preferred Currency</span>
            <strong className="font-mono-code">{currency}</strong>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <span className="opacity-85 leading-relaxed">
            Your account is protected with direct resort reservation
            verification.
          </span>
        </div>
      </div>

      {/* Right Personal Information Form */}
      <form
        onSubmit={handleProfileSave}
        className={`lg:col-span-2 p-5 sm:p-7 rounded-3xl border space-y-5 ${cardSurface}`}
      >
        <div className="pb-3 border-b border-stone-200/75 dark:border-white/10">
          <h3 className="font-luxury text-xl sm:text-2xl font-semibold">
            Personal Information
          </h3>
          <p className="text-xs opacity-70 mt-0.5">
            These details are pre-filled automatically during express check-in
            and booking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <label className="space-y-1.5 text-xs font-semibold">
            <span className="opacity-75">Full Name</span>
            <div className="relative">
              <User className="w-4 h-4 opacity-50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={profileForm.name}
                placeholder="Enter your full name"
                onChange={(e) => {
                  setSaveError("");
                  setSaveSuccess("");
                  setProfileForm((p) => ({ ...p, name: e.target.value }));
                }}
                className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-xs font-medium outline-none ${inputCls}`}
              />
            </div>
          </label>

          {/* Email Address with Laravel Mail OTP Verification */}
          <div className="space-y-1.5 text-xs font-semibold">
            <div className="flex items-center justify-between">
              <span className="opacity-75">Email Address</span>
              {isEmailVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Mail className="w-4 h-4 opacity-50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={profileForm.email}
                  placeholder="Enter your email address"
                  onChange={(e) => {
                    setOtpSent(false);
                    setOtpCode("");
                    setOtpError("");
                    setOtpSuccess("");
                    setProfileForm((p) => ({ ...p, email: e.target.value }));
                  }}
                  className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-xs font-medium outline-none ${inputCls}`}
                />
              </div>

              {hasEmailInput && !isEmailVerified && (
                <button
                  type="button"
                  onClick={handleSendEmailOtp}
                  disabled={otpSending}
                  className="h-11 px-4 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-[11px] font-bold shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                >
                  {otpSending && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>{otpSent ? "Resend" : "Verify"}</span>
                </button>
              )}
            </div>

            {otpSent && !isEmailVerified && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter 6-digit OTP"
                  className={`flex-1 h-10 px-3.5 rounded-xl border text-xs font-mono-code font-bold tracking-[0.2em] outline-none ${inputCls}`}
                />
                <button
                  type="button"
                  onClick={handleVerifyEmailOtp}
                  disabled={otpVerifying || otpCode.length !== 6}
                  className="h-10 px-4 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                >
                  {otpVerifying && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Confirm</span>
                </button>
              </div>
            )}

            {otpError && (
              <p className="text-[11px] text-rose-500 font-medium">
                {otpError}
              </p>
            )}
            {otpSuccess && (
              <p className="text-[11px] text-emerald-500 font-medium">
                {otpSuccess}
              </p>
            )}
          </div>

          {/* Country / Region (displays dial code in UI, saves clean name to MySQL) */}
          <label className="space-y-1.5 text-xs font-semibold">
            <span className="opacity-75">Country / Region</span>
            <div className="relative">
              <select
                value={selectedCountry.name}
                onChange={handleCountryChange}
                className={`w-full h-11 pl-3.5 pr-10 rounded-xl border text-xs font-medium outline-none cursor-pointer appearance-none ${inputCls}`}
              >
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.dialCode})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 opacity-60 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </label>

          {/* Phone Number */}
          <label className="space-y-1.5 text-xs font-semibold">
            <span className="opacity-75">Phone Number</span>
            <div className="relative flex items-center">
              <span
                className={`h-11 px-3 rounded-l-xl border border-r-0 text-xs font-mono-code font-bold inline-flex items-center gap-1.5 shrink-0 ${
                  isDark
                    ? "bg-[#16242a] border-white/15 text-[#E5C17B]"
                    : "bg-stone-100 border-stone-300 text-[#102A34]"
                }`}
              >
                <Phone className="w-3.5 h-3.5 opacity-70" />
                <span>{selectedCountry.dialCode}</span>
              </span>
              <input
                type="tel"
                value={localPhoneDisplay}
                placeholder={selectedCountry.placeholder}
                onChange={handlePhoneInputChange}
                className={`w-full h-11 px-3.5 rounded-r-xl border text-xs font-mono-code font-medium outline-none ${inputCls}`}
              />
            </div>
          </label>
        </div>

        {/* Save feedback & Submit button */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-medium">
            {saveError && <span className="text-rose-500">{saveError}</span>}
            {saveSuccess && (
              <span className="text-emerald-500 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {saveSuccess}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
          >
            {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{savingProfile ? "Saving..." : "Save Profile Changes"}</span>
          </button>
        </div>
      </form>

      {/* Avatar Crop Modal */}
      {cropImageSrc && (
        <AvatarCropModal
          imageSrc={cropImageSrc}
          uploading={uploadingAvatar}
          onClose={() => !uploadingAvatar && setCropImageSrc(null)}
          onSave={handleUploadCroppedAvatar}
        />
      )}
    </section>
  );
}