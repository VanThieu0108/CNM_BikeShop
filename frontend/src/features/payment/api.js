import api from '../../lib/axios.js';

export const createCheckoutSession = (orderId) => api.post('/payments/checkout-session', { order_id: orderId });
export const getPayment = (id) => api.get(`/payments/${id}`);
export const listPayments = (params = {}) => api.get('/admin/payments', { params });
