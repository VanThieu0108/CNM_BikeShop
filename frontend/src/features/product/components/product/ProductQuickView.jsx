import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminProduct } from '../../api.js';
import { adminError } from '../../utils/admin.js';
import { formatVnd } from '../../../../utils/currency.js';
import { formatDate } from '../../../../utils/date.js';
import { AdminImage, Drawer, ErrorState, Icon, Skeleton, StatusBadge } from '../shared/AdminUI.jsx';

export function ProductQuickView({ id, onClose, editState }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError(''); setProduct(null);
    getAdminProduct(id, controller.signal).then(({ data }) => { if (!controller.signal.aborted) setProduct(data.data); })
      .catch((e) => { if (!controller.signal.aborted) setError(adminError(e)); });
    return () => controller.abort();
  }, [id, revision]);
  const primary = product?.images.find((image) => image.is_primary) ?? product?.images[0];
  return <Drawer title="Chi tiết sản phẩm" onClose={onClose}>{error ? <ErrorState message={error} retry={() => setRevision((n) => n + 1)} /> : !product ? <Skeleton count={1} /> : <div>
    <AdminImage src={primary?.image_url} slug={product.slug} name={product.name} large />
    <h3 className="pm-section-title" style={{ marginTop: 24 }}>{product.name}</h3><StatusBadge status={product.status} />
    <dl className="pm-detail"><div><dt>SKU</dt><dd>{product.sku}</dd></div><div><dt>Giá bán</dt><dd className="pm-price">{formatVnd(product.price_vnd)}</dd></div><div><dt>Danh mục</dt><dd>{product.category?.name ?? '—'}</dd></div><div><dt>Thương hiệu</dt><dd>{product.brand?.name ?? '—'}</dd></div><div><dt>Tồn kho</dt><dd className={product.stock_quantity === 0 ? 'pm-stock-unavailable' : 'pm-stock-available'}>{product.stock_quantity === 0 ? 'Hết hàng' : product.stock_quantity}</dd></div><div><dt>Cập nhật</dt><dd>{formatDate(product.updated_at)}</dd></div></dl>
    {product.description && <p className="pm-detail-description">{product.description}</p>}
    {Object.keys(product.specifications ?? {}).length > 0 && <dl className="pm-detail">{Object.entries(product.specifications).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl>}
    {product.images.length > 1 && <div className="pm-gallery">{product.images.map((image) => <AdminImage key={image.id} src={image.image_url} name={image.alt_text || product.name} />)}</div>}
    <Link className="cat-button cat-button-primary" style={{ marginTop: 24 }} to={`/admin/products/${id}/edit`} state={editState}><Icon name="pen-to-square" />Chỉnh sửa</Link>
  </div>}</Drawer>;
}
