import api from './client';

const s = (slug) => `/public/stores/${encodeURIComponent(slug)}`;

// Customer-facing endpoints (no login needed)
export const publicApi = {
  getStore: (slug) => api.get(s(slug)),
  getProduct: (slug, product) => api.get(`${s(slug)}/products/${encodeURIComponent(product)}`),
  // body: { storeId, items: [{ product, quantity, options }], customer }
  placeOrder: (slug, body) => api.post(`${s(slug)}/orders`, body),
  trackOrder: (slug, orderNumber, phone) => api.get(`${s(slug)}/orders/${encodeURIComponent(orderNumber)}?phone=${encodeURIComponent(phone)}`),
  customRequest: (slug, body) => api.post(`${s(slug)}/requests`, body),
};
