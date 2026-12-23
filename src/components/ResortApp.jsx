'use client';

/**
 * Root client application orchestrator for Sea Breeze Resort (Next.js App Router).
 * - Manages top-level navigation with clean URL sync & instant scroll reset
 * - Manages theme, language (EN/KH/ZH/JA/KO/FR), currency, and role-based portal switching
 * - Syncs shared rooms & services data from the Laravel API (MySQL)
 * - Hysteresis scroll tracking for stable sticky header & sticky Back-to-Top button
 * - Mobile-safe floating controls, Compare Suites modal (swipeable on mobile), Service modal & Concierge drawer
 */

// === SECTION 1: IMPORTS & SAFE COMPONENT RESOLUTION ===
import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  Lock,
  MessageCircle,
  Scale,
  X,
} from 'lucide-react';
import { INITIAL_ROOMS } from '../data/rooms';
import { INITIAL_SERVICES } from '../data/services';
import {
  INITIAL_RESERVATIONS,
  INITIAL_SERVICE_BOOKINGS,
  INITIAL_REQUESTS,
  DEFAULT_STAFF,
  DEFAULT_INVENTORY,
  DEFAULT_EXPENSES,
  DEFAULT_LOGS,
} from '../data/mockOperations';
import { TRANSLATIONS } from '../data/translations';
import { formatMoney } from '../utils/helpers';
import { resortApi } from '../lib/api';

import { SiteHeader } from './layout/SiteHeader';
import { SiteFooter } from './layout/SiteFooter';
import { AuthSplitModal } from './modals/AuthSplitModal';

import { GuestHome } from '../views/guest/GuestHome';
import { GuestSuites } from '../views/guest/GuestSuites';
import { GuestRoomDetail } from '../views/guest/GuestRoomDetail';
import { GuestBookingFlow } from '../views/guest/GuestBookingFlow';
import { GuestRestaurant } from '../views/guest/GuestRestaurant';
import { GuestActivities } from '../views/guest/GuestActivities';
import { GuestGallery } from '../views/guest/GuestGallery';
import { GuestAbout } from '../views/guest/GuestAbout';
import { GuestContact } from '../views/guest/GuestContact';
// Safe import: supports both named (`export function GuestAccount`) and default (`export default`) exports
import * as GuestAccountModule from '../views/guest/GuestAccount';
import { OwnerSuite } from '../views/owner/OwnerSuite';
import { AdminDesk } from '../views/admin/AdminDesk';

const GuestAccount = GuestAccountModule.GuestAccount || GuestAccountModule.default;

// === SECTION 2: ROUTE CONSTANTS & SCROLL HELPERS ===
const VALID_PAGES = new Set([
  'home',
  'suites',
  'restaurant',
  'activities',
  'gallery',
  'about',
  'contact',
  'account',
]);

function resolvePageFromSlug(slug) {
  const first = Array.isArray(slug) ? slug[0] : slug;
  if (!first) return 'home';
  const normalized = String(first).toLowerCase();
  return VALID_PAGES.has(normalized) ? normalized : 'home';
}

function jumpToTopInstant() {
  if (typeof window === 'undefined') return;
  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.setAttribute('data-route-transition', 'instant');
  html.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      html.style.scrollBehavior = prevBehavior || '';
      html.removeAttribute('data-route-transition');
    });
  });
}

