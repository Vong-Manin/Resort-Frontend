'use client';

/**
 * Shared modern top navigation header for Sea Breeze Resort.
 * Preserves the floating glass pill-on-scroll design, animated sliding gold
 * indicator, Home Quick-Jump menu, 6-language switcher, notification bell,
 * user profile dropdown, and adds the primary Book Now CTA.
 */

import React from 'react';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Waves,
  X,
} from 'lucide-react';
import { LanguageAndThemeBar } from '../common/LanguageAndThemeBar';
import { NotificationBellMenu } from '../common/NotificationBellMenu';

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
  notifications,
  onMarkNotificationsRead,
  onClickNotification,
  currentUser,
  favs,
  profileOpen,
  setProfileOpen,
  profileRef,
  mobileMenu,
  setMobileMenu,
  navigate,
  jumpToHomeSection,
  onOpenAuth,
  onSwitchPortal,
  onSignOut,
}) {
  return (
    <header
      className={`sticky top-0 z-40 overflow-visible transition-all duration-300 ${
        isScrolled
          ? 'h-16 bg-transparent border-b border-transparent shadow-none pointer-events-none'
          : isDark
          ? 'h-20 bg-[#0b1215] border-b border-white/10'
          : 'h-20 bg-[#FAF8F5] border-b border-[#E5DFD5]'
      }`}
    >
      <div className="max-w-[1380px] h-full mx-auto px-6 lg:px-10 flex items-center justify-between gap-4">
        {/* Brand mark */}
        <div
          className={`pointer-events-auto transition-all duration-300 ${
            isScrolled
              ? 'rounded-full px-3.5 py-1.5 bg-white/75 dark:bg-[#0b1215]/75 backdrop-blur-md border border-white/70 dark:border-white/15 shadow-[0_8px_30px_rgba(15,23,42,0.08)]'
              : ''
          }`}
        >
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-3 cursor-pointer text-left shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60"
          >
            <div className={`${isScrolled ? 'w-9 h-9' : 'w-11 h-11'} rounded-full bg-[#102A34] flex items-center justify-center shadow-sm transition-all duration-300`}>
              <Waves className="w-5 h-5 text-[#E5C17B]" />
            </div>
            <div>
              <div className={`font-luxury ${isScrolled ? 'text-xl' : 'text-2xl'} font-semibold leading-none transition-all duration-300`}>
                {t.brand}
              </div>
              <div className="text-[10px] font-bold tracking-[0.22em] text-[#C89B4B] uppercase mt-0.5">
                {t.tagline}
              </div>
            </div>
          </button>
        </div>

        {/* Center sliding-pill navigation */}
        <nav
          ref={navContainerRef}
          className={`pointer-events-auto relative hidden lg:flex items-center gap-1 rounded-full px-2 py-1.5 backdrop-blur-md border overflow-visible transition-all duration-300 ${
            isScrolled
              ? 'bg-white/75 dark:bg-[#0b1215]/75 border-white/70 dark:border-white/15 shadow-[0_8px_30px_rgba(15,23,42,0.08)]'
              : isDark
              ? 'bg-[#132026]/90 border-white/15 shadow-sm'
              : 'bg-white/90 border-stone-200/80 shadow-sm'
          }`}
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
              ? 'text-[#0b1215] font-bold'
              : isDark
              ? 'text-slate-200 hover:text-white'
              : 'text-[#182026] hover:text-[#102A34]';

            if (lk.id === 'home') {
              return (
                <div key={lk.id} className="relative group/home">
                  <button
                    ref={(el) => {
                      navBtnRefs.current[lk.id] = el;
                    }}
                    type="button"
                    onClick={() => navigate('home')}
                    className={`relative z-10 px-4 py-2 rounded-full text-[14px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${linkTextClass}`}
                  >
                    <span>{lk.label}</span>
                    {active && (
                      <ChevronDown className="w-3.5 h-3.5 opacity-70 transition-transform duration-200 group-hover/home:rotate-180" />
                    )}
                    {!active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 left-4 right-4 h-[2px] rounded-full bg-[#c9a96e] origin-center scale-x-0 group-hover/home:scale-x-100 transition-transform duration-300 ease-out"
                      />
                    )}
                  </button>

                  {active && (
                    <div className="absolute left-0 top-full pt-2 w-64 opacity-0 invisible translate-y-1 group-hover/home:opacity-100 group-hover/home:visible group-hover/home:translate-y-0 transition-all duration-200 z-50">
                      <div
                        className={`rounded-2xl p-3 border shadow-2xl z-50 ${
                          isDark
                            ? 'bg-[#0f1c22] border-[#d4b475]/35 text-slate-100'
                            : 'bg-[#faf7f0] border-[#c9a96e]/35 text-[#182026]'
                        }`}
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
                                  ? 'text-slate-200 hover:bg-[#c9a96e]/15 hover:text-[#d4b475]'
                                  : 'text-[#182026] hover:bg-[#c9a96e]/12 hover:text-[#9a7836]'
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
                className={`group/nav relative z-10 px-3.5 py-2 rounded-full text-[14px] font-semibold cursor-pointer transition-colors duration-300 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${linkTextClass}`}
              >
                <span>{lk.label}</span>
                {!active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-3.5 right-3.5 h-[2px] rounded-full bg-[#c9a96e] origin-center scale-x-0 group-hover/nav:scale-x-100 transition-transform duration-300 ease-out"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right utilities + Book Now + Auth/Profile */}
        <div
          className={`pointer-events-auto flex items-center gap-2 sm:gap-2.5 transition-all duration-300 ${
            isScrolled
              ? 'rounded-full px-2.5 py-1.5 bg-white/75 dark:bg-[#0b1215]/75 backdrop-blur-md border border-white/70 dark:border-white/15 shadow-[0_8px_30px_rgba(15,23,42,0.08)]'
              : ''
          }`}
        >
          <div className="hidden xl:flex items-center gap-2">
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

          <NotificationBellMenu
            notifications={notifications}
            onMarkRead={onMarkNotificationsRead}
            onClickItem={onClickNotification}
            isDark={isDark}
            large={true}
          />

          {/* Primary Book Now CTA */}
          <button
            type="button"
            onClick={() => navigate('suites')}
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 sm:px-5 rounded-full bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold tracking-wide shadow-sm cursor-pointer transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60"
          >
            {t.nav.bookNow || 'Book Now'}
          </button>

          {currentUser?.role === 'owner' && (
            <button
              type="button"
              onClick={() => onSwitchPortal('owner')}
              className="h-10 px-3.5 rounded-full bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] border border-[#C89B4B]/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Owner</span>
            </button>
          )}

          {currentUser ? (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-expanded={profileOpen}
                className={`h-10 pl-1.5 pr-3 rounded-full border text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                  isDark
                    ? 'bg-[#111c21]/90 border-white/15 text-slate-100 hover:border-[#C89B4B]'
                    : 'bg-white/90 border-[#DCD5C9] text-[#102A34] hover:border-[#C89B4B]'
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#102A34] dark:bg-[#C89B4B] text-[#F1D399] dark:text-[#091217] font-mono-code text-[11px] font-bold flex items-center justify-center uppercase">
                  {(currentUser.name || 'G').slice(0, 2)}
                </span>
                <span className="hidden sm:inline max-w-[100px] truncate">{currentUser.name}</span>
                <ChevronDown className={`w-3.5 h-3.5 opacity-65 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && (
                <div
                  className={`absolute right-0 top-full mt-2.5 w-64 rounded-2xl border shadow-2xl z-50 overflow-hidden ${
                    isDark
                      ? 'bg-[#0f1c22] border-[#d4b475]/30 text-slate-100'
                      : 'bg-[#faf7f0] border-[#c9a96e]/35 text-[#182026]'
                  }`}
                >
                  <div className="px-4 py-3.5 border-b border-[#c9a96e]/20">
                    <div className="text-sm font-bold truncate">{currentUser.name}</div>
                    <div className="text-[11px] opacity-65 truncate">{currentUser.email}</div>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#c9a96e]/20 text-[#9a7836] dark:text-[#d4b475]">
                      {currentUser.role === 'owner'
                        ? 'Managing Owner'
                        : currentUser.role === 'admin'
                        ? 'Front Desk'
                        : 'Guest Member'}
                    </span>
                  </div>

                  <div className="p-2 space-y-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('account');
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#c9a96e]/12'}`}
                    >
                      <User className="w-4 h-4 text-[#C89B4B]" />
                      <span>{t.nav.myStays} &amp; QR Vouchers</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('suites');
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#c9a96e]/12'}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="w-4 h-4 text-[#C89B4B]" />
                        <span>Saved Wishlist</span>
                      </span>
                      <span className="font-mono-code text-[11px] px-1.5 py-0.5 rounded-full bg-[#c9a96e]/15 text-[#C89B4B]">
                        {favs.length}
                      </span>
                    </button>

                    {currentUser.role === 'owner' && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onSwitchPortal('owner');
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#c9a96e]/12'}`}
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#C89B4B]" />
                        <span>Owner Console</span>
                      </button>
                    )}

                    {currentUser.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onSwitchPortal('admin');
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#c9a96e]/12'}`}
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
                        isDark ? 'text-rose-400 hover:bg-rose-500/15' : 'text-rose-600 hover:bg-rose-50'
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
              className={`h-10 px-4 sm:px-5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                isDark
                  ? 'bg-[#111c21]/90 border-white/15 text-white hover:border-[#C89B4B]'
                  : 'bg-white/90 border-[#DCD5C9] text-[#102A34] hover:border-[#C89B4B]'
              }`}
            >
              <User className="w-3.5 h-3.5 text-[#C89B4B]" /> {t.nav.signIn}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle Menu"
            className={`lg:hidden w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
              isDark ? 'bg-[#111c21]/90 border-white/15' : 'bg-white/90 border-[#DCD5C9]'
            }`}
          >
            {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenu && (
        <div
          className={`pointer-events-auto lg:hidden border-b px-5 py-5 space-y-5 max-h-[calc(100vh-5rem)] overflow-y-auto backdrop-blur-xl shadow-2xl ${
            isDark ? 'bg-[#0b1215]/95 border-white/10' : 'bg-[#faf8f4]/95 border-stone-200/80'
          }`}
        >
          <div className="grid grid-cols-2 gap-2">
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
                        ? 'bg-[#d4b475] text-[#0b1215] border-[#d4b475]'
                        : 'bg-[#102A34] text-white border-[#102A34]'
                      : isDark
                      ? 'bg-[#111c21] border-white/10 text-slate-200'
                      : 'bg-white border-stone-200/80 text-[#182026]'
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
              navigate('suites');
            }}
            className="w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            {t.nav.bookNow || 'Book Now'}
          </button>

          <div className="pt-3 border-t border-slate-500/15 space-y-2.5">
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
                      ? 'bg-[#111c21] border-white/10 text-slate-200 hover:border-[#d4b475]'
                      : 'bg-white border-stone-200 text-[#182026] hover:border-[#c9a96e]'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          <div className="xl:hidden pt-3 border-t border-slate-500/15 flex items-center justify-between">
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
