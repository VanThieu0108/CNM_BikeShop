import api from '../../lib/axios.js';

const publicTimeout = 15000;
export const getProducts = (params, signal) => api.get('/products', { params, signal, timeout: publicTimeout });
export const getProduct = (slug, signal) => api.get(`/products/${encodeURIComponent(slug)}`, { signal, timeout: publicTimeout });
export const getCategories = (signal) => api.get('/categories', { signal, timeout: publicTimeout });
export const getBrands = (signal) => api.get('/brands', { signal, timeout: publicTimeout });
export const createProduct = (data) => api.post('/admin/products', data);

export const getAdminCategories = (params, signal) => api.get('/admin/categories', { params, signal });
export const getCategoryOptions = (signal) => api.get('/admin/categories/options', { signal });
export const getAdminCategory = (id, signal) => api.get(`/admin/categories/${id}`, { signal });
export const createCategory = (data) => api.post('/admin/categories', data);
export const updateCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const updateCategoryStatus = (id, is_active) => api.patch(`/admin/categories/${id}/status`, { is_active });
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`);

export const getAdminBrands = (params, signal) => api.get('/admin/brands', { params, signal });
export const getBrandOptions = (signal) => api.get('/admin/brands/options', { signal });
export const getAdminBrand = (id, signal) => api.get(`/admin/brands/${id}`, { signal });
export const createBrand = (data) => api.post('/admin/brands', data);
export const updateBrand = (id, data) => api.put(`/admin/brands/${id}`, data);
export const deleteBrand = (id) => api.delete(`/admin/brands/${id}`);
export const updateBrandStatus = (id, is_active) => api.patch(`/admin/brands/${id}/status`, { is_active });

export const getAdminProducts = (params, signal) => api.get('/admin/products', { params, signal });
export const getAdminProduct = (id, signal) => api.get(`/admin/products/${id}`, { signal });
export const getProductConfig = (signal) => api.get('/admin/products/config', { signal });
export const updateProduct = (id, data) => {
  if (data instanceof FormData) { data.set('_method', 'PUT'); return api.post(`/admin/products/${id}`, data); }
  return api.put(`/admin/products/${id}`, data);
};
export const deleteProduct = (id) => api.delete(`/admin/products/${id}`);
export const updateProductStatus = (id, status) => api.patch(`/admin/products/${id}/status`, { status });
export const updateProductFeatured = (id, is_featured) => api.patch(`/admin/products/${id}/featured`, { is_featured });
export const uploadProductImages = (id, files) => { const data = new FormData(); files.forEach((file) => data.append('images[]', file)); return api.post(`/admin/products/${id}/images`, data); };
export const deleteProductImage = (id, imageId) => api.delete(`/admin/products/${id}/images/${imageId}`);
export const setPrimaryProductImage = (id, imageId) => api.patch(`/admin/products/${id}/images/${imageId}/primary`);
export const reorderProductImages = (id, image_ids) => api.patch(`/admin/products/${id}/images/reorder`, { image_ids });
