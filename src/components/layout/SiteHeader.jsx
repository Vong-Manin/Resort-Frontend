"use client";

/**
 * src/components/layout/SiteHeader.jsx
 * --------------------------------------------------------------------------
 * Reviewer Note:
 * Shared top navigation header for Sea Breeze Resort.
 * - Passes `rooms` and `services` into NotificationBellMenu so booking/order
 *   notifications render real photo thumbnails instead of generic icons.
 * - Displays a sleek crimson-red badge on the Profile pill ONLY for unread/new
 *   wishlist additions (`unreadWishlistCount > 0`), and shows the unread count
 *   in crimson on the Saved Wishlist row until opened.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { LanguageAndThemeBar } from "../common/LanguageAndThemeBar";
import { NotificationBellMenu } from "../common/NotificationBellMenu";

// === SECTION 2: SITE HEADER COMPONENT ===
export function SiteHeader({
  t,
  isDark,
  setIsDark,
  isScrolled,
  page,
  activeNavId,
  navLinks,
  homeQuickSections,
  navContainerRef,
  navBtnRefs,
  pillStyle,
  lang,
  setLang,
  currency,
  setCurrency,
  rooms = [],
  services = [],
  notifications,
  onMarkNotificationsRead,
  onClickNotification,
  onDeleteNotification,
  onClearNotifications,
  currentUser,
  favs = [],
  unreadWishlistCount = 0,
  profileOpen,
  setProfileOpen,
  profileRef,
  mobileMenu,
  setMobileMenu,
  navigate,
  onOpenAccountSection,
  jumpToHomeSection,
  onOpenAuth,
  onSwitchPortal,
  onSignOut,
}) {
  // --- 2A. Local State & Outside-Click Handler (Preferences Popover) ---
  const [prefsOpen, setPrefsOpen] = useState(false);
  const prefsRef = useRef(null);

  useEffect(() => {
    if (!prefsOpen) return;
    const onOutside = (e) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target)) {
        setPrefsOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setPrefsOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [prefsOpen]);

  const goToAccountSection = (section) => {
    setProfileOpen(false);
    if (onOpenAccountSection) {
      onOpenAccountSection(section);
    } else {
      navigate("account");
    }
  };

  // --- 2B. Theme Surface Tokens & Unread Wishlist Badge State ---
  const hasUnreadWishlist = unreadWishlistCount > 0;
  const unreadBadgeText =
    unreadWishlistCount > 99 ? "99+" : unreadWishlistCount;
  const displayWishlistCount = favs.length > 99 ? "99+" : favs.length;

  const islandScrolledCls = isDark
    ? "bg-[#111c21] border-white/20 shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
    : "bg-white border-stone-200 shadow-[0_8px_28px_rgba(15,23,42,0.10)]";

  const islandIdleCls = "bg-transparent border-transparent shadow-none";

  const navBarCls = isScrolled
    ? islandScrolledCls
    : isDark
      ? "bg-[#132026] border-white/10 shadow-sm"
      : "bg-white border-stone-200/80 shadow-sm";

  const dropdownSurfaceCls = isDark
    ? "bg-[#0f1c22] border-[#d4b475]/30 text-slate-100"
    : "bg-[#faf7f0] border-[#c9a96e]/40 text-[#182026]";

  const controlBtnCls = isDark
    ? "bg-[#111c21] border-white/20 text-slate-100 hover:border-[#C89B4B]"
    : "bg-white border-[#DCD5C9] text-[#102A34] hover:border-[#C89B4B]";

  // === SECTION 3: HEADER RENDER ===
  return (
    <header
      className={`sticky top-0 z-[60] h-16 sm:h-20 overflow-visible transition-[background-color,border-color] duration-300 ${
        isScrolled
          ? "bg-transparent border-b border-transparent pointer-events-none"
          : isDark
            ? "bg-[#0b1215] border-b border-white/10"
            : "bg-[#FAF8F5] border-b border-[#E5DFD5]"
      }`}
    >
      <div className="max-w-[1400px] h-full mx-auto px-2.5 sm:px-5 lg:px-6 xl:px-10 flex items-center justify-between gap-1.5 sm:gap-2 xl:gap-4">
        {/* --- 3A. Brand Pill --- */}
        <div
          className={`pointer-events-auto min-w-0 shrink rounded-full px-1.5 sm:px-3 xl:px-3.5 py-1 sm:py-1.5 border transition-[background-color,border-color,box-shadow] duration-300 ${
            isScrolled ? islandScrolledCls : islandIdleCls
          }`}
        >
          <button
            type="button"
            onClick={() => navigate("home")}
            className="flex items-center gap-2 sm:gap-2.5 xl:gap-3 min-w-0 cursor-pointer text-left rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 xl:w-14 xl:h-14 rounded-full overflow-hidden shrink-0 ring-1 ring-[#C89B4B]/50 bg-[#FAF8F5] shadow-sm">
              <img
                src="/logo.svg"
                alt={t.brand}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div
                className={`font-luxury text-base sm:text-xl xl:text-2xl font-semibold leading-none truncate ${
                  isDark ? "text-white" : "text-[#102A34]"
                }`}
              >
                {t.brand}
              </div>
              <div className="hidden sm:block text-[9px] xl:text-[10px] font-bold tracking-[0.14em] xl:tracking-[0.22em] text-[#C89B4B] uppercase mt-1 truncate">
                {t.tagline}
              </div>
            </div>
          </button>
        </div>

        {/* --- 3B. Center Sliding-Pill Navigation --- */}
        <nav
          ref={navContainerRef}
          aria-label="Primary Navigation"
          className={`pointer-events-auto shrink-0 relative hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full px-1.5 xl:px-2 py-1.5 border overflow-visible transition-[background-color,border-color,box-shadow] duration-300 ${navBarCls}`}
        >
          <div
            aria-hidden="true"
            className="absolute top-1.5 bottom-1.5 rounded-full bg-[#d4b475] shadow-sm pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />

          {navLinks.map((lk) => {
            const active = activeNavId === lk.id;
            const linkTextClass = active
              ? "text-[#0b1215] font-bold"
              : isDark
                ? "text-slate-200 hover:text-white"
                : "text-[#182026] hover:text-[#102A34]";

            if (lk.id === "home") {
              return (
                <div key={lk.id} className="relative group/home shrink-0">
                  <button
                    ref={(el) => {
                      navBtnRefs.current[lk.id] = el;
                    }}
                    type="button"
                    onClick={() => navigate("home")}
                    className={`relative z-10 px-2.5 xl:px-4 py-2 rounded-full text-[12px] xl:text-[14px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${linkTextClass}`}
                  >
                    <span>{lk.label}</span>
                    {active && (
                      <ChevronDown className="w-3.5 h-3.5 opacity-70 transition-transform duration-200 group-hover/home:rotate-180" />
                    )}
                    {!active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 left-2.5 right-2.5 xl:left-4 xl:right-4 h-[2px] rounded-full bg-[#c9a96e] origin-center scale-x-0 group-hover/home:scale-x-100 transition-transform duration-300 ease-out"
                      />
                    )}
                  </button>

                  {active && (
                    <div className="absolute left-0 top-full pt-2.5 w-64 opacity-0 invisible translate-y-1 group-hover/home:opacity-100 group-hover/home:visible group-hover/home:translate-y-0 transition-all duration-200 z-[70]">
                      <div
                        className={`rounded-2xl p-3 border shadow-2xl ${dropdownSurfaceCls}`}
                      >
                        <div className="px-3.5 pb-2.5 mb-2 border-b border-[#c9a96e]/20 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C89B4B]">
                          Quick Jump · Home
                        </div>
                        <div className="space-y-0.5">
                          {homeQuickSections.map((sec) => (
                            <button
                              key={sec.id}
                              type="button"
                              onClick={() => jumpToHomeSection(sec.id)}
                              className={`group/item w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                                isDark
                                  ? "text-slate-200 hover:bg-[#c9a96e]/20 hover:text-[#d4b475]"
                                  : "text-[#182026] hover:bg-[#c9a96e]/10 hover:text-[#9a7836]"
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-[#c9a96e] opacity-0 scale-75 group-hover/item:opacity-100 group-hover/item:scale-100 transition-all duration-200 shrink-0"
                              />
                              <span>{sec.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={lk.id}
                ref={(el) => {
                  navBtnRefs.current[lk.id] = el;
                }}
                type="button"
                onClick={() => navigate(lk.id)}
                className={`group/nav relative z-10 shrink-0 px-2 xl:px-3.5 py-2 rounded-full text-[12px] xl:text-[14px] font-semibold cursor-pointer transition-colors duration-300 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${linkTextClass}`}
              >
                <span>{lk.label}</span>
                {!active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-2 right-2 xl:left-3.5 xl:right-3.5 h-[2px] rounded-full bg-[#c9a96e] origin-center scale-x-0 group-hover/nav:scale-x-100 transition-transform duration-300 ease-out"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* --- 3C. Right Utilities + Book Now + Auth/Profile --- */}
        <div
          className={`pointer-events-auto shrink-0 flex items-center gap-1 sm:gap-2 xl:gap-2.5 rounded-full px-1 sm:px-2 xl:px-2.5 py-1 sm:py-1.5 border transition-[background-color,border-color,box-shadow] duration-300 ${
            isScrolled ? islandScrolledCls : islandIdleCls
          }`}
        >
          <div className="hidden xl:flex items-center gap-2 shrink-0">
            <LanguageAndThemeBar
              lang={lang}
              setLang={setLang}
              isDark={isDark}
              setIsDark={setIsDark}
              currency={currency}
              setCurrency={setCurrency}
              large={true}
            />
          </div>

          <div
            ref={prefsRef}
            className="relative hidden lg:flex xl:hidden shrink-0"
          >
            <button
              type="button"
              onClick={() => setPrefsOpen((o) => !o)}
              aria-label="Language, currency and theme"
              aria-expanded={prefsOpen}
              className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${controlBtnCls}`}
            >
              <Globe className="w-4 h-4 text-[#C89B4B]" />
            </button>

            {prefsOpen && (
              <div
                className={`absolute right-0 top-full mt-2.5 p-3 rounded-2xl border shadow-2xl z-[70] whitespace-nowrap ${dropdownSurfaceCls}`}
              >
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C89B4B] mb-2 px-1">
                  Preferences
                </div>
                <LanguageAndThemeBar
                  lang={lang}
                  setLang={setLang}
                  isDark={isDark}
                  setIsDark={setIsDark}
                  currency={currency}
                  setCurrency={setCurrency}
                />
              </div>
            )}
          </div>

          {/* Notification Bell Dropdown with real room/service thumbnails */}
          <NotificationBellMenu
            notifications={notifications}
            rooms={rooms}
            services={services}
            onMarkRead={onMarkNotificationsRead}
            onClickItem={onClickNotification}
            onDeleteItem={onDeleteNotification}
            onClearAll={onClearNotifications}
            isDark={isDark}
            large={false}
          />

          <button
            type="button"
            onClick={() => navigate("suites")}
            className="hidden md:inline-flex items-center justify-center h-9 sm:h-10 px-3.5 xl:px-5 rounded-full bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold tracking-wide shadow-sm cursor-pointer transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60"
          >
            {t.nav.bookNow || "Book Now"}
          </button>

          {currentUser?.role === "owner" && (
            <button
              type="button"
              onClick={() => onSwitchPortal("owner")}
              title="Owner Console"
              className="h-9 sm:h-10 px-2.5 sm:px-3 xl:px-3.5 rounded-full bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] border border-[#C89B4B]/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Owner</span>
            </button>
          )}

          {currentUser ? (
            <div ref={profileRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-expanded={profileOpen}
                className={`relative h-9 sm:h-10 pl-1 sm:pl-1.5 pr-2 sm:pr-2.5 xl:pr-3 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 xl:gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${controlBtnCls}`}
              >
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name || "Profile"}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-[#C89B4B]/60 shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#102A34] text-[#F1D399] font-mono-code text-[11px] font-bold flex items-center justify-center uppercase shrink-0">
                    {(currentUser.name || "G").slice(0, 2)}
                  </span>
                )}
                <span className="hidden sm:inline max-w-[68px] xl:max-w-[100px] truncate">
                  {currentUser.name}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 shrink-0 transition-transform duration-200 ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />

                {hasUnreadWishlist && (
                  <span
                    aria-label={`${unreadWishlistCount} new saved items`}
                    className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B91C1C] text-white font-mono-code text-[10px] font-bold leading-none flex items-center justify-center shadow-sm ring-2 ${
                      isDark ? "ring-[#0b1215]" : "ring-[#FAF8F5]"
                    }`}
                  >
                    {unreadBadgeText}
                  </span>
                )}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className={`absolute right-0 top-full mt-2.5 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border shadow-2xl z-[70] overflow-hidden ${dropdownSurfaceCls}`}
                >
                  <div className="px-4 py-3.5 border-b border-[#c9a96e]/20 flex items-center gap-3">
                    {currentUser.avatar ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name || "Profile"}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-[#C89B4B]/60 shrink-0"
                      />
                    ) : (
                      <span className="w-10 h-10 rounded-full bg-[#102A34] text-[#F1D399] font-mono-code text-xs font-bold flex items-center justify-center uppercase shrink-0">
                        {(currentUser.name || "G").slice(0, 2)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-[11px] opacity-70 truncate">
                        {currentUser.email}
                      </div>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#c9a96e]/20 ${
                          isDark ? "text-[#d4b475]" : "text-[#9a7836]"
                        }`}
                      >
                        {currentUser.role === "owner"
                          ? "Managing Owner"
                          : currentUser.role === "admin"
                            ? "Front Desk"
                            : "Guest Member"}
                      </span>
                    </div>
                  </div>

                  <div className="p-2 space-y-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => goToAccountSection("stays")}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${
                        isDark ? "hover:bg-white/10" : "hover:bg-[#c9a96e]/10"
                      }`}
                    >
                      <User className="w-4 h-4 text-[#C89B4B]" />
                      <span>{t.nav.myStays} &amp; QR Vouchers</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToAccountSection("wishlist")}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${
                        isDark ? "hover:bg-white/10" : "hover:bg-[#c9a96e]/10"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <ShoppingBag className="w-4 h-4 text-[#C89B4B]" />
                        <span>Saved Wishlist</span>
                      </span>
                      <span
                        className={`min-w-[22px] h-[22px] px-1.5 rounded-full font-mono-code text-[11px] font-bold inline-flex items-center justify-center transition-colors ${
                          hasUnreadWishlist
                            ? "bg-[#B91C1C] text-white shadow-xs"
                            : "bg-[#c9a96e]/20 text-[#C89B4B]"
                        }`}
                      >
                        {hasUnreadWishlist
                          ? unreadBadgeText
                          : displayWishlistCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToAccountSection("profile")}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${
                        isDark ? "hover:bg-white/10" : "hover:bg-[#c9a96e]/10"
                      }`}
                    >
                      <Settings className="w-4 h-4 text-[#C89B4B]" />
                      <span>My Profile &amp; Settings</span>
                    </button>

                    {currentUser.role === "owner" && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onSwitchPortal("owner");
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${
                          isDark ? "hover:bg-white/10" : "hover:bg-[#c9a96e]/10"
                        }`}
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#C89B4B]" />
                        <span>Owner Console</span>
                      </button>
                    )}

                    {currentUser.role === "admin" && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onSwitchPortal("admin");
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${
                          isDark ? "hover:bg-white/10" : "hover:bg-[#c9a96e]/10"
                        }`}
                      >
                        <LayoutDashboard className="w-4 h-4 text-teal-400" />
                        <span>Front Desk Portal</span>
                      </button>
                    )}
                  </div>

                  <div className="p-2 border-t border-[#c9a96e]/20">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSignOut();
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-bold cursor-pointer transition-colors ${
                        isDark
                          ? "text-rose-400 hover:bg-rose-500/10"
                          : "text-rose-600 hover:bg-rose-50"
                      }`}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className={`h-9 sm:h-10 px-2.5 sm:px-3.5 xl:px-5 rounded-full border text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${controlBtnCls}`}
            >
              <User className="w-3.5 h-3.5 text-[#C89B4B] shrink-0" />
              <span>{t.nav.signIn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle Menu"
            aria-expanded={mobileMenu}
            className={`lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${controlBtnCls}`}
          >
            {mobileMenu ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* === SECTION 4: MOBILE & TABLET NAVIGATION DRAWER === */}
      {mobileMenu && (
        <div
          className={`pointer-events-auto lg:hidden border-b px-4 sm:px-6 py-5 space-y-5 max-h-[calc(100vh-4rem)] sm:max-h-[calc(100vh-5rem)] overflow-y-auto shadow-2xl ${
            isDark
              ? "bg-[#0b1215] border-white/10 text-slate-100"
              : "bg-[#FAF8F5] border-stone-200/80 text-[#182026]"
          }`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {navLinks.map((lk) => {
              const active = page === lk.id;
              return (
                <button
                  key={lk.id}
                  type="button"
                  onClick={() => navigate(lk.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-semibold border transition-colors cursor-pointer ${
                    active
                      ? isDark
                        ? "bg-[#d4b475] text-[#0b1215] border-[#d4b475]"
                        : "bg-[#102A34] text-white border-[#102A34]"
                      : isDark
                        ? "bg-[#111c21] border-white/10 text-slate-200"
                        : "bg-white border-stone-200/80 text-[#182026]"
                  }`}
                >
                  {lk.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenu(false);
              navigate("suites");
            }}
            className="w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            {t.nav.bookNow || "Book Now"}
          </button>

          <div className="pt-3 border-t border-slate-500/20 space-y-2.5">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C89B4B]">
              Quick Jump · Home Sections
            </div>
            <div className="flex flex-wrap gap-2">
              {homeQuickSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpToHomeSection(sec.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                    isDark
                      ? "bg-[#111c21] border-white/10 text-slate-200 hover:border-[#d4b475]"
                      : "bg-white border-stone-200 text-[#182026] hover:border-[#c9a96e]"
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-500/20 flex flex-wrap items-center justify-between gap-2">
            <LanguageAndThemeBar
              lang={lang}
              setLang={setLang}
              isDark={isDark}
              setIsDark={setIsDark}
              currency={currency}
              setCurrency={setCurrency}
            />
          </div>
        </div>
      )}
    </header>
  );
}
