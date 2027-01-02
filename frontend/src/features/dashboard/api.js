import api from '../../lib/axios.js';

// Each endpoint accepts { days } (1–365, default 30) and counts paid orders that are not cancelled.
export const getDashboardSummary = (params) => api.get('/admin/dashboard/summary', { params });
export const getSalesStats = (params) => api.get('/admin/dashboard/sales', { params });
export const getProductStats = (params) => api.get('/admin/dashboard/products', { params });
