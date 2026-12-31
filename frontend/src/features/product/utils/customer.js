const localImages = new Set(Object.keys(import.meta.glob('/public/images/**/*.{webp,png,jpg,jpeg}', {
  query: '?url&no-inline', import: 'default',
}))
  .map((file) => file.replace('/public', '')));

export function staticImage(folder, slug) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '')) return null;
  return ['webp', 'png', 'jpg', 'jpeg'].map((extension) => `/images/${folder}/${slug}.${extension}`)
    .find((file) => localImages.has(file)) ?? null;
}

export function safeImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  if (value.startsWith('/storage/')) {
    const backend = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:8000';
    return `${backend.replace(/\/$/, '')}${value}`;
  }
  return value;
}

export function productMedia(product) {
  const seen = new Set();
  return [...(product?.images ?? [])]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order || a.id - b.id)
    .flatMap((image) => {
      const src = safeImageUrl(image.image_url);
      if (!src || seen.has(src)) return [];
      seen.add(src);
      return [{ id: `image-${image.id}`, src, alt: image.alt_text || product.name }];
    });
}

export function productImageSources(product) {
  return [...new Set([...productMedia(product).map((image) => image.src), staticImage('products', product?.slug)].filter(Boolean))];
}

export const heroImages = [
  ['hero-mountain', 'Chinh phục', 'mọi cung đường.'],
  ['hero-road', 'Bứt phá', 'mọi giới hạn.'],
  ['hero-city', 'Tự do', 'khám phá.'],
].flatMap(([slug, title, accent]) => {
  const src = staticImage('banners/customer', slug);
  return src ? [{ id: slug, sources: [src], title, accent }] : [];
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
  if (status === 404) return 'Xe đạp này không còn được bán hoặc đường dẫn không tồn tại.';
  if (status === 401) return 'Vui lòng đăng nhập để tiếp tục.';
  if (status === 403) return 'Tài khoản của bạn chưa được phép thực hiện thao tác này.';
  if (status === 501) return 'Chức năng này đang được hoàn thiện.';
  if (status >= 500) return 'Chưa thể tải dữ liệu. Vui lòng thử lại sau.';
  return Object.values(error.validationErrors ?? {}).flat()[0] ?? (error.response ? 'Không thể thực hiện thao tác. Vui lòng thử lại.' : 'Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối và thử lại.');
}

export function scrollToProducts(behavior = 'smooth') {
  document.getElementById('product-results')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : behavior, block: 'start',
  });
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
