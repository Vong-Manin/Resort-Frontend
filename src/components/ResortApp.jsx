"use client";

/**
 * src/components/ResortApp.jsx
 * --------------------------------------------------------------------------
 * Reviewer Overview:
 * Root client orchestrator for Sea Breeze Resort (Guest / Admin / Owner portals).
 *
 * Responsibilities:
 *   - Syncs Guest data with Laravel + MySQL APIs: Rooms, Services, Reservations,
 *     Cancellation, Wishlist, Notifications, Contact Inquiries, and Live Chat.
 *   - Holds static UI configs (nav links, translations, quick anchors) and
 *     temporary Admin/Owner mock state (`mockOperations.js`) until those
 *     portals are connected to the backend.
 *   - Guards reservation state so no mock or previous-user bookings ever leak
 *     into guest availability checks or the My Stays tab.
 * --------------------------------------------------------------------------
 */

// === SECTION 1: IMPORTS ===
import React, { useState, useEffect, useRef, useCallback } from "react";
import { BookOpen, CheckCircle2, MessageCircle, Scale, X } from "lucide-react";

// Static fallback catalogs used briefly before the live Laravel API responds
import { INITIAL_ROOMS } from "../data/rooms";
import { INITIAL_SERVICES } from "../data/services";

// Temporary operational mock data held specifically for Admin / Owner modules
// (INITIAL_RESERVATIONS is intentionally excluded so Guest stays are DB-only)
import {
  INITIAL_SERVICE_BOOKINGS,
  INITIAL_REQUESTS,
  DEFAULT_STAFF,
  DEFAULT_INVENTORY,
  DEFAULT_EXPENSES,
  DEFAULT_LOGS,
} from "../data/mockOperations";

import { TRANSLATIONS } from "../data/translations";
import { notificationApi, resortApi, wishlistApi } from "../lib/api";

// Shared layout shell and interactive modal / drawer components
import { SiteHeader } from "./layout/SiteHeader";
import { SiteFooter } from "./layout/SiteFooter";
import { AuthSplitModal } from "./modals/AuthSplitModal";
import { CompareSuitesModal } from "./modals/CompareSuitesModal";
import { ServiceReservationModal } from "./modals/ServiceReservationModal";
import { MenuBookModal } from "./modals/MenuBookModal";
import { ConciergeDrawer } from "./modals/ConciergeDrawer";
import { LockScreenOverlay } from "./modals/LockScreenOverlay";

// Portal views (Guest, Owner, Admin)
import { GuestHome } from "../views/guest/GuestHome";
import { GuestSuites } from "../views/guest/GuestSuites";
import { GuestRoomDetail } from "../views/guest/GuestRoomDetail";
import { GuestBookingFlow } from "../views/guest/GuestBookingFlow";
import { GuestRestaurant } from "../views/guest/GuestRestaurant";
import { GuestActivities } from "../views/guest/GuestActivities";
import { GuestGallery } from "../views/guest/GuestGallery";
import { GuestAbout } from "../views/guest/GuestAbout";
import { GuestContact } from "../views/guest/GuestContact";
import { GuestAccount } from "../views/guest/GuestAccount";
import { OwnerSuite } from "../views/owner/OwnerSuite";
import { AdminDesk } from "../views/admin/AdminDesk";

// === SECTION 2: ROUTE CONSTANTS & NAVIGATION HELPERS ===

// Whitelist of URL slugs allowed in client-side history routing.
// Using a Set gives O(1) lookups and falls back safely to "home" on unknown paths.
const VALID_PAGES = new Set([
  "home",
  "suites",
  "restaurant",
  "activities",
  "gallery",
  "about",
  "contact",
  "account",
]);

// LocalStorage keys used to preserve a guest's wishlist cache across refreshes
// (and hydrate immediately before the authenticated wishlist API completes).
const STORAGE_FAV_ROOMS = "sbr_fav_rooms";
const STORAGE_FAV_SERVICES = "sbr_fav_services";

/**
 * Normalizes Next.js catch-all slug params (string or array) into a valid page id.
 * Why: Prevents invalid URLs from rendering an empty <main> screen.
 */
function resolvePageFromSlug(slug) {
  const first = Array.isArray(slug) ? slug[0] : slug;
  if (!first) return "home";
  const normalized = String(first).toLowerCase();
  return VALID_PAGES.has(normalized) ? normalized : "home";
}

/**
 * Forces an immediate scroll-to-top during route transitions even when global
 * CSS enables `scroll-behavior: smooth`.
 * Why: Prevents the jarring upward glide animation when switching pages.
 */
function jumpToTopInstant() {
  if (typeof window === "undefined") return;
  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.setAttribute("data-route-transition", "instant");
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      html.style.scrollBehavior = prevBehavior || "";
      html.removeAttribute("data-route-transition");
    });
  });
}

