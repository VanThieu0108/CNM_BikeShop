import api from '../../lib/axios.js';

export const getCart = () => api.get('/cart');
export const addCartItem = (data) => api.post('/cart/items', data);
export const updateCartItem = (id, data) => api.patch(`/cart/items/${id}`, data);
export const removeCartItem = (id) => api.delete(`/cart/items/${id}`);
export const createOrder = (data) => api.post('/orders', data);
export const getOrders = () => api.get('/orders');
