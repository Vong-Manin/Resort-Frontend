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
 * Authentication endpoints (Register, Login, 2FA Verification, Profile, Logout).
 */
export const authApi = {
  register: (payload) =>
    apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  verify2fa: (payload) =>
    apiFetch('/auth/verify-2fa', { method: 'POST', body: JSON.stringify(payload) }),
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
  getServices: () => apiFetch('/services'),

  // Reservations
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