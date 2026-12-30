const TOKEN_KEY = 'cc_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getPublicSettings() {
    return request('/api/v1/settings/public');
  },
  getSharedReport(token) {
    return request(`/api/v1/reports/shared/${token}`);
  },

  // Auth
  register(payload) {
    return request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  login(payload) {
    return request('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  adminLogin(payload) {
    return request('/api/v1/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  getMe() {
    return request('/api/v1/auth/me');
  },
  updateMe(payload) {
    return request('/api/v1/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
  },

  // Evaluation & Attempts
  listAttempts() {
    return request('/api/v1/attempts');
  },
  startAttempt() {
    return request('/api/v1/attempts/start', { method: 'POST' });
  },
  getAttempt(attemptId) {
    return request(`/api/v1/attempts/${attemptId}`);
  },
  deleteAttempt(attemptId) {
    return request(`/api/v1/attempts/${attemptId}`, { method: 'DELETE' });
  },
  saveResponses(attemptId, answers) {
    return request(`/api/v1/attempts/${attemptId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ answers })
    });
  },
  advanceAttempt(attemptId) {
    return request(`/api/v1/attempts/${attemptId}/advance`, {
      method: 'POST'
    });
  },
  submitAttempt(attemptId) {
    return request(`/api/v1/attempts/${attemptId}/submit`, {
      method: 'POST'
    });
  },
  getReport(attemptId) {
    return request(`/api/v1/attempts/${attemptId}/report`);
  },
  updateChecklist(attemptId, checklistDone) {
    return request(`/api/v1/attempts/${attemptId}/checklist`, {
      method: 'PATCH',
      body: JSON.stringify({ checklistDone })
    });
  },
  shareReport(attemptId) {
    return request(`/api/v1/attempts/${attemptId}/share`, { method: 'POST' });
  },
  unshareReport(attemptId) {
    return request(`/api/v1/attempts/${attemptId}/share`, { method: 'DELETE' });
  },

  // Admin
  getAdminOverview() {
    return request('/api/v1/admin/overview');
  },
  createCategory(payload) {
    return request('/api/v1/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  updateCategory(id, payload) {
    return request(`/api/v1/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  deleteCategory(id) {
    return request(`/api/v1/admin/categories/${id}`, {
      method: 'DELETE'
    });
  },
  createQuestion(payload) {
    return request('/api/v1/admin/questions', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  updateQuestion(id, payload) {
    return request(`/api/v1/admin/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  approveQuestion(id) {
    return request(`/api/v1/admin/questions/${id}/approve`, {
      method: 'POST'
    });
  },
  deleteQuestion(id) {
    return request(`/api/v1/admin/questions/${id}`, {
      method: 'DELETE'
    });
  },
  updateAdminSettings(payload) {
    return request('/api/v1/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  testLlm(model) {
    return request('/api/v1/admin/test-llm', {
      method: 'POST',
      body: JSON.stringify({ model })
    });
  }
};
