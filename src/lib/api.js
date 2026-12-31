/**
 * src/lib/api.js
 * --------------------------------------------------------------------------
 * Centralized API client and stock-label helper for Sea Breeze Resort.
 *
 * Exports:
 *   1. apiFetch()            - Core fetch wrapper with Sanctum Bearer auth
 *                              (`sb_token`), cache-disabled requests, and
 *                              normalized error messages.
 *   2. authApi               - Auth endpoints (register, login, 2FA, reset,
 *                              current user, logout).
 *   3. profileApi            - Authenticated user profile update (name,
 *                              country, phone) synced with MySQL.
 *   4. resortApi             - Catalog, single/batch service reservation, room
 *                              reservations, cancel, clean, inquiries, reviews,
 *                              and analytics.
 *   5. notificationApi       - Per-user notification feed CRUD synced with MySQL.
 *   6. wishlistApi           - Saved rooms & services synced with MySQL.
 *   7. chatApi               - Real Guest <-> Front Desk chat synced with MySQL.
 *   8. getAvailabilityInfo() - Converts service inventory fields into clean UI
 *                              availability labels.
 * --------------------------------------------------------------------------
 */

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export async function apiFetch(endpoint, options = {}) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("sb_token") : null;

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    cache: "no-store",
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiFetch("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  verify2fa: (payload) =>
    apiFetch("/auth/verify-2fa", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  forgotPassword: (payload) =>
    apiFetch("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resetPassword: (payload) =>
    apiFetch("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => apiFetch("/auth/me"),
  logout: () => apiFetch("/auth/logout", { method: "POST" }),
};

/**
 * Authenticated profile management endpoints (auth:sanctum).
 */
export const profileApi = {
  // Persists name, clean country name (e.g. "Cambodia"), and phone to MySQL
  update: (payload) =>
    apiFetch("/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

export const resortApi = {
  getRooms: (params = "") => apiFetch(`/rooms${params ? `?${params}` : ""}`),
  getRoom: (idOrCode) => apiFetch(`/rooms/${idOrCode}`),
  markRoomCleaned: (id) =>
    apiFetch(`/rooms/${id}/clean`, { method: "PATCH" }),

  getServices: (category = "") =>
    apiFetch(
      `/services${category ? `?category=${encodeURIComponent(category)}` : ""}`,
    ),

  reserveService: (id, quantity) =>
    apiFetch(`/services/${id}/reserve`, {
      method: "POST",
      body: JSON.stringify({ quantity }),
    }),

  reserveServicesBatch: (items) =>
    apiFetch("/services/reserve-batch", {
      method: "POST",
      body: JSON.stringify({ items }),
    }),

  createReservation: (payload) =>
    apiFetch("/reservations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getReservations: () => apiFetch("/reservations"),
  updateReservation: (id, payload) =>
    apiFetch(`/reservations/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  cancelReservation: (id) =>
    apiFetch(`/reservations/${id}/cancel`, { method: "POST" }),

  createRequest: (payload) =>
    apiFetch("/requests", { method: "POST", body: JSON.stringify(payload) }),

  getReviews: () => apiFetch("/reviews"),
  createReview: (payload) =>
    apiFetch("/reviews", { method: "POST", body: JSON.stringify(payload) }),
  updateReview: (id, payload) =>
    apiFetch(`/reviews/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteReview: (id) => apiFetch(`/reviews/${id}`, { method: "DELETE" }),

  getOwnerAnalytics: () => apiFetch("/owner/analytics"),
};

export const notificationApi = {
  getAll: () => apiFetch("/notifications"),
  markRead: (id) => apiFetch(`/notifications/${id}/read`, { method: "POST" }),
  markAllRead: () => apiFetch("/notifications/read-all", { method: "POST" }),
  remove: (id) => apiFetch(`/notifications/${id}`, { method: "DELETE" }),
  clearAll: () => apiFetch("/notifications", { method: "DELETE" }),
};

export const wishlistApi = {
  getAll: () => apiFetch("/wishlist"),
  toggle: (itemType, itemId) =>
    apiFetch("/wishlist/toggle", {
      method: "POST",
      body: JSON.stringify({ item_type: itemType, item_id: itemId }),
    }),
};

/**
 * Real Guest <-> Front Desk / Owner chat persisted in MySQL (auth:sanctum).
 */
export const chatApi = {
  getConversations: () => apiFetch("/chat/conversations"),
  getMessages: (guestId = null) =>
    apiFetch(guestId ? `/chat/messages/${guestId}` : "/chat/messages"),
  sendMessage: (message, guestId = null) =>
    apiFetch("/chat/messages", {
      method: "POST",
      body: JSON.stringify({
        message,
        ...(guestId ? { guest_id: guestId } : {}),
      }),
    }),
};

export function getAvailabilityInfo(item) {
  const stock = Number(item?.stock_quantity ?? 0);
  const capacity = Number(item?.capacity_per_unit ?? 0);
  const unit = (item?.unit_type ?? "").toLowerCase();
  const hasDuration = Boolean(
    item?.duration && item.duration.trim().length > 0,
  );

  if (stock <= 0) {
    return {
      isOutOfStock: true,
      isLowStock: false,
      label: "Out of Stock",
      metaLine: hasDuration ? `${item.duration} · Out of Stock` : "Out of Stock",
      buttonLabel: "Out of Stock",
    };
  }

  let unitLabel = "left";
  switch (unit) {
    case "dish":
      unitLabel = stock === 1 ? "serving left" : "servings left";
      break;
    case "table":
      unitLabel = stock === 1 ? "table left" : "tables left";
      break;
    case "slot":
      unitLabel = stock === 1 ? "slot left" : "slots left";
      break;
    case "rental":
      unitLabel = "available";
      break;
    default:
      unitLabel = "left";
      break;
  }

  let label = `${stock} ${unitLabel}`;
  if ((unit === "table" || unit === "rental") && capacity > 1) {
    label += ` · Up to ${capacity} guests`;
  }

  const isLowStock = stock < 10;
  const metaLine = hasDuration ? `${item.duration} · ${label}` : label;

  return {
    isOutOfStock: false,
    isLowStock,
    label,
    metaLine,
    buttonLabel: "Reserve →",
  };
}