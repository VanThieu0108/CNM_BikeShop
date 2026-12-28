import { formatDate } from '../../../../utils/date.js';
import { categoryNumber } from '../../utils/category.js';
import { CategoryImage } from './CategoryImage.jsx';
import { CategoryEmpty, CategoryIcon, CategoryStatus, CategorySwitch } from './CategoryUI.jsx';

export function CategoryDetail({ category, busy, loading, error, onEdit, onDelete, onToggle, onCreate }) {
  if (loading) return <div className="cat-detail-skeleton" role="status" aria-label="Đang tải chi tiết"><div className="cat-skeleton cat-skeleton-hero" /><div className="cat-skeleton" /><div className="cat-skeleton" /><div className="cat-skeleton cat-skeleton-hero" /></div>;
  if (error) return <CategoryEmpty icon="cloud-arrow-down" title="Chưa có thông tin chi tiết" description="Tải lại danh sách để tiếp tục quản lý danh mục." />;
  if (!category) return <CategoryEmpty icon="bicycle" title="Chưa chọn danh mục" description="Chọn một danh mục trong danh sách để xem thông tin chi tiết.">
    <button type="button" className="cat-button cat-button-primary" onClick={onCreate}><CategoryIcon name="plus" />Thêm danh mục</button>
  </CategoryEmpty>;

  return <div className="cat-detail-content cat-panel-transition" key={category.id}>
    <div className="cat-detail-scroll">
    <CategoryImage slug={category.slug} name={category.name} large />
    <div className="cat-detail-title"><h3>{category.name}</h3><CategoryStatus active={category.is_active} /></div>
    <dl className="cat-detail-grid">
      <div className="cat-detail-full"><dt><CategoryIcon name="link" />Đường dẫn</dt><dd className="cat-slug-value">{category.slug}</dd></div>
      <div className="cat-detail-full"><dt><CategoryIcon name="folder-tree" />Danh mục cha</dt><dd>{category.parent?.name ?? 'Danh mục gốc'}</dd></div>
      <div><dt><CategoryIcon name="box-open" />Sản phẩm trực thuộc</dt><dd className="cat-numeric-value">{categoryNumber(category.products_count)}</dd></div>
      <div><dt><CategoryIcon name="layer-group" />Danh mục con</dt><dd className="cat-numeric-value">{categoryNumber(category.children_count)}</dd></div>
      <div><dt><CategoryIcon name="calendar-days" />Ngày tạo</dt><dd>{formatDate(category.created_at)}</dd></div>
      <div><dt><CategoryIcon name="clock-rotate-left" />Cập nhật gần nhất</dt><dd>{formatDate(category.updated_at)}</dd></div>
    </dl>
    <div className="cat-description"><h4>Mô tả danh mục</h4><p>{category.description || 'Chưa có mô tả cho danh mục này.'}</p></div>
    <div className="cat-status-control"><div><label htmlFor="detail-category-status">Trạng thái hoạt động</label><p>{category.is_active ? 'Danh mục đang hiển thị tại cửa hàng.' : 'Danh mục đang được ẩn tại cửa hàng.'}</p></div>
      <CategorySwitch id="detail-category-status" checked={category.is_active} onChange={onToggle} disabled={busy} label={`Trạng thái hoạt động của ${category.name}`} />
    </div>
    </div>
    <div className="cat-detail-actions">
      <button type="button" className="cat-button cat-button-edit" onClick={onEdit} disabled={busy}><CategoryIcon name="pen-to-square" />Chỉnh sửa</button>
      <button type="button" className="cat-button cat-button-danger" onClick={onDelete} disabled={busy}><CategoryIcon name="trash-can" />Xóa</button>
    </div>
  </div>;
}
