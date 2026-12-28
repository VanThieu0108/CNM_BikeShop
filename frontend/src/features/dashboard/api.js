import api from '../../lib/axios.js';

/*
 * Expected `data` of each endpoint (they still answer 501), for the last `days` days:
 *   summary:  { revenue_vnd, orders_count, items_sold, customers_count }
 *   sales:    [{ date: 'YYYY-MM-DD', revenue_vnd, orders_count }], one row per day, oldest first
 *   products: [{ product_id, name, sku, quantity_sold, revenue_vnd }], best sellers first
 */
export const getDashboardSummary = (params) => api.get('/admin/dashboard/summary', { params });
export const getSalesStats = (params) => api.get('/admin/dashboard/sales', { params });
export const getProductStats = (params) => api.get('/admin/dashboard/products', { params });
