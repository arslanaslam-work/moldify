import api from './client';

// The logged-in owner's own store
export const storeApi = {
  checkSlug: (slug) => api.get(`/stores/check-slug/${encodeURIComponent(slug)}`),
  create: (data) => api.post('/stores', data),
  getMine: () => api.get('/stores/me'),
  update: (data) => api.patch('/stores/me', data), // profile, contact, location, social
  updateSlug: (slug) => api.patch('/stores/me/slug', { slug }),
  setPublished: (isPublished) => api.patch('/stores/me/publish', { isPublished }),
};

export const themeApi = {
  presets: () => api.get('/themes/presets'),
};