// === SECTION 3: MAIN RESORT APP COMPONENT ===
export function ResortApp({ initialSlug = [] }) {
  // --- Global UI preferences (language, theme, currency, active portal & route) ---
  const [lang, setLang] = useState("EN");
  const [isDark, setIsDark] = useState(false);
  const [currency, setCurrency] = useState("USD");
  const [portalMode, setPortalMode] = useState("guest");
  const [page, setPage] = useState(() => resolvePageFromSlug(initialSlug));
  const [accountSection, setAccountSection] = useState("stays");

  // --- Selection & booking handoff state shared between Guest views ---
  // Kept at root level so users can move from Home -> Suites -> Detail -> Booking
  // without losing their chosen room, search dates, or guest count.
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [menuBookOpen, setMenuBookOpen] = useState(false);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [searchCriteria, setSearchCriteria] = useState(null);

  // --- Wishlist state & hydration guard ---
  // `unreadWishlistCount` tracks only newly saved items since the user last
  // opened the Wishlist tab (1st save -> 1, open tab -> 0).
  // `wishlistHydrated` prevents the initial empty `[]` from overwriting saved
  // localStorage values before the first mount read finishes.
  const [favs, setFavs] = useState([]);
  const [favServices, setFavServices] = useState([]);
  const [unreadWishlistCount, setUnreadWishlistCount] = useState(0);
  const wishlistHydrated = useRef(false);

  // --- Suite comparison bar, drawers, menus, lock screen & scroll states ---
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const [screenLocked, setScreenLocked] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [pendingAnchor, setPendingAnchor] = useState(null);

  // --- Sliding navigation pill indicator refs and measured position ---
  const navContainerRef = useRef(null);
  const navBtnRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  // --- Auth state & deferred intent queue ---
  // `pendingAction` remembers what a signed-out guest clicked (Reserve room,
  // open service, or open Menu Book) so we resume it automatically after login.
  const [currentUser, setCurrentUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  // --- Live Guest catalog & MySQL-backed reservation state ---
  // `reservations` starts empty (`[]`) rather than mock rows so unauthenticated
  // visitors and new guests never see fake bookings or false overlap blocks.
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [reservations, setReservations] = useState([]);

  // --- Held Admin / Owner operational states (to be migrated next) ---
  const [serviceBookings, setServiceBookings] = useState(
    INITIAL_SERVICE_BOOKINGS,
  );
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

  // Notifications start empty so no stale mock badge flashes on page load.
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState("");

  // Resolve current UI dictionary (falls back to English if locale key is missing)
  const t = TRANSLATIONS[lang] || TRANSLATIONS.EN;

  // === SECTION 4: SIDE EFFECTS ===

  // 4A. Restore saved user session and cached wishlist from localStorage on mount.
  // Why: Runs in `useEffect` (not during initial state) to avoid Next.js SSR
  // hydration mismatches since `localStorage` only exists in the browser.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("sb_token");
    const savedUser = localStorage.getItem("sbr_current_user");
    if (token && savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {
        // Clear corrupted JSON instead of crashing the app on boot
        localStorage.removeItem("sbr_current_user");
      }
    }

    try {
      const storedRooms = JSON.parse(
        localStorage.getItem(STORAGE_FAV_ROOMS) || "[]",
      );
      const storedServices = JSON.parse(
        localStorage.getItem(STORAGE_FAV_SERVICES) || "[]",
      );
      if (Array.isArray(storedRooms)) setFavs(storedRooms);
      if (Array.isArray(storedServices)) setFavServices(storedServices);
    } catch {
      localStorage.removeItem(STORAGE_FAV_ROOMS);
      localStorage.removeItem(STORAGE_FAV_SERVICES);
    } finally {
      // Allow subsequent wishlist writes only after initial read completes
      wishlistHydrated.current = true;
    }
  }, []);

  // 4B. Persist wishlist IDs back to localStorage whenever they change post-hydration.
  useEffect(() => {
    if (!wishlistHydrated.current || typeof window === "undefined") return;
    localStorage.setItem(STORAGE_FAV_ROOMS, JSON.stringify(favs));
  }, [favs]);

  useEffect(() => {
    if (!wishlistHydrated.current || typeof window === "undefined") return;
    localStorage.setItem(STORAGE_FAV_SERVICES, JSON.stringify(favServices));
  }, [favServices]);

  /**
   * Maps a raw Laravel/MySQL reservation row (snake_case) into the frontend UI
   * shape (camelCase).
   * Why: Centralizes column mapping (`total_amount` vs `total`, JSON string
   * `services` vs array) so all Guest/Admin/Owner views read one consistent format.
   */
  const mapApiReservation = useCallback((row) => {
    let parsedServices = [];
    if (Array.isArray(row.services)) {
      parsedServices = row.services;
    } else if (typeof row.services === "string" && row.services.trim()) {
      try {
        const parsed = JSON.parse(row.services);
        parsedServices = Array.isArray(parsed) ? parsed : [];
      } catch {
        parsedServices = [];
      }
    }

    return {
      id: row.booking_code || `SBR-${row.id}`,
      dbId: row.id, // Numeric primary key needed for backend PATCH/POST routes
      guestName: row.guest_name || "Resort Guest",
      guestEmail: row.guest_email || "",
      guestPhone: row.guest_phone || "",
      roomId: row.room_id,
      roomNumber: row.room_number || "",
      roomName: row.room_name || "Suite",
      checkIn: row.check_in,
      checkOut: row.check_out,
      nights: Number(row.nights || 1),
      guests: Number(row.guests || 1),
      services: parsedServices,
      total: Number(row.total_amount ?? row.total ?? 0),
      status: row.status || "Confirmed",
      paymentStatus: row.payment_status || "Unpaid",
      paymentMethod: row.payment_method || "Pay at Resort",
    };
  }, []);

  /**
   * Re-fetches the live rooms catalog from Laravel.
   * Why: Called after booking or cancellation so updated `bookedDates` and room
   * statuses (`Available`, `Clean`, `Dirty`, `Maintenance`, `Occupied`) reflect
   * immediately without requiring a full browser reload.
   */
  const refreshRooms = useCallback(async () => {
    try {
      const roomsRes = await resortApi.getRooms();
      if (Array.isArray(roomsRes?.data) && roomsRes.data.length > 0) {
        setRooms(roomsRes.data);
      }
    } catch {
      // Preserve currently rendered catalog if the API request temporarily fails
    }
  }, []);

  /**
   * Re-fetches the authenticated user's notification feed from MySQL.
   * Why: Keeps the header bell menu synchronized after bookings, orders, or cancellations.
   */
  const refreshNotifications = useCallback(async () => {
    if (!currentUser || typeof window === "undefined") return;
    if (!localStorage.getItem("sb_token")) return;

    try {
      const res = await notificationApi.getAll();
      if (Array.isArray(res?.data)) {
        setNotifications(res.data);
      }
    } catch {
      // Preserve existing feed if offline or token expired
    }
  }, [currentUser]);

  // 4C. Hydrate MySQL notifications, wishlist, and reservations whenever auth state changes.
  // Why `Promise.allSettled`: If one endpoint fails (e.g., temporary timeout),
  // the other two still hydrate cleanly instead of rejecting everything.
  // Why `active`: Prevents setting React state after unmount or rapid user switch.
  useEffect(() => {
    if (!currentUser || typeof window === "undefined") {
      // Clear private user data immediately when logged out
      setNotifications([]);
      setReservations([]);
      return;
    }
    if (!localStorage.getItem("sb_token")) return;

    let active = true;
    Promise.allSettled([
      notificationApi.getAll(),
      wishlistApi.getAll(),
      resortApi.getReservations(),
    ]).then(([notifRes, wishRes, resvRes]) => {
      if (!active) return;

      if (
        notifRes.status === "fulfilled" &&
        Array.isArray(notifRes.value?.data)
      ) {
        setNotifications(notifRes.value.data);
      }

      if (wishRes.status === "fulfilled" && wishRes.value?.data) {
        if (Array.isArray(wishRes.value.data.rooms)) {
          setFavs(wishRes.value.data.rooms);
        }
        if (Array.isArray(wishRes.value.data.services)) {
          setFavServices(wishRes.value.data.services);
        }
      }

      if (
        resvRes.status === "fulfilled" &&
        Array.isArray(resvRes.value?.data)
      ) {
        setReservations(resvRes.value.data.map(mapApiReservation));
      }
    });

    return () => {
      active = false;
    };
  }, [currentUser, mapApiReservation]);

  // 4D. Fetch public rooms and services catalogs once on mount so even signed-out
  // visitors see live pricing, stock levels, and room availability from MySQL.
  useEffect(() => {
    let active = true;

    Promise.allSettled([resortApi.getRooms(), resortApi.getServices()]).then(
      ([roomsRes, servicesRes]) => {
        if (!active) return;

        if (
          roomsRes.status === "fulfilled" &&
          Array.isArray(roomsRes.value?.data) &&
          roomsRes.value.data.length > 0
        ) {
          setRooms(roomsRes.value.data);
        }

        if (
          servicesRes.status === "fulfilled" &&
          Array.isArray(servicesRes.value?.data) &&
          servicesRes.value.data.length > 0
        ) {
          setServices(servicesRes.value.data);
        }
      },
    );

    return () => {
      active = false;
    };
  }, []);

  // 4E. Sync dark-mode class and HTML `lang` attribute to document root
  // so Tailwind `dark:` variants and Khmer typography (`km`) work globally.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    document.documentElement.lang = lang === "KH" ? "km" : lang.toLowerCase();
  }, [lang]);

  // 4F. Track header scroll state with hysteresis (enter at >40px, exit at <=16px).
  // Why hysteresis: Prevents rapid header flicker when scrolling around a single threshold.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => (prev ? y > 16 : y > 40));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 4G. Keep React page state aligned with browser Back / Forward buttons.
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
      jumpToTopInstant();
      const nextPage = resolvePageFromSlug(path);
      if (nextPage === "account" && accountSection === "wishlist") {
        setUnreadWishlistCount(0);
      }
      setPage(nextPage);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [accountSection]);

  // 4H. Close the header profile dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!profileOpen) return;
    const onOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [profileOpen]);

  // 4I. Global Escape key handler for active modals and drawers.
  useEffect(() => {
    if (!compareOpen && !selectedService && !menuBookOpen && !conciergeOpen)
      return;
    const onEsc = (e) => {
      if (e.key === "Escape") {
        setCompareOpen(false);
        setSelectedService(null);
        setMenuBookOpen(false);
        setConciergeOpen(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [compareOpen, selectedService, menuBookOpen, conciergeOpen]);

  // Keep "Suites" nav tab highlighted while viewing a single suite detail page
  const activeNavId = page === "room-detail" ? "suites" : page;

  // 4J. Measure active nav button bounds to position the animated sliding pill.
  // Re-runs on route, language, scroll compact mode, portal change, or viewport resize.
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
    window.addEventListener("resize", updatePill);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePill);
    };
  }, [activeNavId, lang, isScrolled, portalMode]);

  // 4K. Handle deferred anchor scrolling when navigating to a Home section from another page.
  // The 90ms delay gives `GuestHome` time to mount its target section IDs first.
  useEffect(() => {
    if (page !== "home" || !pendingAnchor) return;
    const timer = setTimeout(() => {
      const target = document.getElementById(pendingAnchor);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setPendingAnchor(null);
    }, 90);
    return () => clearTimeout(timer);
  }, [page, pendingAnchor]);

  // === SECTION 5: NAVIGATION, NOTIFICATION, TOAST & LOG HANDLERS ===

  // Smooth-scrolls to a Home section immediately, or navigates Home first and scrolls after mount
  const jumpToHomeSection = (anchorId) => {
    setMobileMenu(false);
    if (page === "home") {
      const target = document.getElementById(anchorId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      setPendingAnchor(anchorId);
      navigate("home");
    }
  };

  // Static quick-jump anchor config shown in the header Home dropdown
  const homeQuickSections = [
    { id: "home-story", label: "Our Story & Highlights" },
    { id: "home-vip", label: "VIP Pool Villas" },
    { id: "home-signature", label: "Signature Suites" },
    { id: "home-deluxe", label: "Best Price Deluxe" },
    { id: "home-dining", label: "Coastal Dining & Drinks" },
    { id: "home-activities", label: "Spa & Coastal Activities" },
    { id: "home-architecture", label: "Coastal Architecture" },
    { id: "home-reviews", label: "Guest Impressions & Map" },
  ];

  // Displays a temporary toast message; functional check ensures an older timer
  // never clears a newer toast message shown within 3.2 seconds.
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 3200);
  };

  // Prepends an operational audit entry to local logs state (consumed by OwnerSuite)
  const logActivity = (actor, action, type = "ops") => {
    const todayLabel = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    setLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        dateGroup: `Today — ${todayLabel}`,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        actor,
        role: actor.includes("Sovannarith")
          ? "Owner"
          : actor.includes("Rathana")
            ? "Front Desk"
            : "Guest",
        action,
        device: "Web · Sea Breeze Next.js",
        type,
      },
      ...prev,
    ]);
  };

  // --- Notification handlers (optimistic UI updates synced to MySQL) ---
  // Why optimistic: Feels instant on click; delete/clear re-sync on API failure.
  const handleMarkNotificationsRead = async () => {
    setNotifications((p) => p.map((n) => ({ ...n, read: true })));
    if (currentUser && localStorage.getItem("sb_token")) {
      try {
        await notificationApi.markAllRead();
      } catch {
        // Keep optimistic read state locally
      }
    }
  };

  const handleClickNotification = async (n) => {
    setNotifications((p) =>
      p.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
    );
    if (currentUser && localStorage.getItem("sb_token") && n.id) {
      try {
        await notificationApi.markRead(n.id);
      } catch {
        // Keep optimistic state
      }
    }

    // Deep-link directly to the relevant drawer, account tab, or page
    if (n.target === "chat") {
      setConciergeOpen(true);
    } else if (n.target === "account") {
      openAccountSection(n.target_tab || "stays");
    } else if (n.target) {
      navigate(n.target);
    }
  };

  const handleDeleteNotification = async (id) => {
    setNotifications((p) => p.filter((n) => n.id !== id));
    if (currentUser && localStorage.getItem("sb_token")) {
      try {
        await notificationApi.remove(id);
      } catch {
        await refreshNotifications();
      }
    }
  };

  const handleClearNotifications = async () => {
    setNotifications([]);
    if (currentUser && localStorage.getItem("sb_token")) {
      try {
        await notificationApi.clearAll();
      } catch {
        await refreshNotifications();
      }
    }
  };

  // Persists /contact inquiry to MySQL (backend notifies Front Desk & Owner)
  // and mirrors it into local `requests` state for immediate Admin view visibility.
  const handleContactInquiry = async ({ name, email, message }) => {
    await resortApi.createRequest({
      guest_name: name,
      guest_email: email,
      dept: "Front Desk",
      priority: "Normal",
      note: message,
    });

    setRequests((prev) => [
      {
        id: `REQ-${Date.now()}`,
        room: "Website",
        guest: `${name} (${email})`,
        request: message,
        priority: "Normal",
        time: "Just now",
        status: "Open",
      },
      ...prev,
    ]);

    logActivity(name, "Submitted contact inquiry via website", "ops");
  };

  // Updates active page state, scrolls to top, clears unread wishlist badge when
  // viewing Wishlist, and updates the browser URL for clean shareable routes.
  const navigate = (p) => {
    jumpToTopInstant();
    if (p === "account" && accountSection === "wishlist") {
      setUnreadWishlistCount(0);
    }
    setPage(p);
    setMobileMenu(false);
    if (typeof window !== "undefined" && VALID_PAGES.has(p)) {
      const nextUrl = p === "home" ? "/" : `/${p}`;
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({}, "", nextUrl);
      }
    }
  };

  const openAccountSection = (section = "stays") => {
    if (section === "wishlist") {
      setUnreadWishlistCount(0);
    }
    setAccountSection(section);
    navigate("account");
  };

  // === SECTION 6: AUTH, WISHLIST, COMPARE & BOOKING HANDLERS ===

  // Requires authentication before entering the reservation wizard; queues the
  // chosen room in `pendingAction` so login resumes checkout seamlessly.
  const requestReserve = (rm) => {
    if (!currentUser) {
      setPendingAction({ type: "room", room: rm });
      setAuthNotice(
        "Please sign in or create a guest account before reserving a suite.",
      );
      setAuthOpen(true);
      return;
    }
    setBookingRoom(rm);
    navigate("booking");
  };

  // Saves the authenticated user, routes Owner/Admin to their portals, or resumes
  // any pending Guest action (booking, service modal, or full menu book).
  const handleLoginSuccess = (user) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("sbr_current_user", JSON.stringify(user));
    }
    setCurrentUser(user);
    setAuthOpen(false);
    setAuthNotice("");
    logActivity(user.name, `Signed in (${user.role})`, "security");

    if (user.role === "owner") {
      setIsDark(true);
      setPortalMode("owner");
      showToast("Welcome back, Managing Owner.");
      return;
    }
    if (user.role === "admin") {
      setIsDark(true);
      setPortalMode("admin");
      showToast("Welcome back, Front Desk Team.");
      return;
    }

    showToast(`Welcome to Sea Breeze, ${user.name}!`);

    if (pendingAction?.type === "room") {
      setBookingRoom(pendingAction.room);
      setPendingAction(null);
      navigate("booking");
    } else if (pendingAction?.type === "service") {
      setSelectedService(pendingAction.service);
      setPendingAction(null);
    } else if (pendingAction?.type === "menuBook") {
      setMenuBookOpen(true);
      setPendingAction(null);
    }
  };

  // Clears Sanctum token, cached user profile, private notifications, and
  // reservations so no previous-account data remains visible after sign-out.
  const handleSignOut = () => {
    if (currentUser) logActivity(currentUser.name, "Signed out", "security");
    if (typeof window !== "undefined") {
      localStorage.removeItem("sb_token");
      localStorage.removeItem("sbr_current_user");
    }
    setCurrentUser(null);
    setReservations([]);
    setNotifications([]);
    setUnreadWishlistCount(0);
    setPortalMode("guest");
    setScreenLocked(false);
    setConciergeOpen(false);
    navigate("home");
    showToast("Signed out safely.");
  };

  // Toggles a suite in the wishlist locally first, updates the unread badge,
  // and persists the toggle to MySQL when the user is signed in.
  const toggleFav = async (roomId) => {
    const alreadySaved = favs.includes(roomId);
    setFavs((prev) =>
      alreadySaved ? prev.filter((x) => x !== roomId) : [...prev, roomId],
    );
    if (!alreadySaved) {
      setUnreadWishlistCount((c) => c + 1);
    } else {
      setUnreadWishlistCount((c) => Math.max(0, c - 1));
    }
    showToast(
      alreadySaved
        ? "Removed suite from wishlist."
        : "Saved suite to wishlist!",
    );

    if (currentUser && localStorage.getItem("sb_token")) {
      try {
        await wishlistApi.toggle("room", roomId);
      } catch {
        // Keep local wishlist cache if backend toggle fails
      }
    }
  };

  // Same toggle flow as `toggleFav`, scoped to dining, spa, and activity items
  const toggleServiceFav = async (serviceId) => {
    const alreadySaved = favServices.includes(serviceId);
    setFavServices((prev) =>
      alreadySaved ? prev.filter((x) => x !== serviceId) : [...prev, serviceId],
    );
    if (!alreadySaved) {
      setUnreadWishlistCount((c) => c + 1);
    } else {
      setUnreadWishlistCount((c) => Math.max(0, c - 1));
    }
    showToast(
      alreadySaved ? "Removed item from wishlist." : "Saved item to wishlist!",
    );

    if (currentUser && localStorage.getItem("sb_token")) {
      try {
        await wishlistApi.toggle("service", serviceId);
      } catch {
        // Keep local wishlist cache if backend toggle fails
      }
    }
  };

  // Manages suite IDs for the Compare Suites modal (capped at 3 for clean columns)
  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast("You can compare up to 3 suites at once.");
        return prev;
      }
      return [...prev, id];
    });
  };

  // Gates single-service reservation modal behind guest login
  const handleOpenService = (srv) => {
    if (!currentUser) {
      setPendingAction({ type: "service", service: srv });
      setAuthNotice("Please sign in to reserve a resort experience.");
      setAuthOpen(true);
      return;
    }
    setSelectedService(srv);
  };

  // Gates multi-item digital Menu Book ordering behind guest login
  const handleOpenMenuBook = () => {
    if (!currentUser) {
      setPendingAction({ type: "menuBook" });
      setAuthNotice("Please sign in to order from our full menu book.");
      setAuthOpen(true);
      return;
    }
    setMenuBookOpen(true);
  };

  // Called by GuestBookingFlow after POST /api/reservations succeeds:
  // updates local stays list, logs event, notifies user, and refreshes DB feeds.
  const handleBookingComplete = async (newRes) => {
    setReservations((prev) => [newRes, ...prev]);
    logActivity(
      newRes.guestName,
      `Created reservation #${newRes.id} (${newRes.roomNumber})`,
      "ops",
    );
    showToast(`Reservation #${newRes.id} confirmed!`);
    await Promise.allSettled([refreshNotifications(), refreshRooms()]);
  };

  // Cancels a guest reservation via the dedicated guest endpoint
  // (POST /api/reservations/{id}/cancel) so Admin role isn't required, then
  // refreshes rooms to release the cancelled date range immediately.
  const handleCancelReservation = async (resId) => {
    const target = reservations.find((r) => r.id === resId || r.dbId === resId);
    const apiId = target?.dbId ?? resId;

    try {
      await resortApi.cancelReservation(apiId);
      setReservations((prev) =>
        prev.map((r) =>
          r.id === resId || r.dbId === resId
            ? { ...r, status: "Cancelled" }
            : r,
        ),
      );
      showToast(`Reservation #${target?.id || resId} cancelled.`);
      await Promise.allSettled([refreshNotifications(), refreshRooms()]);
    } catch (err) {
      showToast(err.message || "Could not cancel this reservation.");
    }
  };

  // === SECTION 7: REUSABLE OVERLAYS ===

  // Staff lock-screen overlay reused by both Owner and Admin portals
  const lockOverlay = (
    <LockScreenOverlay
      isLocked={screenLocked}
      currentUser={currentUser}
      onSignOut={handleSignOut}
      onUnlock={() => setScreenLocked(false)}
    />
  );

  // Floating toast feedback banner shared across all portals
  const toastBanner = toast && (
    <div className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-[90] max-w-[calc(100vw-2rem)] px-4 sm:px-5 py-3 rounded-2xl bg-[#102A34] text-white border border-[#C89B4B]/40 shadow-2xl text-xs font-semibold flex items-center gap-2">
      <CheckCircle2 className="w-4 h-4 text-[#E5C17B] shrink-0" />
      <span className="truncate">{toast}</span>
    </div>
  );

  // === SECTION 8: ROLE-BASED PORTAL ROUTING ===
  // Enforces both `portalMode` AND `currentUser.role` before rendering staff UIs.

  if (portalMode === "owner" && currentUser?.role === "owner") {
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
            setPortalMode("guest");
            navigate("home");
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

  if (portalMode === "admin" && currentUser?.role === "admin") {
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

  // Static primary navigation items localized via `TRANSLATIONS`
  const navLinks = [
    { id: "home", label: t.nav.home },
    { id: "suites", label: t.nav.suites },
    { id: "restaurant", label: t.nav.restaurant || "Restaurant" },
    { id: "activities", label: t.nav.activities || "Activities" },
    { id: "about", label: t.nav.about },
    { id: "contact", label: t.nav.contact },
  ];

  // Derived lists passed to Compare modal and Header Wishlist badge counter
  const comparedRooms = rooms.filter((r) => compareIds.includes(r.id));
  const allSavedItems = [...favs, ...favServices];

  return (
    <div
      className={`min-h-screen flex flex-col overflow-x-clip-safe transition-colors duration-300 ${
        lang === "KH" ? "font-kh" : "font-sans-resort"
      } ${
        isDark ? "bg-[#0b1215] text-slate-100" : "bg-[#FAF8F5] text-[#182026]"
      }`}
    >
      {/* Persistent Top Header (Navigation, Currency, Lang, Theme, Notifications, Profile) */}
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
        rooms={rooms}
        services={services}
        notifications={notifications}
        onMarkNotificationsRead={handleMarkNotificationsRead}
        onClickNotification={handleClickNotification}
        onDeleteNotification={handleDeleteNotification}
        onClearNotifications={handleClearNotifications}
        currentUser={currentUser}
        favs={allSavedItems}
        unreadWishlistCount={unreadWishlistCount}
        profileOpen={profileOpen}
        setProfileOpen={setProfileOpen}
        profileRef={profileRef}
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
        navigate={navigate}
        onOpenAccountSection={openAccountSection}
        jumpToHomeSection={jumpToHomeSection}
        onOpenAuth={() => {
          setAuthNotice("");
          setAuthOpen(true);
        }}
        onSwitchPortal={(targetPortal) => {
          setIsDark(true);
          setPortalMode(targetPortal);
        }}
        onSignOut={handleSignOut}
      />

      {/* Dynamic Guest Page Viewport (`key={page}` forces clean mount transitions per route) */}
      <main key={page} className="flex-1">
        {page === "home" && (
          <GuestHome
            t={t}
            isDark={isDark}
            currency={currency}
            rooms={rooms}
            services={services}
            currentUser={currentUser}
            onDetails={(r) => {
              setSelectedRoom(r);
              navigate("room-detail");
            }}
            onAvailabilitySearch={(criteria) => {
              setSearchCriteria(criteria);
              navigate("suites");
            }}
            onRequireReviewAuth={() => {
              setAuthNotice(
                "Please sign in to your Sea Breeze account to write a verified review.",
              );
              setAuthOpen(true);
            }}
            navigate={navigate}
          />
        )}

        {page === "suites" && (
          <GuestSuites
            t={t}
            isDark={isDark}
            currency={currency}
            rooms={rooms}
            reservations={reservations}
            favs={favs}
            compareIds={compareIds}
            searchCriteria={searchCriteria}
            onUpdateSearch={setSearchCriteria}
            onClearSearch={() => setSearchCriteria(null)}
            onToggleFav={toggleFav}
            onToggleCompare={toggleCompare}
            onDetails={(r) => {
              setSelectedRoom(r);
              navigate("room-detail");
            }}
            onReserve={requestReserve}
          />
        )}

        {page === "room-detail" && selectedRoom && (
          <GuestRoomDetail
            room={selectedRoom}
            isDark={isDark}
            currency={currency}
            onBack={() => navigate("suites")}
            onReserve={(r) => requestReserve(r)}
          />
        )}

        {page === "booking" && (
          <GuestBookingFlow
            rooms={rooms}
            services={services}
            initialRoom={bookingRoom || rooms[0]}
            searchCriteria={searchCriteria}
            currentUser={currentUser}
            isDark={isDark}
            currency={currency}
            onInspectRoom={(r) => {
              setSelectedRoom(r);
              navigate("room-detail");
            }}
            onComplete={handleBookingComplete}
            onCancel={() => navigate("home")}
          />
        )}

        {page === "restaurant" && (
          <GuestRestaurant
            t={t}
            services={services}
            isDark={isDark}
            currency={currency}
            favServices={favServices}
            onToggleServiceFav={toggleServiceFav}
            onOpenService={handleOpenService}
          />
        )}

        {page === "activities" && (
          <GuestActivities
            t={t}
            services={services}
            isDark={isDark}
            currency={currency}
            favServices={favServices}
            onToggleServiceFav={toggleServiceFav}
            onOpenService={handleOpenService}
          />
        )}

        {page === "gallery" && (
          <GuestGallery rooms={rooms} services={services} isDark={isDark} />
        )}

        {page === "about" && (
          <GuestAbout
            rooms={rooms}
            isDark={isDark}
            onNavigate={navigate}
            onBookNow={() => navigate("suites")}
          />
        )}

        {page === "contact" && (
          <GuestContact
            isDark={isDark}
            onToast={showToast}
            onSubmitInquiry={handleContactInquiry}
          />
        )}

        {page === "account" && (
          <GuestAccount
            currentUser={currentUser}
            reservations={reservations}
            rooms={rooms}
            services={services}
            favs={favs}
            favServices={favServices}
            initialSection={accountSection}
            isDark={isDark}
            currency={currency}
            onToggleFav={toggleFav}
            onToggleServiceFav={toggleServiceFav}
            onOpenService={handleOpenService}
            onInspectRoom={(r) => {
              setSelectedRoom(r);
              navigate("room-detail");
            }}
            onReserveRoom={requestReserve}
            onBrowseSuites={() => navigate("suites")}
            onCancelRes={handleCancelReservation}
            onUpdateProfile={(updates) => {
              setCurrentUser((prev) => {
                const updated = prev ? { ...prev, ...updates } : prev;
                if (updated && typeof window !== "undefined") {
                  localStorage.setItem(
                    "sbr_current_user",
                    JSON.stringify(updated),
                  );
                }
                return updated;
              });
              showToast("Profile details updated.");
            }}
          />
        )}
      </main>

      {/* Floating bottom-left Suite Compare bar (appears when 1–3 suites are selected) */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-3 sm:bottom-5 sm:left-5 z-40 max-w-[calc(100vw-5.25rem)] px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-[#102A34] text-white border border-[#C89B4B]/40 shadow-2xl flex items-center gap-2 sm:gap-3">
          <Scale className="w-4 h-4 text-[#E5C17B] shrink-0" />
          <span className="text-xs font-bold truncate">
            {compareIds.length}{" "}
            <span className="hidden xs:inline">
              Suite{compareIds.length > 1 ? "s" : ""}
            </span>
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

      {/* Floating bottom-right action stack (Full Menu on /restaurant + Concierge Help) */}
      <div className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-40 flex flex-col items-stretch gap-2.5 pointer-events-none">
        {page === "restaurant" && (
          <button
            type="button"
            onClick={handleOpenMenuBook}
            aria-label="Full Menu"
            className={`pointer-events-auto w-full h-11 sm:h-12 px-4 sm:px-5 rounded-2xl border shadow-xl backdrop-blur-md inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap transition-all duration-300 ease-out cursor-pointer hover:-translate-y-0.5 hover:shadow-2xl ${
              isDark
                ? "bg-[#111c21]/95 border-[#C89B4B]/60 text-[#F1D399] hover:bg-[#192830]"
                : "bg-[#FAF8F5]/95 border-[#C89B4B]/70 text-[#102A34] hover:bg-white"
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#C89B4B] shrink-0" />
            <span>Full Menu</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setConciergeOpen(true)}
          aria-label="Concierge Help"
          className="pointer-events-auto w-full h-11 sm:h-12 px-4 sm:px-5 rounded-2xl bg-[#102A34] hover:bg-[#19404F] text-white border border-[#C89B4B]/40 shadow-2xl inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-all"
        >
          <MessageCircle className="w-4 h-4 text-[#E5C17B] shrink-0" />
          <span className="hidden sm:inline">Concierge Help</span>
        </button>
      </div>

      {/* Persistent Global Footer */}
      <SiteFooter
        t={t}
        isDark={isDark}
        navLinks={navLinks}
        navigate={navigate}
        showToast={showToast}
        onOpenStaffPortal={() => {
          setAuthNotice(
            "Sign in with Owner or Front Desk credentials to enter the management suite.",
          );
          setAuthOpen(true);
        }}
      />

      {/* Side-by-side Suite Comparison Modal */}
      <CompareSuitesModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        comparedRooms={comparedRooms}
        isDark={isDark}
        currency={currency}
        onReserve={requestReserve}
      />

      {/* Single Service Reservation Modal (Dining / Drinks / Spa / Activities) */}
      <ServiceReservationModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        isDark={isDark}
        currency={currency}
        onConfirm={async (srv) => {
          const qty = Math.max(1, Number(srv.quantity || 1));

          try {
            // Decrement live stock atomically in MySQL via Laravel
            const res = await resortApi.reserveService(srv.id, qty);
            const remainingStock =
              res?.data?.remaining_stock ??
              Math.max(0, Number(srv.stock_quantity ?? 0) - qty);

            // Use the guest's actual checked-in room number instead of a hardcoded room
            const activeRoomLabel =
              reservations.find(
                (r) => String(r.status || "").toLowerCase() === "checked-in",
              )?.roomNumber || "Guest Order";

            // Sync updated stock immediately across Restaurant, Activities, and Menu Book
            setServices((prev) =>
              prev.map((item) =>
                item.id === srv.id
                  ? { ...item, stock_quantity: remainingStock }
                  : item,
              ),
            );

            // Record order entry in local operational list for Admin view continuity
            setServiceBookings((prev) => [
              {
                id: `SB-${Date.now()}`,
                time: "16:00",
                guest: currentUser?.name || "Guest",
                room: activeRoomLabel,
                service: `${srv.name} (x${qty})`,
                quantity: qty,
                total: res?.data?.total_price ?? Number(srv.price || 0) * qty,
                staff: "Concierge Team",
                payment: "Charge to Room",
                status: "Scheduled",
              },
              ...prev,
            ]);

            setSelectedService(null);
            showToast(
              `Reserved ${qty} × "${srv.name}"! (${remainingStock} left)`,
            );
            await refreshNotifications();
          } catch (err) {
            showToast(err.message || "Could not reserve this item.");
          }
        }}
      />

      {/* Multi-Item Digital Menu Book Modal (Batch Reservation Transaction) */}
      <MenuBookModal
        isOpen={menuBookOpen}
        onClose={() => setMenuBookOpen(false)}
        services={services}
        isDark={isDark}
        currency={currency}
        onConfirmBatch={async (selectedItems) => {
          try {
            const payload = selectedItems.map(({ id, quantity }) => ({
              id,
              quantity,
            }));
            // Batch endpoint validates stock and commits all items in one transaction
            const res = await resortApi.reserveServicesBatch(payload);
            const reservedList = res?.data?.items || [];

            // Resolve active checked-in room rather than falling back to hardcoded "V-101"
            const activeRoomLabel =
              reservations.find(
                (r) => String(r.status || "").toLowerCase() === "checked-in",
              )?.roomNumber || "Guest Order";

            // Apply returned remaining stock quantities to matching items in local state
            setServices((prev) =>
              prev.map((srv) => {
                const match = reservedList.find((r) => r.id === srv.id);
                return match
                  ? { ...srv, stock_quantity: match.remaining_stock }
                  : srv;
              }),
            );

            // Push one operational record per reserved line item
            const newBookings = reservedList.map((r, idx) => ({
              id: `SB-${Date.now()}-${idx}`,
              time: "16:00",
              guest: currentUser?.name || "Guest",
              room: activeRoomLabel,
              service: `${r.name} (x${r.quantity})`,
              quantity: r.quantity,
              total: r.total_price,
              staff: "Concierge Team",
              payment: "Charge to Room",
              status: "Scheduled",
            }));
            setServiceBookings((prev) => [...newBookings, ...prev]);

            const totalQty = reservedList.reduce(
              (acc, r) => acc + r.quantity,
              0,
            );
            setMenuBookOpen(false);
            showToast(
              `Order confirmed! ${totalQty} item${totalQty > 1 ? "s" : ""} reserved.`,
            );
            await refreshNotifications();
          } catch (err) {
            showToast(err.message || "Could not confirm your order.");
          }
        }}
      />

      {/* Live MySQL-backed Guest <-> Front Desk Chat Drawer */}
      <ConciergeDrawer
        isOpen={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        isDark={isDark}
        currentUser={currentUser}
        onRequireAuth={() => {
          setAuthNotice("Please sign in to chat live with our Front Desk.");
          setAuthOpen(true);
        }}
      />

      {/* Sanctum Sign-In / Sign-Up / Password Reset / 2FA Modal */}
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