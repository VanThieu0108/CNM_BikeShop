import api from '../../lib/axios.js';

export const getProductReviews = (productId) => api.get(`/products/${productId}/reviews`);
export const createReview = (productId, data) => api.post(`/products/${productId}/reviews`, data);
export const getAdminReviews = () => api.get('/admin/reviews');
