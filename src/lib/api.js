const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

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

export const authApi = {
  register: (payload) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  verify2fa: (payload) => apiFetch('/auth/verify-2fa', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => apiFetch('/auth/me'),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
};

export const resortApi = {
  getRooms: (params = '') => apiFetch(`/rooms${params ? `?${params}` : ''}`),
  getRoom: (idOrCode) => apiFetch(`/rooms/${idOrCode}`),
  getServices: () => apiFetch('/services'),
  createReservation: (payload) => apiFetch('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  getReservations: () => apiFetch('/reservations'),
  updateReservation: (id, payload) => apiFetch(`/reservations/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createRequest: (payload) => apiFetch('/requests', { method: 'POST', body: JSON.stringify(payload) }),
  getOwnerAnalytics: () => apiFetch('/owner/analytics'),
};