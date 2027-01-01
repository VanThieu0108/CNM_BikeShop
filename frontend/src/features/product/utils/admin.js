export { categorySlug as slugify } from './category.js';

export function adminError(error) {
  const messages = {
    UNAUTHENTICATED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này.',
    NOT_FOUND: 'Dữ liệu không còn tồn tại.',
    CSRF_TOKEN_MISMATCH: 'Phiên bảo mật đã hết hạn. Vui lòng tải lại trang.',
    NETWORK_ERROR: 'Không thể kết nối máy chủ. Vui lòng thử lại.',
    SERVER_ERROR: 'Máy chủ gặp sự cố. Vui lòng thử lại.',
  };
  return messages[error.apiCode] ?? Object.values(error.validationErrors ?? error.response?.data?.errors ?? {}).flat()[0] ?? error.apiMessage ?? 'Không thể thực hiện thao tác.';
}

export function validateIdentity(values, { product = false } = {}) {
  const errors = {};
  if (!values.name.trim()) errors.name = ['Vui lòng nhập tên.'];
  else if ([...values.name.trim()].length > 255) errors.name = ['Tên tối đa 255 ký tự.'];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim()) || values.slug.trim().length > 255) errors.slug = ['Đường dẫn chỉ dùng chữ thường không dấu, số và dấu gạch ngang; tối đa 255 ký tự.'];
  if (product && (!values.sku.trim() || [...values.sku.trim()].length > 80)) errors.sku = ['SKU bắt buộc và tối đa 80 ký tự.'];
  if (values.description.length > 20000) errors.description = ['Mô tả tối đa 20.000 ký tự.'];
  return errors;
}

export const brandQuery = { search: '', status: 'all', sort: 'newest', page: 1, per_page: 10 };
export const productQuery = { ...brandQuery, category_id: '', brand_id: '', price_min: '', price_max: '', stock: 'all', is_featured: '' };

export function runProductAdminAction(action) {
  const event = new CustomEvent('product-admin:action', { cancelable: true, detail: action });
  if (window.dispatchEvent(event)) return action();
}
