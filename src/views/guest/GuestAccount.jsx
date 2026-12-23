'use client';

/**
 * Standard Guest Portal (/account) with 3 dedicated sections:
 * 1. My Stays & Vouchers — Summary KPIs, All/Upcoming/Trash(Cancelled) tabs, QR Receipt modal
 * 2. Saved Wishlist — Clean saved-suites view (photo + key details + Remove/Inspect/Reserve)
 * 3. My Profile — Standard member card with editable personal details & security badge
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  BedDouble,
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  Eye,
  Heart,
  Mail,
  Maximize2,
  Phone,
  Printer,
  QrCode,
  ShieldCheck,
  Trash2,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import { HERO_SLIDES } from '../../data/media';
import { formatMoney, printOfficialReceipt } from '../../utils/helpers';
import { PageHeroBanner, StatusBadge } from '../../components/common/UIPrimitives';
import * as LuxuryReceiptVoucherModule from '../../components/common/LuxuryReceiptVoucher';

const LuxuryReceiptVoucher =
  LuxuryReceiptVoucherModule.LuxuryReceiptVoucher || LuxuryReceiptVoucherModule.default;

const STAY_FILTER_TABS = [
  { id: 'all', label: 'All Stays' },
  { id: 'confirmed', label: 'Upcoming' },
  { id: 'cancelled', label: 'Trash / Cancelled' },
];

export function GuestAccount({
  currentUser,
  reservations = [],
  rooms = [],
  favs = [],
  initialSection = 'stays',
  isDark,
  currency,
  onToggleFav,
  onInspectRoom,
  onReserveRoom,
  onBrowseSuites,
  onCancelRes,
  onUpdateProfile,
}) {
  // Top-level portal section ('stays' | 'wishlist' | 'profile')
  const [section, setSection] = useState(initialSection);
  const [stayTab, setStayTab] = useState('all');
  const [voucherRes, setVoucherRes] = useState(null);
  const [confirmCancelId, setConfirmCancelId] = useState(null);

  // Editable profile form state
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || 'Guest Member',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '+855 12 882 900',
    nationality: currentUser?.nationality || 'Cambodia',
  });

  // Sync section when navigated from SiteHeader dropdown
  useEffect(() => {
    if (initialSection) setSection(initialSection);
  }, [initialSection]);

  // Sync form when user changes
  useEffect(() => {
    if (!currentUser) return;
    setProfileForm((prev) => ({
      ...prev,
      name: currentUser.name || prev.name,
      email: currentUser.email || prev.email,
      phone: currentUser.phone || prev.phone,
    }));
  }, [currentUser]);

  // Filter reservations belonging to the signed-in guest
  const list = useMemo(() => {
    const myBookings = reservations.filter(
      (r) =>
        !currentUser ||
        r.guestEmail === currentUser.email ||
        r.guestName === currentUser.name
    );
    return myBookings.length > 0 ? myBookings : reservations.slice(0, 2);
  }, [reservations, currentUser]);

  // Resolve saved wishlist suites from rooms catalog
  const savedRooms = useMemo(() => {
    return rooms.filter((r) => favs.includes(r.id) || favs.includes(r.code));
  }, [rooms, favs]);

  // Booking KPI metrics
  const stats = useMemo(() => {
    const confirmed = list.filter((r) => String(r.status).toLowerCase() === 'confirmed');
    const cancelled = list.filter((r) => String(r.status).toLowerCase() === 'cancelled');
    const activeSpend = confirmed.reduce((sum, r) => sum + Number(r.total || 0), 0);

    return {
      totalCount: list.length,
      confirmedCount: confirmed.length,
      cancelledCount: cancelled.length,
      activeSpend,
    };
  }, [list]);

  // Filtered stays based on All / Upcoming / Trash
  const visibleStays = useMemo(() => {
    if (stayTab === 'confirmed') {
      return list.filter((r) => String(r.status).toLowerCase() === 'confirmed');
    }
    if (stayTab === 'cancelled') {
      return list.filter((r) => String(r.status).toLowerCase() === 'cancelled');
    }
    return list;
  }, [list, stayTab]);

  const cardSurface = isDark
    ? 'bg-[#111c21] border-white/10'
    : 'bg-white border-[#E5DFD5] shadow-[0_8px_30px_rgb(15,23,42,0.04)]';

  const inputCls = isDark
    ? 'bg-[#0b1215] border-white/15 text-slate-100 focus:border-[#C89B4B]'
    : 'bg-[#FAF8F5] border-stone-300 text-[#182026] focus:border-[#102A34]';

  const handleProfileSave = (e) => {
    e.preventDefault();
    onUpdateProfile?.({
      name: profileForm.name.trim() || currentUser?.name,
      email: profileForm.email.trim() || currentUser?.email,
      phone: profileForm.phone.trim(),
      nationality: profileForm.nationality.trim(),
    });
  };

  const SECTION_TABS = [
    { id: 'stays', label: 'My Stays & Vouchers', icon: CalendarCheck2, count: stats.totalCount },
    { id: 'wishlist', label: 'Saved Wishlist', icon: Heart, count: savedRooms.length },
    { id: 'profile', label: 'My Profile', icon: User, count: null },
  ];

  return (
    <div className="pb-20 space-y-8 sm:space-y-10">
      {/* Guest Portal Hero Banner */}
      <PageHeroBanner
        eyebrow="Guest Portal"
        title={`Welcome, ${currentUser?.name || 'Guest'}`}
        subtitle="Manage your upcoming stays, review saved suites, and keep your member profile up to date."
        image={HERO_SLIDES[0]?.url}
      />

      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Primary Portal Navigation Bar */}
        <nav
          aria-label="Account sections"
          className={`p-2 rounded-2xl border flex flex-wrap items-center gap-2 ${cardSurface}`}
        >
          {SECTION_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`flex-1 min-w-[150px] h-11 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] shadow-sm'
                    : isDark
                    ? 'text-slate-300 hover:bg-white/5'
                    : 'text-[#182026] hover:bg-stone-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md font-mono-code text-[11px] ${
                      active
                        ? 'bg-[#F1D399]/20 text-[#F1D399] dark:bg-[#091217]/20 dark:text-[#091217]'
                        : isDark
                        ? 'bg-white/10 text-slate-300'
                        : 'bg-stone-200/80 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ================================================================
            SECTION 1: MY STAYS & VOUCHERS
           ================================================================ */}
        {section === 'stays' && (
          <div className="space-y-8">
            {/* Summary KPI Cards */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`p-5 rounded-3xl border space-y-2 ${cardSurface}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-65">
                    Total Stays
                  </span>
                  <CalendarCheck2 className="w-4 h-4 text-[#C89B4B]" />
                </div>
                <div className="font-mono-code text-2xl sm:text-3xl font-bold">
                  {stats.totalCount}
                </div>
                <p className="text-xs opacity-65">All recorded reservations</p>
              </div>

              <div className={`p-5 rounded-3xl border space-y-2 ${cardSurface}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-65">
                    Upcoming
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="font-mono-code text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  {stats.confirmedCount}
                </div>
                <p className="text-xs opacity-65">Confirmed &amp; active</p>
              </div>

              <div className={`p-5 rounded-3xl border space-y-2 ${cardSurface}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-65">
                    Trash / Cancelled
                  </span>
                  <Trash2 className="w-4 h-4 text-rose-500" />
                </div>
                <div className="font-mono-code text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400">
                  {stats.cancelledCount}
                </div>
                <p className="text-xs opacity-65">Cancelled bookings</p>
              </div>

              <div className={`p-5 rounded-3xl border space-y-2 ${cardSurface}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-65">
                    Active Spend
                  </span>
                  <CreditCard className="w-4 h-4 text-[#C89B4B]" />
                </div>
                <div className="font-mono-code text-2xl sm:text-3xl font-bold text-[#9a6f1d] dark:text-[#E5C17B]">
                  {formatMoney(stats.activeSpend, currency)}
                </div>
                <p className="text-xs opacity-65">Confirmed stays total</p>
              </div>
            </section>

            {/* Filter Tabs + Direct Booking Trust Badge */}
            <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/80 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                {STAY_FILTER_TABS.map((tab) => {
                  const active = stayTab === tab.id;
                  const count =
                    tab.id === 'all'
                      ? stats.totalCount
                      : tab.id === 'confirmed'
                      ? stats.confirmedCount
                      : stats.cancelledCount;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setStayTab(tab.id);
                        setConfirmCancelId(null);
                      }}
                      className={`h-10 px-4 rounded-2xl text-xs font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#102A34] text-[#F1D399] border-[#102A34] dark:bg-[#C89B4B] dark:text-[#091217] dark:border-[#C89B4B] shadow-sm'
                          : isDark
                          ? 'bg-[#111c21] border-white/10 text-slate-300 hover:border-[#C89B4B]/60'
                          : 'bg-white border-stone-200 text-[#182026] hover:border-[#102A34]/40'
                      }`}
                    >
                      {tab.id === 'cancelled' && <Trash2 className="w-3.5 h-3.5" />}
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-md font-mono-code text-[11px] ${
                          active
                            ? 'bg-[#F1D399]/20 text-[#F1D399] dark:bg-[#091217]/20 dark:text-[#091217]'
                            : isDark
                            ? 'bg-white/10 text-slate-300'
                            : 'bg-stone-100 text-slate-700'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs opacity-75">
                <ShieldCheck className="w-4 h-4 text-[#C89B4B]" />
                <span>Protected Direct Resort Booking</span>
              </div>
            </section>

            {/* Reservations List */}
            <section className="space-y-4">
              {visibleStays.length === 0 ? (
                <div className={`p-12 rounded-3xl border text-center space-y-2 ${cardSurface}`}>
                  <div className="font-luxury text-2xl font-normal">
                    {stayTab === 'cancelled'
                      ? 'Trash is empty'
                      : stayTab === 'confirmed'
                      ? 'No upcoming stays'
                      : 'No reservations found'}
                  </div>
                  <p className="text-xs sm:text-sm opacity-70">
                    {stayTab === 'cancelled'
                      ? 'Cancelled reservations will appear here for your records.'
                      : 'Your confirmed coastal villas and suites will be listed here.'}
                  </p>
                </div>
              ) : (
                visibleStays.map((res) => {
                  const roomObj = rooms.find(
                    (r) => r.id === res.roomId || r.code === res.roomNumber
                  );
                  const thumbUrl =
                    roomObj?.gallery?.[0]?.url || roomObj?.image || HERO_SLIDES[0]?.url;
                  const isCancelled = String(res.status).toLowerCase() === 'cancelled';
                  const isConfirmingCancel = confirmCancelId === res.id;

                  return (
                    <article
                      key={res.id}
                      className={`p-5 sm:p-6 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-5 transition-all ${cardSurface} ${
                        isCancelled ? 'opacity-80' : ''
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <img
                          src={thumbUrl}
                          alt={res.roomName}
                          className="w-full sm:w-28 h-36 sm:h-24 rounded-2xl object-cover shrink-0 bg-stone-200 dark:bg-[#0b1215]"
                        />

                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-code font-bold text-xs sm:text-sm text-[#9a6f1d] dark:text-[#E5C17B]">
                              #{res.id}
                            </span>
                            <StatusBadge status={res.status} isDark={isDark} />
                            <StatusBadge status={res.paymentStatus} isDark={isDark} />
                          </div>

                          <h3 className="font-luxury text-2xl font-semibold leading-snug">
                            {res.roomNumber} · {res.roomName}
                          </h3>

                          <div className="text-xs font-mono-code opacity-75">
                            {res.checkIn} → {res.checkOut} ({res.nights} nights · {res.guests}{' '}
                            guests)
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row sm:items-center md:items-end lg:items-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-stone-200/70 dark:border-white/10">
                        <div className="font-mono-code text-lg font-bold sm:mr-2">
                          {formatMoney(res.total, currency)}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setVoucherRes(res)}
                            className="h-10 px-4 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>Voucher &amp; QR</span>
                          </button>

                          {res.status === 'Confirmed' && !isConfirmingCancel && (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(res.id)}
                              className="h-10 px-4 rounded-xl border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>
                          )}

                          {res.status === 'Confirmed' && isConfirmingCancel && (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onCancelRes?.(res.id);
                                  setConfirmCancelId(null);
                                }}
                                className="h-10 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer transition-colors"
                              >
                                Confirm Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="h-10 px-3 rounded-xl border border-stone-300 dark:border-white/20 text-xs font-bold cursor-pointer"
                              >
                                Keep
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          </div>
        )}

        {/* ================================================================
            SECTION 2: SAVED WISHLIST (DEDICATED SAVED SUITES VIEW)
           ================================================================ */}
        {section === 'wishlist' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-stone-200/80 dark:border-white/10">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9a6f1d] dark:text-[#E5C17B]">
                  CURATED SHORTLIST
                </span>
                <h2 className="font-luxury text-3xl font-normal mt-0.5">
                  Saved Suites &amp; Villas
                </h2>
                <p className="text-xs sm:text-sm opacity-75 mt-1">
                  Review your saved suites at a glance and reserve when you are ready.
                </p>
              </div>
              <span className="text-xs font-mono-code font-bold opacity-75">
                {savedRooms.length} saved item{savedRooms.length === 1 ? '' : 's'}
              </span>
            </div>

            {savedRooms.length === 0 ? (
              <div className={`p-12 rounded-3xl border text-center space-y-4 ${cardSurface}`}>
                <div className="w-12 h-12 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] mx-auto flex items-center justify-center">
                  <Heart className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-luxury text-2xl font-normal">Your wishlist is empty</h3>
                  <p className="text-xs sm:text-sm opacity-70 max-w-md mx-auto">
                    Tap the heart icon on any villa or suite to save it here for quick comparison and booking.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onBrowseSuites}
                  className="h-10 px-5 rounded-xl bg-[#102A34] text-[#F1D399] dark:bg-[#C89B4B] dark:text-[#091217] text-xs font-bold cursor-pointer"
                >
                  Explore Suites →
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedRooms.map((room) => {
                  const imgUrl = room.gallery?.[0]?.url || room.image || HERO_SLIDES[0]?.url;
                  return (
                    <article
                      key={room.id}
                      className={`rounded-3xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 ${cardSurface}`}
                    >
                      <div className="relative h-48 overflow-hidden bg-stone-200 dark:bg-[#0b1215]">
                        <img
                          src={imgUrl}
                          alt={room.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#102A34]/90 text-[#F1D399] text-[10px] font-bold uppercase tracking-wider">
                          {room.category || 'Suite'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleFav?.(room.id)}
                          aria-label={`Remove ${room.name} from wishlist`}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <h3 className="font-luxury text-2xl font-normal leading-snug">
                            {room.name}
                          </h3>

                          {/* Compact key room specs */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs opacity-75">
                            {room.size && (
                              <span className="inline-flex items-center gap-1">
                                <Maximize2 className="w-3.5 h-3.5 text-[#C89B4B]" />
                                {room.size} m²
                              </span>
                            )}
                            {room.capacity && (
                              <span className="inline-flex items-center gap-1">
                                <Users className="w-3.5 h-3.5 text-[#C89B4B]" />
                                {room.capacity} Guests
                              </span>
                            )}
                            {room.bed && (
                              <span className="inline-flex items-center gap-1">
                                <BedDouble className="w-3.5 h-3.5 text-[#C89B4B]" />
                                {room.bed}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="pt-3.5 border-t border-stone-200/75 dark:border-white/10 space-y-3">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[11px] uppercase tracking-wider opacity-65">
                              Nightly Rate
                            </span>
                            <span className="font-mono-code text-base font-bold text-[#9a6f1d] dark:text-[#E5C17B]">
                              {formatMoney(room.price, currency)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onInspectRoom?.(room)}
                              className="flex-1 h-9 px-3 rounded-xl border border-stone-300 dark:border-white/15 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#C89B4B] transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Inspect</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onReserveRoom?.(room)}
                              className="flex-1 h-9 px-3 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
                            >
                              Reserve Now
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ================================================================
            SECTION 3: MY PROFILE & ACCOUNT SETTINGS
           ================================================================ */}
        {section === 'profile' && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Member Identity Card */}
            <div className={`p-6 rounded-3xl border space-y-5 h-fit ${cardSurface}`}>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#102A34] dark:bg-[#C89B4B] text-[#F1D399] dark:text-[#091217] font-mono-code text-xl font-bold flex items-center justify-center uppercase shrink-0">
                  {(profileForm.name || 'G').slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-luxury text-2xl font-semibold truncate">
                    {profileForm.name}
                  </h3>
                  <p className="text-xs opacity-70 truncate">{profileForm.email}</p>
                  <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#C89B4B]/20 text-[#9a6f1d] dark:text-[#E5C17B]">
                    {currentUser?.role === 'owner'
                      ? 'Managing Owner'
                      : currentUser?.role === 'admin'
                      ? 'Front Desk'
                      : 'Verified Guest Member'}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200/75 dark:border-white/10 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="opacity-65">Confirmed Stays</span>
                  <strong className="font-mono-code">{stats.confirmedCount}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="opacity-65">Saved Suites</span>
                  <strong className="font-mono-code">{savedRooms.length}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="opacity-65">Preferred Currency</span>
                  <strong className="font-mono-code">{currency}</strong>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="opacity-85 leading-relaxed">
                  Your account is protected with direct resort reservation verification.
                </span>
              </div>
            </div>

            {/* Right Editable Personal Information Form */}
            <form
              onSubmit={handleProfileSave}
              className={`lg:col-span-2 p-6 sm:p-7 rounded-3xl border space-y-5 ${cardSurface}`}
            >
              <div className="pb-3 border-b border-stone-200/75 dark:border-white/10">
                <h3 className="font-luxury text-2xl font-semibold">Personal Information</h3>
                <p className="text-xs opacity-70 mt-0.5">
                  These details are pre-filled automatically during express check-in and booking.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs font-semibold">
                  <span className="opacity-75">Full Name</span>
                  <div className="relative">
                    <User className="w-4 h-4 opacity-50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, name: e.target.value }))
                      }
                      className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-xs font-medium outline-none ${inputCls}`}
                    />
                  </div>
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span className="opacity-75">Email Address</span>
                  <div className="relative">
                    <Mail className="w-4 h-4 opacity-50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, email: e.target.value }))
                      }
                      className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-xs font-medium outline-none ${inputCls}`}
                    />
                  </div>
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span className="opacity-75">Phone Number</span>
                  <div className="relative">
                    <Phone className="w-4 h-4 opacity-50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-xs font-medium outline-none ${inputCls}`}
                    />
                  </div>
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span className="opacity-75">Country / Region</span>
                  <input
                    type="text"
                    value={profileForm.nationality}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, nationality: e.target.value }))
                    }
                    className={`w-full h-11 px-3.5 rounded-xl border text-xs font-medium outline-none ${inputCls}`}
                  />
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="h-11 px-6 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold cursor-pointer transition-colors"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </section>
        )}
      </div>

      {/* Voucher & QR Receipt Modal */}
      {voucherRes && (
        <div
          onClick={() => setVoucherRes(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full space-y-4"
          >
            {LuxuryReceiptVoucher ? (
              <LuxuryReceiptVoucher
                reservation={voucherRes}
                room={rooms.find(
                  (r) => r.id === voucherRes.roomId || r.code === voucherRes.roomNumber
                )}
                isDark={isDark}
                currency={currency}
              />
            ) : (
              <div className="p-6 rounded-2xl bg-[#111c21] text-white text-sm border border-white/10">
                Receipt voucher component could not be loaded.
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => printOfficialReceipt(voucherRes, currency)}
                className="h-10 px-5 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setVoucherRes(null)}
                className="h-10 px-5 rounded-xl bg-white/15 text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}