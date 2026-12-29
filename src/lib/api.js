/**
 * src/lib/api.js
 * --------------------------------------------------------------------------
 * Centralized API client and service-inventory helper for Sea Breeze Resort:
 * - apiFetch()            : Core fetch wrapper with Sanctum Bearer auth
 * - authApi               : Register, Login, 2FA, Password Reset, Profile, Logout
 * - resortApi             : Rooms, Services (list & reserve), Reservations, Requests, Reviews, Analytics
 * - getAvailabilityInfo() : Converts inventory fields into clean UI availability labels
 * --------------------------------------------------------------------------
 */

/**
 * Base URL for the Laravel Backend API.
 * Uses NEXT_PUBLIC_API_URL from .env.local if available, otherwise defaults to local Laravel server.
 */
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

/**
 * Core fetch wrapper that automatically attaches the Sanctum Bearer token (`sb_token`)
 * from localStorage and handles JSON parsing & error throwing.
 */
export async function apiFetch(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('sb_token') : null;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    cache: 'no-store',
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }

  return data;
}

/**
 * Authentication endpoints (Register, Login, 2FA, Password Reset, Profile, Logout).
 */
export const authApi = {
  register: (payload) =>
    apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  verify2fa: (payload) =>
    apiFetch('/auth/verify-2fa', { method: 'POST', body: JSON.stringify(payload) }),
  forgotPassword: (payload) =>
    apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload) }),
  resetPassword: (payload) =>
    apiFetch('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => apiFetch('/auth/me'),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
};

/**
 * Resort Management endpoints (Rooms, Services, Reservations, Guest Requests, Reviews & Analytics).
 */
export const resortApi = {
  // Rooms & Suites
  getRooms: (params = '') => apiFetch(`/rooms${params ? `?${params}` : ''}`),
  getRoom: (idOrCode) => apiFetch(`/rooms/${idOrCode}`),

  // Dining, Spa & Coastal Services
  getServices: (category = '') =>
    apiFetch(`/services${category ? `?category=${encodeURIComponent(category)}` : ''}`),

  // Reserve a specific quantity of a service & decrement stock_quantity atomically
  reserveService: (id, quantity) =>
    apiFetch(`/services/${id}/reserve`, {
      method: 'POST',
      body: JSON.stringify({ quantity }),
    }),

  // Reservations (Rooms)
  createReservation: (payload) =>
    apiFetch('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  getReservations: () => apiFetch('/reservations'),
  updateReservation: (id, payload) =>
    apiFetch(`/reservations/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Concierge & Guest Requests
  createRequest: (payload) =>
    apiFetch('/requests', { method: 'POST', body: JSON.stringify(payload) }),

  // Guest Reviews (Public GET; Sanctum-protected POST, PATCH, DELETE)
  getReviews: () => apiFetch('/reviews'),
  createReview: (payload) =>
    apiFetch('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  updateReview: (id, payload) =>
    apiFetch(`/reviews/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteReview: (id) =>
    apiFetch(`/reviews/${id}`, { method: 'DELETE' }),

  // Owner Portal Analytics
  getOwnerAnalytics: () => apiFetch('/owner/analytics'),
};

/**
 * Parses service inventory fields (unit_type, stock_quantity, capacity_per_unit, duration)
 * into clean UI display strings for Restaurant & Activities cards.
 */
export function getAvailabilityInfo(item) {
  const stock = Number(item?.stock_quantity ?? 0);
  const capacity = Number(item?.capacity_per_unit ?? 0);
  const unit = (item?.unit_type ?? '').toLowerCase();
  const hasDuration = Boolean(item?.duration && item.duration.trim().length > 0);

  if (stock <= 0) {
    return {
      isOutOfStock: true,
      isLowStock: false,
      label: 'Out of Stock',
      metaLine: hasDuration ? `${item.duration} · Out of Stock` : 'Out of Stock',
      buttonLabel: 'Out of Stock',
    };
  }

  let unitLabel = 'left';
  switch (unit) {
    case 'dish':
      unitLabel = stock === 1 ? 'serving left' : 'servings left';
      break;
    case 'table':
      unitLabel = stock === 1 ? 'table left' : 'tables left';
      break;
    case 'slot':
      unitLabel = stock === 1 ? 'slot left' : 'slots left';
      break;
    case 'rental':
      unitLabel = 'available';
      break;
    default:
      unitLabel = 'left';
      break;
  }

  let label = `${stock} ${unitLabel}`;

  // Append guest capacity for tables/rentals when capacity > 1
  if ((unit === 'table' || unit === 'rental') && capacity > 1) {
    label += ` · Up to ${capacity} guests`;
  }

  const isLowStock = stock <= 5;
  const metaLine = hasDuration ? `${item.duration} · ${label}` : label;

  return {
    isOutOfStock: false,
    isLowStock,
    label,
    metaLine,
    buttonLabel: 'Reserve →',
  };
}