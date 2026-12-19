import api from './client';

// The owner's catalogue
export const productApi = {
  list: () => api.get('/products'),
  get: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.patch(`/products/${id}`, data),
  remove: (id) => api.delete(`/products/${id}`),
  // mode 'add' (restock, or negative to remove) | 'set' (exact count)
  adjustStock: (id, mode, amount, note = '') => api.patch(`/products/${id}/stock`, { mode, amount, note }),
  history: (id) => api.get(`/products/${id}/inventory`),
  // rename / merge a category; to = '' moves its products to "General"
  renameCategory: (from, to) => api.patch('/products/categories', { from, to }),
};
