import api from '../../lib/axios.js';

export const getProductReviews = (productId, params) => api.get(`/products/${productId}/reviews`, { params });
export const createReview = (productId, data) => api.post(`/products/${productId}/reviews`, data);
export const updateReview = (reviewId, data) => api.patch(`/reviews/${reviewId}`, data);
export const deleteReview = (reviewId) => api.delete(`/reviews/${reviewId}`);
export const getAdminReviews = (params) => api.get('/admin/reviews', { params });
export const moderateReview = (reviewId, status) => api.patch(`/admin/reviews/${reviewId}/moderation`, { status });
