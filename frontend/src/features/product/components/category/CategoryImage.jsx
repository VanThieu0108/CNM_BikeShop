import { useState } from 'react';
import { CategoryIcon } from './CategoryUI.jsx';

// Vite theo dõi các tệp thực tế để không gửi yêu cầu 404 khi thư mục chưa có ảnh.
const imageFiles = new Set(Object.keys(import.meta.glob('/public/images/categories/*.{webp,jpg,jpeg,png}', {
  query: '?url&no-inline', import: 'default',
})).map((file) => file.replace('/public', '')));

export function CategoryImage({ slug = '', name = '', large = false }) {
  // key khởi tạo lại chuỗi fallback khi slug đổi; mỗi định dạng chỉ thử đúng một lần.
  return <CategoryImageSource key={slug} slug={slug} name={name} large={large} />;
}

function CategoryImageSource({ slug, name, large }) {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const extensions = ['webp', 'jpg', 'jpeg', 'png'].filter((extension) => imageFiles.has(`/images/categories/${slug}.${extension}`));
  const hasSource = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && attempt < extensions.length;

  return <div className={`cat-image ${large ? 'cat-image-large' : ''}`}>
    <div className="cat-image-placeholder" role={!loaded ? 'img' : undefined} aria-label={!loaded ? `Ảnh đại diện ${name || 'danh mục'} chưa được bổ sung` : undefined} aria-hidden={loaded || undefined}>
      <CategoryIcon name="bicycle" />
      {large && <span>Ảnh đại diện danh mục</span>}
    </div>
    {hasSource && <img key={attempt} src={`/images/categories/${encodeURIComponent(slug)}.${extensions[attempt]}`}
      alt={name ? `Xe đạp thuộc danh mục ${name}` : 'Ảnh đại diện danh mục'} loading={large ? 'eager' : 'lazy'} decoding="async"
      className={loaded ? 'is-loaded' : ''} onLoad={() => setLoaded(true)}
      onError={() => { setLoaded(false); setAttempt((value) => value + 1); }} />}
  </div>;
}