// === SECTION 3: MAIN RESORT APP COMPONENT ===
export function ResortApp({ initialSlug = [] }) {
  // --- 3A. Global UI Preferences & Navigation State ---
  const [lang, setLang] = useState('EN');
  const [isDark, setIsDark] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [portalMode, setPortalMode] = useState('guest');
  const [page, setPage] = useState(() => resolvePageFromSlug(initialSlug));
  const [accountSection, setAccountSection] = useState('stays');

  // --- 3B. Selection, Comparison & Drawer States ---
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [searchCriteria, setSearchCriteria] = useState(null);
  const [favs, setFavs] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const [screenLocked, setScreenLocked] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [pendingAnchor, setPendingAnchor] = useState(null);

  // --- 3C. Animated Header Navigation Pill Refs ---
  const navContainerRef = useRef(null);
  const navBtnRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  // --- 3D. Authentication State ---
  const [currentUser, setCurrentUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  // --- 3E. Shared Resort & Operations Data ---
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [reservations, setReservations] = useState(INITIAL_RESERVATIONS);
  const [serviceBookings, setServiceBookings] = useState(INITIAL_SERVICE_BOOKINGS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [staff] = useState(DEFAULT_STAFF);
  const [inventory, setInventory] = useState(DEFAULT_INVENTORY);
  const [expenses, setExpenses] = useState(DEFAULT_EXPENSES);
  const [permissions, setPermissions] = useState({
    schedules: true,
    inventory: true,
    payments: true,
    refunds: false,
    cancelBookings: true,
  });
  const [logs, setLogs] = useState(DEFAULT_LOGS);
  const [notifications, setNotifications] = useState([
    {
      id: 'N-1',
      title: 'Welcome to Sea Breeze Resort',
      body: 'Sign in to reserve villas and receive express QR check-in vouchers.',
      time: 'Now',
      read: false,
      target: 'suites',
    },
  ]);
  const [toast, setToast] = useState('');

  const t = TRANSLATIONS[lang] || TRANSLATIONS.EN;

  // === SECTION 4: SIDE EFFECTS ===

  // --- 4A. Fetch live rooms & services from Laravel API (MySQL) ---
  useEffect(() => {
    let active = true;

    Promise.allSettled([resortApi.getRooms(), resortApi.getServices()]).then(
      ([roomsRes, servicesRes]) => {
        if (!active) return;

        if (
          roomsRes.status === 'fulfilled' &&
          Array.isArray(roomsRes.value?.data) &&
          roomsRes.value.data.length > 0
        ) {
          setRooms(roomsRes.value.data);
        }

        if (
          servicesRes.status === 'fulfilled' &&
          Array.isArray(servicesRes.value?.data) &&
          servicesRes.value.data.length > 0
        ) {
          setServices(servicesRes.value.data);
        }
      }
    );

    return () => {
      active = false;
    };
  }, []);

  // --- 4B. Sync dark mode class on <html> ---
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // --- 4C. Sync language attribute on <html> (enables Khmer CSS rules in globals.css) ---
  useEffect(() => {
    document.documentElement.lang = lang === 'KH' ? 'km' : lang.toLowerCase();
  }, [lang]);

  // --- 4D. Track scroll position with hysteresis (drives sticky header & Back-to-Top button) ---
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => (prev ? y > 16 : y > 40));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // --- 4E. Support browser back/forward navigation across clean URLs ---
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
      jumpToTopInstant();
      setPage(resolvePageFromSlug(path));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // --- 4F. Close profile dropdown on outside click or Escape key ---
  useEffect(() => {
    if (!profileOpen) return;
    const onOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [profileOpen]);

  // --- 4G. Close Compare / Service / Concierge modals on Escape key ---
  useEffect(() => {
    if (!compareOpen && !selectedService && !conciergeOpen) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        setCompareOpen(false);
        setSelectedService(null);
        setConciergeOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [compareOpen, selectedService, conciergeOpen]);

  // --- 4H. Update sliding nav pill position ---
  const activeNavId = page === 'room-detail' ? 'suites' : page;

  useEffect(() => {
    const updatePill = () => {
      const container = navContainerRef.current;
      const activeBtn = navBtnRefs.current[activeNavId];
      if (!container || !activeBtn) {
        setPillStyle((prev) => ({ ...prev, opacity: 0 }));
        return;
      }
      const cRect = container.getBoundingClientRect();
      const bRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: bRect.left - cRect.left,
        width: bRect.width,
        opacity: 1,
      });
    };
    const raf = requestAnimationFrame(updatePill);
    window.addEventListener('resize', updatePill);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updatePill);
    };
  }, [activeNavId, lang, isScrolled, portalMode]);

  // --- 4I. Smooth scroll to home section anchors after navigating to Home ---
  useEffect(() => {
    if (page !== 'home' || !pendingAnchor) return;
    const timer = setTimeout(() => {
      const target = document.getElementById(pendingAnchor);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingAnchor(null);
    }, 90);
    return () => clearTimeout(timer);
  }, [page, pendingAnchor]);

  // === SECTION 5: NAVIGATION, TOAST & LOGGING HANDLERS ===

  const jumpToHomeSection = (anchorId) => {
    setMobileMenu(false);
    if (page === 'home') {
      const target = document.getElementById(anchorId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      setPendingAnchor(anchorId);
      navigate('home');
    }
  };

  const homeQuickSections = [
    { id: 'home-story', label: 'Our Story & Highlights' },
    { id: 'home-vip', label: 'VIP Pool Villas' },
    { id: 'home-signature', label: 'Signature Suites' },
    { id: 'home-deluxe', label: 'Best Price Deluxe' },
    { id: 'home-dining', label: 'Coastal Dining & Drinks' },
    { id: 'home-activities', label: 'Spa & Coastal Activities' },
    { id: 'home-architecture', label: 'Coastal Architecture' },
    { id: 'home-reviews', label: 'Guest Impressions & Map' },
  ];

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3200);
  };

  const logActivity = (actor, action, type = 'ops') => {
    setLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        dateGroup: 'Today — Dec 21, 2026',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actor,
        role: actor.includes('Sovannarith')
          ? 'Owner'
          : actor.includes('Rathana')
          ? 'Front Desk'
          : 'Guest',
        action,
        device: 'Web · Sea Breeze Next.js',
        type,
      },
      ...prev,
    ]);
  };

  const handleContactInquiry = ({ name, email, message }) => {
    setRequests((prev) => [
      {
        id: `REQ-${Date.now()}`,
        room: 'Website',
        guest: `${name} (${email})`,
        request: message,
        priority: 'Normal',
        time: 'Just now',
        status: 'Open',
      },
      ...prev,
    ]);
    setNotifications((prev) => [
      {
        id: `N-${Date.now()}`,
        title: `Inquiry Received from ${name}`,
        body: message,
        time: 'Just now',
        read: false,
        target: 'contact',
      },
      ...prev,
    ]);
    logActivity(name, 'Submitted contact inquiry via website', 'ops');
  };

  const navigate = (p) => {
    jumpToTopInstant();
    setPage(p);
    setMobileMenu(false);
    if (typeof window !== 'undefined' && VALID_PAGES.has(p)) {
      const nextUrl = p === 'home' ? '/' : `/${p}`;
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }
    }
  };

  const openAccountSection = (section = 'stays') => {
    setAccountSection(section);
    navigate('account');
  };

  // === SECTION 6: AUTH, FAVORITES, COMPARE & BOOKING HANDLERS ===

  const requestReserve = (rm) => {
    if (!currentUser) {
      setPendingAction({ type: 'room', room: rm });
      setAuthNotice('Please sign in or create a guest account before reserving a suite.');
      setAuthOpen(true);
      return;
    }
    setBookingRoom(rm);
    navigate('booking');
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setAuthOpen(false);
    setAuthNotice('');
    logActivity(user.name, `Signed in (${user.role})`, 'security');

    if (user.role === 'owner') {
      setIsDark(true);
      setPortalMode('owner');
      showToast('Welcome back, Managing Owner.');
      return;
    }
    if (user.role === 'admin') {
      setIsDark(true);
      setPortalMode('admin');
      showToast('Welcome back, Front Desk Team.');
      return;
    }

    showToast(`Welcome to Sea Breeze, ${user.name}!`);

    if (pendingAction?.type === 'room') {
      setBookingRoom(pendingAction.room);
      setPendingAction(null);
      navigate('booking');
    } else if (pendingAction?.type === 'service') {
      setSelectedService(pendingAction.service);
      setPendingAction(null);
    }
  };

  const handleSignOut = () => {
    if (currentUser) logActivity(currentUser.name, 'Signed out', 'security');
    setCurrentUser(null);
    setPortalMode('guest');
    setScreenLocked(false);
    navigate('home');
    showToast('Signed out safely.');
  };

  const toggleFav = (id) => {
    setFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast('You can compare up to 3 suites at once.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleOpenService = (srv) => {
    if (!currentUser) {
      setPendingAction({ type: 'service', service: srv });
      setAuthNotice('Please sign in to reserve a resort experience.');
      setAuthOpen(true);
      return;
    }
    setSelectedService(srv);
  };

  const handleBookingComplete = (newRes) => {
    setReservations((prev) => [newRes, ...prev]);
    setNotifications((prev) => [
      {
        id: `N-${Date.now()}`,
        title: `Booking Confirmed #${newRes.id}`,
        body: `${newRes.roomNumber} · ${newRes.roomName} (${newRes.checkIn} → ${newRes.checkOut}).`,
        time: 'Just now',
        read: false,
        target: 'account',
      },
      ...prev,
    ]);
    logActivity(newRes.guestName, `Created reservation #${newRes.id} (${newRes.roomNumber})`, 'ops');
    showToast(`Reservation #${newRes.id} confirmed!`);
  };

  const handleCancelReservation = (resId) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, status: 'Cancelled' } : r))
    );
    setNotifications((prev) => [
      {
        id: `N-${Date.now()}`,
        title: `Reservation Cancelled #${resId}`,
        body: 'Your cancellation request has been processed.',
        time: 'Just now',
        read: false,
        target: 'account',
      },
      ...prev,
    ]);
    showToast(`Reservation #${resId} cancelled.`);
  };

  // === SECTION 7: REUSABLE OVERLAYS (LOCK SCREEN & TOAST) ===

  const lockOverlay = screenLocked && (
    <div className="fixed inset-0 z-[100] bg-[#080e11]/95 backdrop-blur-xl flex items-center justify-center p-4 text-white">
      <div className="max-w-sm w-full p-6 sm:p-7 rounded-3xl bg-[#111c21] border border-white/15 text-center space-y-5 shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] mx-auto flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <div>
          <h2 className="font-luxury text-3xl font-semibold">Screen Locked</h2>
          <p className="text-xs text-slate-400 mt-1">
            Signed in as {currentUser?.name || 'Staff'}. Unlock to resume your session.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex-1 h-11 rounded-xl border border-white/15 text-xs font-bold cursor-pointer"
          >
            Sign Out
          </button>
          <button
            type="button"
            onClick={() => setScreenLocked(false)}
            className="flex-1 h-11 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer"
          >
            Unlock →
          </button>
        </div>
      </div>
    </div>
  );

  const toastBanner = toast && (
    <div className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-[90] max-w-[calc(100vw-2rem)] px-4 sm:px-5 py-3 rounded-2xl bg-[#102A34] text-white border border-[#C89B4B]/40 shadow-2xl text-xs font-semibold flex items-center gap-2">
      <CheckCircle2 className="w-4 h-4 text-[#E5C17B] shrink-0" />
      <span className="truncate">{toast}</span>
    </div>
  );

  // === SECTION 8: ROLE-BASED PORTAL ROUTING (OWNER & ADMIN) ===

  if (portalMode === 'owner' && currentUser?.role === 'owner') {
    return (
      <>
        <OwnerSuite
          rooms={rooms}
          setRooms={setRooms}
          reservations={reservations}
          setReservations={setReservations}
          services={services}
          setServices={setServices}
          staff={staff}
          inventory={inventory}
          setInventory={setInventory}
          expenses={expenses}
          setExpenses={setExpenses}
          permissions={permissions}
          setPermissions={setPermissions}
          logs={logs}
          lang={lang}
          setLang={setLang}
          isDark={isDark}
          setIsDark={setIsDark}
          currency={currency}
          setCurrency={setCurrency}
          onPreviewWebsite={() => {
            setPortalMode('guest');
            navigate('home');
          }}
          onLockScreen={() => setScreenLocked(true)}
          onSignOut={handleSignOut}
          onToast={showToast}
          logActivity={logActivity}
        />
        {lockOverlay}
        {toastBanner}
      </>
    );
  }

  if (portalMode === 'admin' && currentUser?.role === 'admin') {
    return (
      <>
        <AdminDesk
          rooms={rooms}
          setRooms={setRooms}
          reservations={reservations}
          setReservations={setReservations}
          serviceBookings={serviceBookings}
          setServiceBookings={setServiceBookings}
          requests={requests}
          setRequests={setRequests}
          staff={staff}
          inventory={inventory}
          setInventory={setInventory}
          permissions={permissions}
          lang={lang}
          setLang={setLang}
          isDark={isDark}
          setIsDark={setIsDark}
          currency={currency}
          setCurrency={setCurrency}
          onLockScreen={() => setScreenLocked(true)}
          onSignOut={handleSignOut}
          onToast={showToast}
          logActivity={logActivity}
        />
        {lockOverlay}
        {toastBanner}
      </>
    );
  }

  // === SECTION 9: GUEST PORTAL LAYOUT & RENDER ===

  const navLinks = [
    { id: 'home', label: t.nav.home },
    { id: 'suites', label: t.nav.suites },
    { id: 'restaurant', label: t.nav.restaurant || 'Restaurant' },
    { id: 'activities', label: t.nav.activities || 'Activities' },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ];

  const comparedRooms = rooms.filter((r) => compareIds.includes(r.id));

  return (
    <div
      className={`min-h-screen flex flex-col overflow-x-clip-safe transition-colors duration-300 ${
        lang === 'KH' ? 'font-kh' : 'font-sans-resort'
      } ${
        isDark ? 'bg-[#0b1215] text-slate-100' : 'bg-[#FAF8F5] text-[#182026]'
      }`}
    >
      {/* --- 9A. Shared Top Navigation Header --- */}
      <SiteHeader
        t={t}
        isDark={isDark}
        setIsDark={setIsDark}
        isScrolled={isScrolled}
        page={page}
        activeNavId={activeNavId}
        navLinks={navLinks}
        homeQuickSections={homeQuickSections}
        navContainerRef={navContainerRef}
        navBtnRefs={navBtnRefs}
        pillStyle={pillStyle}
        lang={lang}
        setLang={setLang}
        currency={currency}
        setCurrency={setCurrency}
        notifications={notifications}
        onMarkNotificationsRead={() =>
          setNotifications((p) => p.map((n) => ({ ...n, read: true })))
        }
        onClickNotification={(n) => {
          setNotifications((p) =>
            p.map((x) => (x.id === n.id ? { ...x, read: true } : x))
          );
          if (n.target) navigate(n.target);
        }}
        currentUser={currentUser}
        favs={favs}
        profileOpen={profileOpen}
        setProfileOpen={setProfileOpen}
        profileRef={profileRef}
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
        navigate={navigate}
        onOpenAccountSection={openAccountSection}
        jumpToHomeSection={jumpToHomeSection}
        onOpenAuth={() => {
          setAuthNotice('');
          setAuthOpen(true);
        }}
        onSwitchPortal={(targetPortal) => {
          setIsDark(true);
          setPortalMode(targetPortal);
        }}
        onSignOut={handleSignOut}
      />

      {/* --- 9B. Main Guest Page Router --- */}
      <main key={page} className="flex-1">
        {page === 'home' && (
          <GuestHome
            t={t}
            isDark={isDark}
            currency={currency}
            rooms={rooms}
            services={services}
            onDetails={(r) => {
              setSelectedRoom(r);
              navigate('room-detail');
            }}
            onAvailabilitySearch={(criteria) => {
              setSearchCriteria(criteria);
              navigate('suites');
            }}
            navigate={navigate}
          />
        )}

        {page === 'suites' && (
          <GuestSuites
            t={t}
            isDark={isDark}
            currency={currency}
            rooms={rooms}
            favs={favs}
            compareIds={compareIds}
            searchCriteria={searchCriteria}
            onClearSearch={() => setSearchCriteria(null)}
            onToggleFav={toggleFav}
            onToggleCompare={toggleCompare}
            onDetails={(r) => {
              setSelectedRoom(r);
              navigate('room-detail');
            }}
            onReserve={requestReserve}
          />
        )}

        {page === 'room-detail' && selectedRoom && (
          <GuestRoomDetail
            room={selectedRoom}
            isDark={isDark}
            currency={currency}
            onBack={() => navigate('suites')}
            onReserve={(r) => requestReserve(r)}
          />
        )}

        {page === 'booking' && (
          <GuestBookingFlow
            rooms={rooms}
            services={services}
            initialRoom={bookingRoom || rooms[0]}
            currentUser={currentUser}
            isDark={isDark}
            currency={currency}
            onInspectRoom={(r) => {
              setSelectedRoom(r);
              navigate('room-detail');
            }}
            onComplete={handleBookingComplete}
            onCancel={() => navigate('home')}
          />
        )}

        {page === 'restaurant' && (
          <GuestRestaurant
            t={t}
            services={services}
            isDark={isDark}
            currency={currency}
            onOpenService={handleOpenService}
          />
        )}

        {page === 'activities' && (
          <GuestActivities
            t={t}
            services={services}
            isDark={isDark}
            currency={currency}
            onOpenService={handleOpenService}
          />
        )}

        {page === 'gallery' && <GuestGallery rooms={rooms} services={services} isDark={isDark} />}

        {page === 'about' && (
          <GuestAbout
            rooms={rooms}
            isDark={isDark}
            onNavigate={navigate}
            onBookNow={() => navigate('suites')}
          />
        )}

        {page === 'contact' && (
          <GuestContact
            isDark={isDark}
            onToast={showToast}
            onSubmitInquiry={handleContactInquiry}
          />
        )}

        {page === 'account' && GuestAccount && (
          <GuestAccount
            t={t}
            lang={lang}
            currentUser={currentUser}
            reservations={reservations}
            rooms={rooms}
            favs={favs}
            initialSection={accountSection}
            isDark={isDark}
            currency={currency}
            onToggleFav={toggleFav}
            onInspectRoom={(r) => {
              setSelectedRoom(r);
              navigate('room-detail');
            }}
            onReserveRoom={requestReserve}
            onBrowseSuites={() => navigate('suites')}
            onCancelRes={handleCancelReservation}
            onUpdateProfile={(updates) => {
              setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
              showToast('Profile details updated.');
            }}
          />
        )}
      </main>

      {/* --- 9C. Floating Suite Comparison Bar (Compact on mobile to avoid bottom-right collision) --- */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-3 sm:bottom-5 sm:left-5 z-40 max-w-[calc(100vw-5.25rem)] px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-[#102A34] text-white border border-[#C89B4B]/40 shadow-2xl flex items-center gap-2 sm:gap-3">
          <Scale className="w-4 h-4 text-[#E5C17B] shrink-0" />
          <span className="text-xs font-bold truncate">
            {compareIds.length} <span className="hidden xs:inline">Suite{compareIds.length > 1 ? 's' : ''}</span>
            <span className="xs:hidden">Selected</span>
          </span>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="h-8 px-2.5 sm:px-3 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer shrink-0 transition-colors"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Clear comparison"
            className="p-1 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* --- 9D. Floating Bottom-Right Controls (Sticky Back to Top + Concierge Help) --- */}
      <div className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
        {/* Sticky Back-to-Top Button (appears automatically as soon as user scrolls) */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          title="Back to top"
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border shadow-xl backdrop-blur-md flex items-center justify-center transition-all duration-300 ease-out cursor-pointer ${
            isDark
              ? 'bg-[#111c21]/95 border-[#C89B4B]/45 text-[#E5C17B] hover:bg-[#C89B4B] hover:text-[#091217]'
              : 'bg-white/95 border-[#C89B4B]/50 text-[#102A34] hover:bg-[#102A34] hover:text-[#F1D399]'
          } ${
            isScrolled
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'opacity-0 translate-y-3 scale-90 pointer-events-none'
          }`}
        >
          <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Concierge Help Button */}
        <button
          type="button"
          onClick={() => setConciergeOpen(true)}
          aria-label="Concierge Help"
          className="pointer-events-auto h-11 sm:h-12 px-3.5 sm:px-4 rounded-2xl bg-[#102A34] hover:bg-[#19404F] text-white border border-[#C89B4B]/40 shadow-2xl inline-flex items-center gap-2 text-xs font-bold cursor-pointer transition-all"
        >
          <MessageCircle className="w-4 h-4 text-[#E5C17B] shrink-0" />
          <span className="hidden sm:inline">Concierge Help</span>
        </button>
      </div>

      {/* --- 9E. Shared Site Footer --- */}
      <SiteFooter
        t={t}
        isDark={isDark}
        navLinks={navLinks}
        navigate={navigate}
        showToast={showToast}
        onOpenStaffPortal={() => {
          setAuthNotice('Sign in with Owner or Front Desk credentials to enter the management suite.');
          setAuthOpen(true);
        }}
      />

      {/* --- 9F. Compare Suites Modal (Responsive: Fixed Header + Swipeable on Mobile) --- */}
      {compareOpen && comparedRooms.length > 0 && (
        <div
          onClick={() => setCompareOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-4xl w-full max-h-[85dvh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
              isDark
                ? 'bg-[#111c21] border-white/15 text-white'
                : 'bg-white border-[#E5DFD5] text-[#182026]'
            }`}
          >
            {/* Fixed Modal Header (always visible on Mobile/Tablet/Desktop) */}
            <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-500/15 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-luxury text-xl sm:text-3xl font-semibold leading-tight truncate">
                  Compare Suites Side by Side
                </h3>
                <p className="text-[11px] opacity-65 md:hidden mt-0.5">
                  Swipe left or right to compare ({comparedRooms.length} selected)
                </p>
              </div>
              <button
                type="button"
                aria-label="Close comparison"
                onClick={() => setCompareOpen(false)}
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                  isDark ? 'hover:bg-white/10 text-slate-200' : 'hover:bg-stone-100 text-[#182026]'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body (Horizontal Snap on Mobile | 3-Col Grid on Tablet/Desktop) */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 md:pb-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible">
                {comparedRooms.map((rm) => {
                  const isBooked = rm.status === 'Booked' || rm.status === 'Occupied';
                  return (
                    <div
                      key={rm.id}
                      className={`w-[82%] sm:w-[65%] md:w-auto shrink-0 snap-center p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                        isDark
                          ? 'bg-[#0b1215] border-white/10'
                          : 'bg-[#FAF8F5] border-[#E5DFD5]'
                      }`}
                    >
                      <div className="space-y-3">
                        <img
                          src={rm.gallery?.[0]?.url || rm.image}
                          alt={rm.name}
                          className="w-full h-36 sm:h-32 object-cover rounded-xl"
                        />
                        <div className="font-luxury text-xl font-semibold leading-snug line-clamp-1">
                          {rm.name}
                        </div>
                        <div className="text-xs space-y-2">
                          <div className="flex justify-between gap-2">
                            <span className="opacity-65">Nightly Rate</span>
                            <strong className="font-mono-code text-[#C89B4B]">
                              {formatMoney(rm.price, currency)}
                            </strong>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="opacity-65">Area</span>
                            <strong>{rm.size} m²</strong>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="opacity-65">Bedding</span>
                            <strong className="text-right">{rm.bed}</strong>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="opacity-65">Max Guests</span>
                            <strong>{rm.capacity} Guests</strong>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="opacity-65">View</span>
                            <strong className="text-right">{rm.view}</strong>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isBooked}
                        onClick={() => {
                          setCompareOpen(false);
                          requestReserve(rm);
                        }}
                        className={`w-full h-10 rounded-xl text-xs font-bold transition-colors ${
                          isBooked
                            ? 'bg-slate-400/30 text-slate-500 cursor-not-allowed'
                            : 'bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] cursor-pointer'
                        }`}
                      >
                        {isBooked ? 'Booked' : 'Reserve Suite'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- 9G. Service Reservation Modal (Scroll-safe on small screens) --- */}
      {selectedService && (
        <div
          onClick={() => setSelectedService(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full max-h-[86dvh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
              isDark
                ? 'bg-[#111c21] border-white/15 text-white'
                : 'bg-white border-[#E5DFD5] text-[#182026]'
            }`}
          >
            <img
              src={selectedService.image}
              alt={selectedService.name}
              className="w-full h-40 sm:h-44 object-cover shrink-0"
            />
            <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase text-[#C89B4B]">
                    {selectedService.category} · {selectedService.duration}
                  </span>
                  <h3 className="font-luxury text-2xl font-semibold mt-0.5">
                    {selectedService.name}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close service modal"
                  onClick={() => setSelectedService(null)}
                  className="p-1.5 rounded-full hover:bg-slate-500/15 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm opacity-80 leading-relaxed">{selectedService.description}</p>
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-500/15">
                <span className="font-mono-code text-lg font-bold text-[#C89B4B]">
                  {formatMoney(selectedService.price, currency)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setServiceBookings((prev) => [
                      {
                        id: `SB-${Date.now()}`,
                        time: '16:00',
                        guest: currentUser?.name || 'Guest',
                        room: 'V-101',
                        service: selectedService.name,
                        staff: 'Concierge Team',
                        payment: 'Charge to Room',
                        status: 'Scheduled',
                      },
                      ...prev,
                    ]);
                    setSelectedService(null);
                    showToast(`Reserved "${selectedService.name}" for your stay!`);
                  }}
                  className="h-10 px-5 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer transition-colors"
                >
                  Confirm Reservation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- 9H. Concierge Drawer (Scroll-safe on small screens) --- */}
      {conciergeOpen && (
        <div
          onClick={() => setConciergeOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm h-full p-5 sm:p-6 flex flex-col justify-between gap-4 border-l overflow-hidden ${
              isDark
                ? 'bg-[#111c21] border-white/10 text-white'
                : 'bg-white border-[#E5DFD5] text-[#182026]'
            }`}
          >
            <div className="flex-1 overflow-y-auto overscroll-contain space-y-4 pr-1">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase text-[#C89B4B]">
                    24/7 Hospitality Desk
                  </div>
                  <h3 className="font-luxury text-2xl font-semibold">Resort Concierge</h3>
                </div>
                <button
                  type="button"
                  aria-label="Close concierge drawer"
                  onClick={() => setConciergeOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-500/15 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-2.5 text-xs">
                {[
                  {
                    q: 'Check-In & Check-Out Times',
                    a: 'Express Check-In begins at 14:00 and Check-Out is at 12:00 noon.',
                  },
                  {
                    q: 'Airport & Kampot Transfers',
                    a: 'Private SUV transfers are available daily from Phnom Penh & Sihanoukville.',
                  },
                  {
                    q: 'Cancellation Policy',
                    a: 'Cancel upcoming reservations directly from My Stays before check-in.',
                  },
                ].map((faq) => (
                  <div
                    key={faq.q}
                    className={`p-3.5 rounded-2xl border ${
                      isDark
                        ? 'bg-[#0b1215] border-white/10'
                        : 'bg-[#FAF8F5] border-[#E5DFD5]'
                    }`}
                  >
                    <div className="font-bold text-[#C89B4B]">{faq.q}</div>
                    <p className="opacity-80 mt-1 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setConciergeOpen(false);
                navigate('contact');
              }}
              className="shrink-0 w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer transition-colors"
            >
              Message Front Desk Directly →
            </button>
          </div>
        </div>
      )}

      {/* --- 9I. Auth Split Modal (Guest + Owner/Front Desk 2FA) --- */}
      <AuthSplitModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        notice={authNotice}
        isDark={isDark}
      />

      {toastBanner}
    </div>
  );
}