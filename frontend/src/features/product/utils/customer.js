import { heroImageSources } from './productImage.js';
export { staticImage, safeImageUrl, productMedia, productImageSources } from './productImage.js';

export const heroImages = [
  ['hero-mountain', 'calli-7100', 'Chinh phục', 'mọi cung đường.'],
  ['hero-performance', 'twitter-leopard-pro-27-5-inch', 'Bứt phá', 'mọi giới hạn.'],
  ['hero-adventure', 'galaxy-th19-24-inch', 'Tự do', 'khám phá.'],
].flatMap(([slug, productSlug, title, accent]) => {
  const sources = heroImageSources(slug, productSlug);
  return sources.length ? [{ id: slug, sources, title, accent }] : [];
});

export const catalogDefaults = {
  search: '', category_ids: [], brand_ids: [], price_min: '', price_max: '',
  stock: 'all', is_featured: '', sort: 'recommended', page: 1, per_page: 12,
};

export function readCatalogQuery(search) {
  const params = new URLSearchParams(search);
  const multiple = (field, legacy) => [...new Set([
    ...(params.get(field) ?? '').split(','), ...params.getAll(`${field}[]`), params.get(legacy) ?? '',
  ].filter(Boolean))];
  return {
    search: params.get('search') ?? '', category_ids: multiple('category_ids', 'category_id'), brand_ids: multiple('brand_ids', 'brand_id'),
    price_min: params.get('price_min') ?? '', price_max: params.get('price_max') ?? '',
    stock: params.get('stock') ?? 'all', is_featured: params.get('is_featured') ?? '',
    sort: params.get('sort') ?? 'recommended', page: params.get('page') ?? 1, per_page: params.get('per_page') ?? 12,
  };
}

export function priceRangeError(query) {
  for (const value of [query.price_min, query.price_max]) {
    if (value !== '' && (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)))) {
      return 'Giá phải là số nguyên VND không âm, trong giới hạn cho phép.';
    }
  }
  if (query.price_min !== '' && query.price_max !== '' && Number(query.price_min) > Number(query.price_max)) {
    return 'Giá tối đa phải lớn hơn hoặc bằng giá tối thiểu.';
  }
  return '';
}

export function customerError(error) {
  const status = error.response?.status;
  if (status === 401) return 'Yêu cầu cần đăng nhập (HTTP 401).';
  if (status === 403) return 'Bạn không có quyền truy cập dữ liệu này (HTTP 403).';
  if (status === 404) return 'Dữ liệu không tồn tại hoặc không còn được công khai (HTTP 404).';
  if (status === 419) return 'Phiên bảo mật đã hết hạn. Vui lòng tải lại trang.';
  if (status === 429) return 'Có quá nhiều yêu cầu. Vui lòng chờ rồi thử lại.';
  if (status === 501) return 'API này chưa được triển khai (HTTP 501).';
  if (status >= 500) return `Máy chủ gặp sự cố (HTTP ${status}). Vui lòng thử lại.`;
  if (error.apiCode === 'INVALID_RESPONSE') return 'Dữ liệu trả về từ máy chủ không đúng định dạng.';
  if (error.apiCode === 'REQUEST_TIMEOUT' || ['ECONNABORTED', 'ETIMEDOUT'].includes(error.code)) return 'Máy chủ phản hồi quá chậm. Vui lòng thử lại.';
  if (isConnectionError(error)) return 'Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối và thử lại.';
  return Object.values(error.validationErrors ?? error.response?.data?.errors ?? {}).flat()[0]
    ?? (status ? `Không thể thực hiện yêu cầu (HTTP ${status}).` : 'Không thể tải dữ liệu. Vui lòng thử lại.');
}

export function isConnectionError(error) {
  return !error.response && Boolean(error.request || ['ERR_NETWORK', 'ECONNABORTED', 'ETIMEDOUT'].includes(error.code) || ['NETWORK_ERROR', 'REQUEST_TIMEOUT'].includes(error.apiCode));
}

export function scrollToProducts(behavior = 'smooth') {
  document.getElementById('product-results')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : behavior, block: 'start',
  });
}

export function focusProductSearch() {
  scrollToProducts();
  document.getElementById('customer-product-search')?.focus({ preventScroll: true });
}

export function catalogReturnUrl(location) {
  const candidate = location.state?.catalogUrl ?? new URLSearchParams(location.search).get('from');
  return typeof candidate === 'string' && /^\/products(?:\?|$)/.test(candidate) ? candidate : '/products';
}

export function detailDestination(product, catalogUrl = '/products') {
  const params = new URLSearchParams();
  if (catalogUrl !== '/products') params.set('from', catalogUrl);
  return `/products/${encodeURIComponent(product.slug)}${params.size ? `?${params}` : ''}`;
}

const specificationLabels = {
  frame: 'Chất liệu khung', gears: 'Số cấp tốc độ', brakes: 'Phanh', brake: 'Phanh',
  wheel_size: 'Kích thước bánh', wheels: 'Bánh xe', weight: 'Trọng lượng', color: 'Màu sắc', fork: 'Phuộc',
};
export function specificationEntries(specifications) {
  if (!specifications || typeof specifications !== 'object') return [];
  return Object.entries(specifications).filter(([, value]) => value != null && typeof value !== 'object' && String(value).trim() !== '')
    .map(([name, value]) => ({ name: specificationLabels[name.toLowerCase()] ?? name, value: String(value) }));
}
