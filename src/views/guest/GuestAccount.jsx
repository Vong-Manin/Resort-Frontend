"use client";

/**
 * Standard Guest Portal (/account) with 3 modular sections:
 * 1. GuestStaysTab    — KPIs, filter tabs, reservation cards & QR Receipt modal
 * 2. GuestWishlistTab — Saved suites, villas, dining & experiences grid
 * 3. GuestProfileTab  — Member card, avatar crop/upload, & Email OTP verification
 */

import React, { useState, useMemo, useEffect } from "react";
import { CalendarCheck2, ShoppingBag, User } from "lucide-react";
import { HERO_SLIDES } from "../../data/media";
import { PageHeroBanner } from "../../components/common/UIPrimitives";
import { GuestStaysTab } from "./account-tabs/GuestStaysTab";
import { GuestWishlistTab } from "./account-tabs/GuestWishlistTab";
import { GuestProfileTab } from "./account-tabs/GuestProfileTab";

export function GuestAccount({
  currentUser,
  reservations = [],
  rooms = [],
  services = [],
  favs = [],
  favServices = [],
  initialSection = "stays",
  isDark,
  currency,
  onToggleFav,
  onToggleServiceFav,
  onOpenService,
  onInspectRoom,
  onReserveRoom,
  onBrowseSuites,
  onCancelRes,
  onUpdateProfile,
}) {
  const [section, setSection] = useState(initialSection);

  useEffect(() => {
    if (initialSection) setSection(initialSection);
  }, [initialSection]);

  // Show only reservations belonging to the signed-in guest (no mock/other-guest fallback)
  const list = useMemo(() => {
    if (!currentUser) return [];
    const userEmail = String(currentUser.email || "").trim().toLowerCase();
    const userName = String(currentUser.name || "").trim().toLowerCase();
    return reservations.filter((r) => {
      const rEmail = String(r.guestEmail || "").trim().toLowerCase();
      const rName = String(r.guestName || "").trim().toLowerCase();
      return (
        (userEmail && rEmail === userEmail) ||
        (!rEmail && userName && rName === userName)
      );
    });
  }, [reservations, currentUser]);

  const savedRooms = useMemo(
    () => rooms.filter((r) => favs.includes(r.id) || favs.includes(r.code)),
    [rooms, favs]
  );

  const savedServices = useMemo(
    () => services.filter((s) => favServices.includes(s.id)),
    [services, favServices]
  );

  const totalSavedCount = savedRooms.length + savedServices.length;

  const stats = useMemo(() => {
    const confirmed = list.filter(
      (r) => String(r.status).toLowerCase() === "confirmed"
    );
    const cancelled = list.filter(
      (r) => String(r.status).toLowerCase() === "cancelled"
    );
    const activeSpend = confirmed.reduce(
      (sum, r) => sum + Number(r.total || 0),
      0
    );
    return {
      totalCount: list.length,
      confirmedCount: confirmed.length,
      cancelledCount: cancelled.length,
      activeSpend,
    };
  }, [list]);

  const cardSurface = isDark
    ? "bg-[#111c21] border-white/10"
    : "bg-white border-[#E5DFD5] shadow-[0_8px_30px_rgb(15,23,42,0.04)]";

  const SECTION_TABS = [
    {
      id: "stays",
      label: "My Stays & Vouchers",
      icon: CalendarCheck2,
      count: stats.totalCount,
    },
    {
      id: "wishlist",
      label: "Saved Wishlist",
      icon: ShoppingBag,
      count: totalSavedCount,
    },
    { id: "profile", label: "My Profile", icon: User, count: null },
  ];

  return (
    <div className="pb-16 sm:pb-20 space-y-6 sm:space-y-10">
      <PageHeroBanner
        eyebrow="Guest Portal"
        title={`Welcome, ${currentUser?.name || "Guest"}`}
        subtitle="Manage your upcoming stays, review saved items, and keep your member profile up to date."
        image={HERO_SLIDES[0]?.url}
      />

      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <nav
          aria-label="Account sections"
          className={`p-1.5 sm:p-2 rounded-2xl border flex overflow-x-auto sm:flex-wrap items-center gap-1.5 sm:gap-2 ${cardSurface}`}
        >
          {SECTION_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`flex-1 min-w-[155px] sm:min-w-[170px] h-10 sm:h-11 px-3 sm:px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? "bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] shadow-sm"
                    : isDark
                      ? "text-slate-300 hover:bg-white/5"
                      : "text-[#182026] hover:bg-stone-100"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md font-mono-code text-[11px] ${
                      active
                        ? "bg-[#F1D399]/20 text-[#F1D399] dark:bg-[#091217]/20 dark:text-[#091217]"
                        : isDark
                          ? "bg-white/10 text-slate-300"
                          : "bg-stone-200/80 text-slate-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {section === "stays" && (
          <GuestStaysTab
            list={list}
            stats={stats}
            rooms={rooms}
            isDark={isDark}
            currency={currency}
            cardSurface={cardSurface}
            onCancelRes={onCancelRes}
          />
        )}

        {section === "wishlist" && (
          <GuestWishlistTab
            savedRooms={savedRooms}
            savedServices={savedServices}
            currency={currency}
            cardSurface={cardSurface}
            onToggleFav={onToggleFav}
            onToggleServiceFav={onToggleServiceFav}
            onOpenService={onOpenService}
            onInspectRoom={onInspectRoom}
            onReserveRoom={onReserveRoom}
            onBrowseSuites={onBrowseSuites}
          />
        )}

        {section === "profile" && (
          <GuestProfileTab
            currentUser={currentUser}
            stats={stats}
            savedRoomsCount={totalSavedCount}
            currency={currency}
            isDark={isDark}
            cardSurface={cardSurface}
            onUpdateProfile={onUpdateProfile}
          />
        )}
      </div>
    </div>
  );
}