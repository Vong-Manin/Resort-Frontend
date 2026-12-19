/**
 * Central API client for Sea Breeze Resort.
 * Runs against local mock arrays when NEXT_PUBLIC_USE_MOCK_DATA is not "false".
 * To connect a real backend (Laravel, Node, etc.), set NEXT_PUBLIC_USE_MOCK_DATA=false
 * and point NEXT_PUBLIC_API_BASE_URL in .env to your API server.
 */

import { INITIAL_ROOMS } from '../data/rooms';
import { INITIAL_SERVICES } from '../data/services';
import { GUEST_REVIEWS } from '../data/reviews';
import {
  INITIAL_RESERVATIONS,
  INITIAL_SERVICE_BOOKINGS,
  INITIAL_REQUESTS,
  DEFAULT_STAFF,
  DEFAULT_INVENTORY,
  DEFAULT_EXPENSES,
  DEFAULT_LOGS,
} from '../data/mockOperations';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000/api';
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'false';

async function request(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('sbr_auth_token') : null;
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'API request failed');
  }
  return res.json();
}

export const api = {
  // Authentication
  auth: {
    login: (credentials) =>
      USE_MOCK
        ? Promise.resolve({ user: credentials })
        : request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (payload) =>
      USE_MOCK
        ? Promise.resolve({ user: payload })
        : request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    logout: () =>
      USE_MOCK ? Promise.resolve({ ok: true }) : request('/auth/logout', { method: 'POST' }),
  },

  // Rooms & Suites
  rooms: {
    getAll: () => (USE_MOCK ? Promise.resolve(INITIAL_ROOMS) : request('/rooms')),
    updateRate: (roomId, price) =>
      USE_MOCK
        ? Promise.resolve({ id: roomId, price })
        : request(`/rooms/${roomId}/rate`, { method: 'PATCH', body: JSON.stringify({ price }) }),
    updateStatus: (roomId, status) =>
      USE_MOCK
        ? Promise.resolve({ id: roomId, status })
        : request(`/rooms/${roomId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  },

  // Reservations
  reservations: {
    getAll: () => (USE_MOCK ? Promise.resolve(INITIAL_RESERVATIONS) : request('/reservations')),
    create: (payload) =>
      USE_MOCK
        ? Promise.resolve(payload)
        : request('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
    updateStatus: (id, status, paymentStatus) =>
      USE_MOCK
        ? Promise.resolve({ id, status, paymentStatus })
        : request(`/reservations/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status, payment_status: paymentStatus }),
          }),
  },

  // Resort Experiences & Services
  services: {
    getAll: () => (USE_MOCK ? Promise.resolve(INITIAL_SERVICES) : request('/services')),
    toggleActive: (id, active) =>
      USE_MOCK
        ? Promise.resolve({ id, active })
        : request(`/services/${id}`, { method: 'PATCH', body: JSON.stringify({ is_active: active }) }),
    book: (payload) =>
      USE_MOCK
        ? Promise.resolve(payload)
        : request('/service-bookings', { method: 'POST', body: JSON.stringify(payload) }),
    getBookings: () => (USE_MOCK ? Promise.resolve(INITIAL_SERVICE_BOOKINGS) : request('/service-bookings')),
  },

  // Reviews
  reviews: {
    getAll: () => (USE_MOCK ? Promise.resolve(GUEST_REVIEWS) : request('/reviews')),
  },

  // Operations (Front Desk & Owner)
  operations: {
    getRequests: () => (USE_MOCK ? Promise.resolve(INITIAL_REQUESTS) : request('/guest-requests')),
    createRequest: (payload) =>
      USE_MOCK
        ? Promise.resolve(payload)
        : request('/guest-requests', { method: 'POST', body: JSON.stringify(payload) }),
    getStaff: () => (USE_MOCK ? Promise.resolve(DEFAULT_STAFF) : request('/staff')),
    getInventory: () => (USE_MOCK ? Promise.resolve(DEFAULT_INVENTORY) : request('/inventory')),
    getExpenses: () => (USE_MOCK ? Promise.resolve(DEFAULT_EXPENSES) : request('/expenses')),
    createExpense: (payload) =>
      USE_MOCK
        ? Promise.resolve(payload)
        : request('/expenses', { method: 'POST', body: JSON.stringify(payload) }),
    getLogs: () => (USE_MOCK ? Promise.resolve(DEFAULT_LOGS) : request('/activity-logs')),
  },
};
