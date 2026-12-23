import api, { initializeCsrfCookie } from '../../lib/axios.js';

export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (details) => api.post('/auth/register', details);
export const logout = () => api.post('/auth/logout');
export const getCurrentUser = () => api.get('/auth/me');
export const updateProfile = async (details) => {
  await initializeCsrfCookie();
  return api.patch('/auth/me', details);
};

export const forgotPassword = async (payload) => {
  await initializeCsrfCookie();
  return api.post('/auth/forgot-password', payload);
};

export const resetPassword = async (payload) => {
  await initializeCsrfCookie();
  return api.post('/auth/reset-password', payload);
};

export const changePassword = async (payload) => {
  await initializeCsrfCookie();
  return api.post('/auth/change-password', payload);
};

export const getSocialRedirectUrl = (provider) => {
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1';
  return `${apiUrl}/auth/${provider}/redirect`;
};

export const completeSocialEmail = async (payload) => {
  await initializeCsrfCookie();
  return api.post('/auth/social/complete-email', payload);
};

export const getAdminUsers = (params) => api.get('/admin/users', { params });
export const getAdminUser = (id) => api.get(`/admin/users/${id}`);
export const updateAdminUser = async (id, payload) => {
  await initializeCsrfCookie();
  return api.patch(`/admin/users/${id}`, payload);
};
export const updateAdminUserStatus = async (id, isActive) => {
  await initializeCsrfCookie();
  return api.patch(`/admin/users/${id}/status`, { is_active: isActive });
};
