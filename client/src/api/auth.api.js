import api from './client';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  updateMe: (data) => api.patch('/auth/me', data), // { name?, email?, currentPassword? }
  changePassword: (data) => api.patch('/auth/password', data), // { currentPassword, newPassword }
};

export const healthApi = {
  check: () => api.get('/health'),
};
