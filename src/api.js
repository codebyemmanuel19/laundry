const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const getToken = () => localStorage.getItem('token');

export function saveSession(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('businessName', data.business?.name || '');
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('businessName');
  window.location.href = '/login';
}

export async function api(path, options = {}) {
  const token = getToken();
  const res = await fetch(API + path, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }
  if (res.status === 401 && token) { logout(); }
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}