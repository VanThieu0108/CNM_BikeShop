import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCategoryManager } from '../hooks.js';
import { CategoryList } from '../components/category/CategoryList.jsx';
import { CategoryDetail } from '../components/category/CategoryDetail.jsx';
import { CategoryForm } from '../components/category/CategoryForm.jsx';
import { CategoryIcon, CategoryModal, CategoryToast } from '../components/category/CategoryUI.jsx';
import '../category.css';
import { UnsavedGuard } from '../components/shared/AdminUI.jsx';

export function AdminCategoryPage() {
  const manager = useCategoryManager();
  const detailPanel = useRef(null);
  function showDetail() {
    if (window.matchMedia('(max-width: 1024px)').matches) {
      requestAnimationFrame(() => detailPanel.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }));
    }
  }
  function create() { manager.create(); showDetail(); }
  function select(category) { manager.select(category); showDetail(); }

  return <div className="category-page">
    <UnsavedGuard dirty={manager.dirty} busy={manager.busy} />
    <div className="cat-page-header">
      <div><nav className="cat-breadcrumb" aria-label="Đường dẫn điều hướng"><Link to="/admin/products">Quản trị</Link><CategoryIcon name="chevron-right" /><span aria-current="page">Danh mục</span></nav>
        <h1>Danh mục</h1>
      </div>
      <button type="button" className="cat-button cat-button-primary" onClick={create} disabled={manager.busy}><CategoryIcon name="plus" />Thêm danh mục</button>
    </div>
    <div className="cat-split-view">
      <CategoryList manager={manager} onSelect={select} onCreate={create} />
      <section className="cat-panel cat-detail-panel" ref={detailPanel} aria-labelledby="category-detail-title">
        <div className="cat-panel-heading cat-detail-heading"><h2 id="category-detail-title">{manager.mode === 'create' ? 'Thêm danh mục' : manager.mode === 'edit' ? 'Chỉnh sửa danh mục' : 'Chi tiết danh mục'}</h2><CategoryIcon name={manager.mode === 'view' ? 'sliders' : 'pen-to-square'} /></div>
        <div className="cat-detail-body">
          {manager.mode === 'view' ? <CategoryDetail category={manager.selected} loading={manager.loading} error={manager.error} busy={manager.busy}
            onEdit={manager.edit} onDelete={manager.requestDelete} onToggle={manager.toggleStatus} onCreate={create} />
            : <CategoryForm key={manager.formKey} category={manager.selected} mode={manager.mode} options={manager.options}
              optionsLoading={manager.optionsLoading} optionsError={manager.optionsError} busy={manager.busy}
              onSave={manager.save} onCancel={manager.cancelForm} onDirty={manager.setDirty} onRetry={manager.retry} />}
        </div>
      </section>
    </div>
    {manager.deleteTarget && <CategoryModal title="Xóa danh mục?" danger confirmLabel="Xác nhận xóa" busy={manager.busy} error={manager.deleteError} onCancel={manager.cancelDelete} onConfirm={manager.confirmDelete}>
      <p>Bạn sắp xóa danh mục <strong>{manager.deleteTarget.name}</strong>. Thao tác này không thể hoàn tác.</p><p>Chỉ có thể xóa danh mục không chứa sản phẩm và danh mục con.</p>
    </CategoryModal>}
    {manager.pending && <CategoryModal title="Bỏ thay đổi chưa lưu?" confirmLabel="Bỏ thay đổi" onCancel={manager.cancelDiscard} onConfirm={manager.confirmDiscard}>
      <p>Thông tin bạn vừa chỉnh sửa chưa được lưu. Tiếp tục sẽ bỏ các thay đổi này.</p>
    </CategoryModal>}
    <CategoryToast toast={manager.toast} onClose={manager.dismissToast} />
  </div>;
}
