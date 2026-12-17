const BASE = 'http://localhost:4000/api';

function getToken() {
  return localStorage.getItem('lumina_token') || '';
}
function setToken(token) {
  if (token) localStorage.setItem('lumina_token', token);
  else localStorage.removeItem('lumina_token');
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),

  getVenues: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.power) params.set('power', '1');
    if (filters.generator) params.set('generator', '1');
    if (filters.water) params.set('water', '1');
    if (filters.seatsOnly) params.set('seatsOnly', '1');
    if (filters.vip) params.set('vip', '1');
    if (filters.q) params.set('q', filters.q);
    const qs = params.toString();
    return request(`/venues${qs ? '?' + qs : ''}`);
  },
  createVenue: (payload) => request('/venues', { method: 'POST', body: JSON.stringify(payload) }),
  updateVenue: (id, patch) => request(`/venues/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),

  getBookings: () => request('/bookings'),
  createBooking: (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  cancelBooking: (dbId) => request(`/bookings/${dbId}/cancel`, { method: 'POST' }),

  activatePro: () => request('/users/me/pro', { method: 'POST' }),
  activateVip: () => request('/users/me/vip', { method: 'POST' }),
  linkCard: (card) => request('/users/me/card', { method: 'POST', body: JSON.stringify({ card }) }),

  setToken,
  getToken,
};