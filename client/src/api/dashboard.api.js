import api from './client';

// The owner's business summary (totals, sales by day, recent orders, bestsellers, low stock)
export const dashboardApi = {
  summary: () => api.get('/dashboard'),
};
