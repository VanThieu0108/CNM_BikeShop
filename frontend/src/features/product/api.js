import api from '../../lib/axios.js';

export const getProducts = (params) => api.get('/products', { params });
export const getProduct = (slug) => api.get(`/products/${slug}`);
export const getCategories = () => api.get('/categories');
export const getBrands = () => api.get('/brands');
export const createProduct = (data) => api.post('/admin/products', data);

export const getAdminCategories = (params, signal) => api.get('/admin/categories', { params, signal });
export const getCategoryOptions = (signal) => api.get('/admin/categories/options', { signal });
export const getAdminCategory = (id, signal) => api.get(`/admin/categories/${id}`, { signal });
export const createCategory = (data) => api.post('/admin/categories', data);
export const updateCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const updateCategoryStatus = (id, is_active) => api.patch(`/admin/categories/${id}/status`, { is_active });
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`);
