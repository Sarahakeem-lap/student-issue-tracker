const API = 'http://localhost:3000/api';
const LOGIN_PAGE = '../login.html';
const getArticles = () => api('/knowledge-base');
const getToken = () => localStorage.getItem('accessToken');

function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('currentUser')); } catch { return null; }
}

function clearSession() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('currentUser');
}

// TEMPORARY: الباك لسه بيستنى staffId في الـ body، وبيتشال لما يقرا الموظف من التوكن
const currentStaffId = () => getCurrentUser()?.id;

async function api(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(API + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  if (res.status === 401) {
    clearSession();
    location.replace(LOGIN_PAGE);
    throw new Error('Session expired. Please log in again.');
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
    body: JSON.stringify({ staffId: currentStaffId(), status, comment }),
  });

const verifyPayment = (receiptId) =>
  api(`/payments/receipts/${receiptId}/verify`, {
    method: 'POST',
    body: JSON.stringify({ staffId: currentStaffId() }),
  });
  const requestClarification = (id, message) =>
  api(`/tickets/${id}/clarification`, { method: 'POST', body: JSON.stringify({ message }) });

const markClarified = (id) =>
  api(`/tickets/${id}/clarification/resolve`, { method: 'PATCH' });

const getAccount = () => api('/account/me');

const updateAccount = (data) =>
  api('/account/me', { method: 'PATCH', body: JSON.stringify(data) });

const getNotifications = () => api('/notifications');
const getUnreadCount = () => api('/notifications/unread-count');
const markNotificationRead = (id) => api(`/notifications/${id}/read`, { method: 'PATCH' });
const markAllNotificationsRead = () => api('/notifications/read-all', { method: 'PATCH' });