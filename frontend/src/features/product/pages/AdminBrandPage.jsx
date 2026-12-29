import { useState, useRef } from 'react';
import { deleteBrand, getAdminBrands, updateBrandStatus } from '../api.js';
import { useAdminList, useNotice } from '../adminHooks.js';
import { adminError, brandQuery } from '../utils/admin.js';
import { BrandDrawer } from '../components/brand/BrandDrawer.jsx';
import { CategoryStatus } from '../components/category/CategoryUI.jsx';
import { AdminImage, Button, ConfirmModal, EmptyState, ErrorState, Icon, IconButton, PageHeader, Pagination, Search, Skeleton, StatusTabs, Toast } from '../components/shared/AdminUI.jsx';

export function AdminBrandPage() {
  const list = useAdminList(getAdminBrands, brandQuery);
  const notice = useNotice();
  const [view, setView] = useState('grid');
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const lock = useRef(false);
  function requestDelete(brand) { setDeleting(brand); setDeleteError(''); }
  async function mutate(brand, remove = false) {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try {
      const { data } = remove ? await deleteBrand(brand.id) : await updateBrandStatus(brand.id, !brand.is_active);
      list.retry(); notice.notify(data.message);
      if (remove) { setDeleting(null); if (target?.id === brand.id) setTarget(null); }
    } catch (e) { if (remove) setDeleteError(adminError(e)); notice.notify(adminError(e), 'error'); }
    finally { lock.current = false; setBusy(false); }
  }
  const open = (brand, mode = 'view') => setTarget({ id: brand.id, mode });
  return <div className="pm-page">
    <PageHeader title="Thương hiệu"><Button icon="plus" onClick={() => setTarget({ mode: 'create' })}>Thêm thương hiệu</Button></PageHeader>
    <section className="pm-panel" aria-label="Danh sách thương hiệu" aria-busy={list.loading}>
      <div className="pm-toolbar"><Search value={list.search} onChange={list.changeSearch} /><select className="pm-select" aria-label="Sắp xếp thương hiệu" value={list.query.sort} onChange={(e) => list.change({ sort: e.target.value })}><option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option><option value="name_asc">Tên A–Z</option><option value="name_desc">Tên Z–A</option></select><IconButton label="Đặt lại bộ lọc" icon="arrow-rotate-left" onClick={list.reset} /></div>
      <div className="pm-tabs-row"><StatusTabs value={list.query.status} statistics={list.result?.meta.statistics} onChange={(status) => list.change({ status })} /><div className="pm-view-toggle"><IconButton label="Dạng lưới" icon="table-cells-large" aria-pressed={view === 'grid'} className={view === 'grid' ? 'is-current' : ''} onClick={() => setView('grid')} /><IconButton label="Dạng danh sách" icon="list" aria-pressed={view === 'list'} className={view === 'list' ? 'is-current' : ''} onClick={() => setView('list')} /></div></div>
      {list.loading ? <Skeleton count={8} /> : list.error ? <ErrorState message={list.error} retry={list.retry} /> : !list.result?.data.length ? <EmptyState icon="tags" title={list.query.search || list.query.status !== 'all' ? 'Không tìm thấy thương hiệu' : 'Chưa có thương hiệu'}><Button variant="secondary" onClick={list.reset}>Đặt lại bộ lọc</Button></EmptyState>
        : view === 'grid' ? <div className="pm-brand-grid">{list.result.data.map((brand) => <article key={brand.id} className="pm-brand-card">
          <button type="button" className="pm-brand-open" onClick={() => open(brand)}><AdminImage slug={brand.slug} kind="brands" name={brand.name} /><h2>{brand.name}</h2><p>{brand.products_count} sản phẩm</p><CategoryStatus active={brand.is_active} /></button>
          <details className="pm-brand-menu" onKeyDown={(e) => { if (e.key === 'Escape') { e.currentTarget.open = false; e.currentTarget.querySelector('summary').focus(); } }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}><summary className="cat-icon-button" title={`Thao tác với ${brand.name}`} aria-label={`Thao tác với ${brand.name}`}><Icon name="ellipsis-vertical" /></summary><div className="pm-menu" onClick={(e) => { e.currentTarget.closest('details').open = false; }}><button onClick={() => open(brand, 'edit')}><Icon name="pen-to-square" />Chỉnh sửa</button><button disabled={busy} onClick={() => mutate(brand)}><Icon name="power-off" />{brand.is_active ? 'Ngừng hoạt động' : 'Kích hoạt'}</button><button onClick={() => requestDelete(brand)}><Icon name="trash-can" />Xóa</button></div></details>
        </article>)}</div> : <div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>Thương hiệu</th><th>Slug</th><th className="pm-center">Sản phẩm</th><th>Trạng thái</th><th className="pm-center">Thao tác</th></tr></thead><tbody>{list.result.data.map((brand) => <tr key={brand.id}><td><div className="pm-table-product"><AdminImage slug={brand.slug} kind="brands" name={brand.name} /><button onClick={() => open(brand)}>{brand.name}</button></div></td><td>{brand.slug}</td><td className="pm-center">{brand.products_count}</td><td><CategoryStatus active={brand.is_active} /></td><td className="pm-center"><IconButton icon="eye" label={`Xem ${brand.name}`} onClick={() => open(brand)} /><IconButton icon="pen-to-square" label={`Sửa ${brand.name}`} onClick={() => open(brand, 'edit')} /><IconButton icon="trash-can" label={`Xóa ${brand.name}`} onClick={() => requestDelete(brand)} /></td></tr>)}</tbody></table></div>}
      {!list.error && <Pagination label="thương hiệu" meta={list.result?.meta} disabled={list.loading || busy} onChange={list.change} />}
    </section>
    {target && <BrandDrawer key={`${target.id ?? 'new'}-${target.mode}`} target={target} onClose={() => setTarget(null)} onSaved={list.retry} onDelete={requestDelete} notify={notice.notify} />}
    {deleting && <ConfirmModal title="Xóa thương hiệu?" danger confirmLabel="Xác nhận xóa" busy={busy} error={deleteError} onCancel={() => setDeleting(null)} onConfirm={() => mutate(deleting, true)}><p>Xóa <strong>{deleting.name}</strong>? Chỉ có thể xóa thương hiệu không có sản phẩm.</p></ConfirmModal>}
    <Toast toast={notice.toast} onClose={notice.dismissToast} />
  </div>;
}
