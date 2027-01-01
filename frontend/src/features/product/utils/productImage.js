const localImages = new Set(Object.keys(import.meta.glob('/public/images/**/*.{webp,png,jpg,jpeg}', {
  query: '?url&no-inline', import: 'default',
})).map((file) => file.replace('/public', '')));

const extensions = ['webp', 'png', 'jpg', 'jpeg'];
const validSlug = (slug) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '');
const unique = (sources) => [...new Set(sources.filter(Boolean))];

// Kích thước phần xe trong PNG; lớp canvas bù khoảng trong suốt, không cắt ảnh.
const cutoutBounds = {
  '/images/products/cutouts/black-line-26-inch-den-vang.png': { width: 1536, height: 1024, left: 21, top: 14, subjectWidth: 1479, subjectHeight: 977 },
  '/images/products/cutouts/califa-c240-24-inch.png': { width: 1539, height: 1022, left: 32, top: 64, subjectWidth: 1470, subjectHeight: 908 },
  '/images/products/cutouts/calli-7100.png': { width: 1568, height: 1003, left: 36, top: 100, subjectWidth: 1482, subjectHeight: 864 },
  '/images/products/cutouts/catani-m360-26-inch.png': { width: 1536, height: 1024, left: 47, top: 54, subjectWidth: 1455, subjectHeight: 913 },
  '/images/products/cutouts/dtbike-dt2000.png': { width: 1536, height: 1024, left: 6, top: 10, subjectWidth: 1520, subjectHeight: 979 },
  '/images/products/cutouts/fascino-558.png': { width: 1535, height: 1025, left: 22, top: 47, subjectWidth: 1481, subjectHeight: 955 },
  '/images/products/cutouts/fascino-fs324.png': { width: 1536, height: 1024, left: 8, top: 26, subjectWidth: 1525, subjectHeight: 974 },
  '/images/products/cutouts/fornix-mtb-24-inch.png': { width: 1536, height: 1024, left: 30, top: 66, subjectWidth: 1470, subjectHeight: 892 },
  '/images/products/cutouts/twitter-leopard-pro-27-5-inch.png': { width: 1499, height: 1049, left: 27, top: 95, subjectWidth: 1446, subjectHeight: 854 },
  '/images/products/cutouts/galaxy-th19-24-inch.png': { width: 1538, height: 1022, left: 164, top: 54, subjectWidth: 1184, subjectHeight: 933 },
};
const categoryIllustrations = { 'mountain-bike': 'calli-7100', 'xe-dap-dia-hinh': 'calli-7100' };

const productFiles = [...localImages].filter((src) => /^\/images\/products\/[^/]+\.(webp|png|jpe?g)$/.test(src)).sort();
const cutoutFiles = [...localImages].filter((src) => /^\/images\/products\/cutouts\/[^/]+\.(webp|png)$/.test(src)).sort();

function filesFor(folder, slug) {
  if (!validSlug(slug)) return [];
  return extensions.map((ext) => `/images/${folder}/${slug}.${ext}`).filter((src) => localImages.has(src));
}

function staticSources(folder, slug) {
  return unique([...(folder === 'products' ? filesFor('products/cutouts', slug) : []), ...filesFor(folder, slug)]);
}

export function staticImage(folder, slug) {
  return staticSources(folder, slug)[0] ?? null;
}

export function safeImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const src = value.trim();
  if (/^https?:\/\//i.test(src)) return src;
  if (!src.startsWith('/') || src.startsWith('//')) return null;
  if (src.startsWith('/storage/')) {
    const backend = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:8000';
    return `${backend.replace(/\/$/, '')}${src}`;
  }
  return src;
}

function rotate(sources, seed) {
  if (!sources.length) return [];
  const numeric = Number(seed);
  const offset = Number.isSafeInteger(numeric) ? Math.abs(numeric) % sources.length
    : [...String(seed ?? '')].reduce((value, character) => (value * 31 + character.charCodeAt(0)) % sources.length, 0);
  return [...sources.slice(offset), ...sources.slice(0, offset)];
}

export function sharedBikeSources(seed) {
  // Chỉ lấy ảnh xe; không đưa brands/, logos/ hoặc icon vào nguồn minh họa.
  return unique([...rotate(cutoutFiles, seed), ...rotate(productFiles, seed)]);
}

function categorySources(category) {
  const slug = category?.slug;
  const illustration = categoryIllustrations[slug];
  return unique([...filesFor('products/cutouts', illustration), ...filesFor('categories', slug)]);
}

export function categoryImageSources(category) {
  return unique([...categorySources(category), ...sharedBikeSources(category?.id ?? category?.slug)]);
}

export function productMedia(product) {
  const seen = new Set();
  return [...(Array.isArray(product?.images) ? product.images : [])]
    .filter((image) => image && typeof image === 'object')
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0) || (a.id ?? 0) - (b.id ?? 0))
    .flatMap((image, index) => {
      const src = safeImageUrl(image.image_url);
      if (!src || seen.has(src)) return [];
      seen.add(src);
      return [{ id: `image-${image.id ?? index}`, src, alt: image.alt_text || product.name }];
    });
}

export function productFallbackSources(product) {
  return unique([
    ...staticSources('products', product?.slug),
    ...categorySources(product?.category),
    ...sharedBikeSources(product?.id ?? product?.slug ?? product?.category_id),
  ]);
}

export function productImageSources(product) {
  return unique([...productMedia(product).map((image) => image.src), ...productFallbackSources(product)]);
}

export function heroImageSources(bannerSlug, productSlug) {
  return unique([
    ...filesFor('products/cutouts', productSlug),
    ...filesFor('banners/customer', bannerSlug),
    ...staticSources('products', productSlug),
    ...sharedBikeSources(productSlug),
  ]);
}

export function imagePresentation(src) {
  const bounds = cutoutBounds[src];
  return {
    kind: cutoutFiles.includes(src) ? 'cutout' : productFiles.includes(src) ? 'product' : 'photo',
    aspectRatio: bounds ? bounds.subjectWidth / bounds.subjectHeight : 1.6,
    canvasStyle: bounds ? {
      '--image-canvas-width': `${bounds.width / bounds.subjectWidth * 100}%`,
      '--image-canvas-height': `${bounds.height / bounds.subjectHeight * 100}%`,
      '--image-canvas-x': `${((bounds.width - bounds.subjectWidth) / 2 - bounds.left) / bounds.width * 100}%`,
      '--image-canvas-y': `${((bounds.height - bounds.subjectHeight) / 2 - bounds.top) / bounds.height * 100}%`,
    } : undefined,
  };
}
