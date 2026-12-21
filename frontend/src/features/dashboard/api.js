import api from '../../lib/axios.js';

export const getDashboardSummary = () => api.get('/admin/dashboard/summary');
export const getSalesStats = (params) => api.get('/admin/dashboard/sales', { params });
