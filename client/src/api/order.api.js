import api from './client';

// The owner's orders and custom requests
export const orderApi = {
  list: (status) => api.get(`/orders${status ? `?status=${status}` : ''}`),
  get: (id) => api.get(`/orders/${id}`),
  setStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  requests: () => api.get('/orders/requests'),
  setRequestStatus: (id, status) => api.patch(`/orders/requests/${id}`, { status }),
};
