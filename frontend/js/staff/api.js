const API = 'http://localhost:3000/api';
const STAFF_ID = 2; // TEMPORARY until login is connected

async function api(path, options = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // الـ validation errors بترجع message كـ array
    const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new Error(msg || 'Request failed');
  }
  return data;
}

const getTickets = (category) =>
  api('/tickets' + (category ? `?category=${encodeURIComponent(category)}` : ''));

const getTicket = (id) => api(`/tickets/${id}`);

const updateStatus = (id, status, comment) =>
  api(`/tickets/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ staffId: STAFF_ID, status, comment }),
  });

const verifyPayment = (receiptId) =>
  api(`/payments/receipts/${receiptId}/verify`, {
    method: 'POST',
    body: JSON.stringify({ staffId: STAFF_ID }),
  });