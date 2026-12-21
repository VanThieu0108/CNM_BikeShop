import api from '../../lib/axios.js';

export const getProducts = (params) => api.get('/products', { params });
export const getProduct = (slug) => api.get(`/products/${slug}`);
export const getCategories = () => api.get('/categories');
export const getBrands = () => api.get('/brands');
export const createProduct = (data) => api.post('/admin/products', data);
