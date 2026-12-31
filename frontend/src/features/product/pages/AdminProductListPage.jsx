import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getAdminProducts, deleteProduct, updateProductFeatured, updateProductStatus } from '../api.js';
import { useAdminList, useNotice, useProductOptions } from '../adminHooks.js';
import { adminError, productQuery } from '../utils/admin.js';
import { formatVnd } from '../../../utils/currency.js';
import { ProductQuickView } from '../components/product/ProductQuickView.jsx';
import { AdminImage, Button, ConfirmModal, EmptyState, ErrorState, Field, Icon, IconButton, PageHeader, Pagination, Search, Skeleton, StatusTabs, Toast } from '../components/shared/AdminUI.jsx';

export function AdminProductListPage() {
  const list = useAdminList(getAdminProducts, productQuery);
  const options = useProductOptions();
  const notice = useNotice();
  const location = useLocation();
  const [advanced, setAdvanced] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const lock = useRef(false);
  const editState = { returnTo: location.pathname + location.search };
  useEffect(() => { if (location.state?.notice) notice.notify(location.state.notice); }, [location.key, location.state?.notice, notice.notify]);
  const invalidPrice = list.query.price_min !== '' && list.query.price_max !== '' && Number(list.query.price_min) > Number(list.query.price_max);
  async function mutate(product, action, value) {
    if (lock.current) return;
    lock.current = true; setBusyId(product.id);
    try {
      const { data } = action === 'delete' ? await deleteProduct(product.id) : action === 'status' ? await updateProductStatus(product.id, value) : await updateProductFeatured(product.id, !product.is_featured);
      notice.notify(data.message); list.retry();
      if (action === 'delete') setDeleting(null);
    } catch (e) { notice.notify(adminError(e), 'error'); if (action === 'delete') setDeleteError(adminError(e)); }
    finally { lock.current = false; setBusyId(null); }
  }
  return <div className="pm-page"><PageHeader title="Sản phẩm"><Link to="/admin/products/create" state={editState} className="cat-button cat-button-primary"><Icon name="plus" />Thêm sản phẩm</Link></PageHeader>
    <section className="pm-panel" aria-label="Danh sách sản phẩm" aria-busy={list.loading}>
      <div className="pm-toolbar"><Search value={list.search} onChange={list.changeSearch} placeholder="Tìm tên sản phẩm hoặc SKU…" />
        <select className="pm-select" aria-label="Lọc danh mục" value={list.query.category_id} disabled={options.loading || !!options.error} onChange={(e) => list.change({ category_id: e.target.value })}><option value="">Tất cả danh mục</option>{options.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        <select className="pm-select" aria-label="Lọc thương hiệu" value={list.query.brand_id} disabled={options.loading || !!options.error} onChange={(e) => list.change({ brand_id: e.target.value })}><option value="">Tất cả thương hiệu</option>{options.brands.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        <Button variant="secondary" icon="filter" aria-expanded={advanced} aria-controls="product-advanced-filters" onClick={() => setAdvanced((v) => !v)}>Bộ lọc</Button><IconButton icon="arrow-rotate-left" label="Đặt lại bộ lọc" onClick={list.reset} />
      </div>
      {options.error && <p className="cat-error-banner pm-panel-body" role="alert">{options.error} <Button variant="secondary" onClick={options.retry}>Tải lại bộ lọc</Button></p>}
      {advanced && <div className="pm-advanced" id="product-advanced-filters">
        <Field label="Giá từ (VND)" type="number" min="0" step="1" value={list.query.price_min} onChange={(e) => list.change({ price_min: e.target.value })} />
        <Field label="Giá đến (VND)" type="number" min="0" step="1" value={list.query.price_max} error={invalidPrice ? 'Giá tối đa phải từ giá tối thiểu trở lên.' : undefined} onChange={(e) => list.change({ price_max: e.target.value })} />
        <Field label="Tồn kho" value={list.query.stock} onChange={(e) => list.change({ stock: e.target.value })}><option value="all">Tất cả</option><option value="in_stock">Còn hàng</option><option value="out_of_stock">Hết hàng</option></Field>
        <Field label="Nổi bật" value={list.query.is_featured} onChange={(e) => list.change({ is_featured: e.target.value })}><option value="">Tất cả</option><option value="1">Nổi bật</option><option value="0">Không nổi bật</option></Field>
      </div>}
      <div className="pm-tabs-row"><StatusTabs product value={list.query.status} statistics={list.result?.meta.statistics} onChange={(status) => list.change({ status })} /><select className="pm-select" aria-label="Sắp xếp sản phẩm" value={list.query.sort} onChange={(e) => list.change({ sort: e.target.value })}><option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option><option value="name_asc">Tên A–Z</option><option value="name_desc">Tên Z–A</option><option value="price_asc">Giá tăng dần</option><option value="price_desc">Giá giảm dần</option></select></div>
      {list.loading ? <Skeleton count={4} /> : list.error ? <ErrorState message={list.error} retry={list.retry} /> : !list.result?.data.length ? <EmptyState icon="bicycle" title={Object.entries(list.query).some(([k, v]) => String(v) !== String(productQuery[k])) ? 'Không tìm thấy sản phẩm' : 'Chưa có sản phẩm'}><Button variant="secondary" onClick={list.reset}>Đặt lại bộ lọc</Button></EmptyState>
        : <div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>Sản phẩm</th><th>Danh mục</th><th>Thương hiệu</th><th className="pm-right">Giá bán</th><th className="pm-center">Tồn kho</th><th className="pm-center">Trạng thái</th><th className="pm-center">Nổi bật</th><th className="pm-center">Thao tác</th></tr></thead><tbody>{list.result.data.map((product) => {
          const primary = product.images.find((image) => image.is_primary) ?? product.images[0];
          return <tr key={product.id}><td><div className="pm-table-product"><AdminImage src={primary?.image_url} slug={product.slug} name={product.name} /><div><button onClick={() => setQuickView(product.id)}>{product.name}</button><small>{product.sku}</small></div></div></td><td>{product.category?.name ?? '—'}</td><td>{product.brand?.name ?? '—'}</td><td className="pm-right pm-price"><strong>{formatVnd(product.price_vnd)}</strong></td><td className={`pm-center ${product.stock_quantity === 0 ? 'pm-stock-unavailable' : 'pm-stock-available'}`}>{product.stock_quantity}{product.stock_quantity === 0 && <span className="pm-stock-empty">Hết hàng</span>}</td>
            <td className="pm-center"><select className={`pm-row-status pm-row-status-${product.status}`} aria-label={`Trạng thái ${product.name}`} value={product.status} disabled={busyId !== null} onChange={(e) => mutate(product, 'status', e.target.value)}><option value="active">Đang bán</option><option value="draft">Bản nháp</option><option value="inactive">Ngừng bán</option></select></td>
            <td className="pm-center"><IconButton icon="star" label={`${product.is_featured ? 'Bỏ nổi bật' : 'Đánh dấu nổi bật'} ${product.name}`} className={product.is_featured ? 'pm-featured' : ''} aria-pressed={product.is_featured} disabled={busyId !== null} onClick={() => mutate(product, 'featured')} /></td>
            <td className="pm-center"><div className="pm-row-actions"><IconButton icon="eye" label={`Xem ${product.name}`} onClick={() => setQuickView(product.id)} /><Link to={`/admin/products/${product.id}/edit`} state={editState} className="cat-icon-button" title={`Sửa ${product.name}`} aria-label={`Sửa ${product.name}`}><Icon name="pen-to-square" /></Link><IconButton icon="trash-can" label={`Xóa ${product.name}`} disabled={busyId !== null} onClick={() => { setDeleting(product); setDeleteError(''); }} /></div></td>
          </tr>;
        })}</tbody></table></div>}
      {!list.error && <Pagination label="sản phẩm" meta={list.result?.meta} disabled={list.loading || busyId !== null} onChange={list.change} />}
    </section>
    {quickView && <ProductQuickView id={quickView} onClose={() => setQuickView(null)} editState={editState} />}
    {deleting && <ConfirmModal title="Xóa sản phẩm?" danger confirmLabel="Xác nhận xóa" busy={busyId !== null} error={deleteError} onCancel={() => setDeleting(null)} onConfirm={() => mutate(deleting, 'delete')}><p>Xóa <strong>{deleting.name}</strong>? Sản phẩm có đơn hàng, giỏ hàng hoặc đánh giá sẽ được giữ lại.</p></ConfirmModal>}
    <Toast toast={notice.toast} onClose={notice.dismissToast} />
  </div>;
}
