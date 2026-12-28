import { useRef } from 'react';
import { categoryNumber } from '../../utils/category.js';
import { CategoryFilters } from './CategoryFilters.jsx';
import { CategoryImage } from './CategoryImage.jsx';
import { CategoryPagination } from './CategoryPagination.jsx';
import { CategoryEmpty, CategoryIcon, CategoryStatus } from './CategoryUI.jsx';

export function CategoryList({ manager, onSelect, onCreate }) {
  const { result, query, selected, loading, error, busy, search } = manager;
  const list = useRef(null);
  const statistics = result?.meta.statistics;
  const filtered = Boolean(search || query.status !== 'all' || query.type !== 'all' || query.parent_id || query.sort !== 'newest');
  function navigate(event) {
    const buttons = [...list.current.querySelectorAll('button.cat-list-item:not(:disabled)')];
    const index = buttons.indexOf(document.activeElement);
    const target = { ArrowDown: Math.min(buttons.length - 1, index + 1), ArrowUp: Math.max(0, index - 1), Home: 0, End: buttons.length - 1 }[event.key];
    if (target !== undefined) { event.preventDefault(); buttons[target]?.focus(); }
  }
  return <section className="cat-panel cat-list-panel" aria-labelledby="category-list-title" aria-busy={loading}>
    <div className="cat-list-tools">
      <div className="cat-panel-heading"><h2 id="category-list-title"><CategoryIcon name="layer-group" />Danh sách danh mục</h2><span className="cat-total">{statistics ? categoryNumber(statistics.total) : '—'}</span></div>
      <CategoryFilters manager={manager} />
      <div className="cat-tabs" role="group" aria-label="Lọc trạng thái danh mục">
        {[['all', 'Tất cả', 'total'], ['active', 'Hoạt động', 'active'], ['inactive', 'Ngừng hoạt động', 'inactive']].map(([value, label, key]) =>
          <button type="button" key={value} className={query.status === value ? 'is-current' : ''} aria-pressed={query.status === value} disabled={busy}
            onClick={() => manager.changeQuery({ status: value })}>{label}<span>{statistics ? categoryNumber(statistics[key]) : '—'}</span></button>)}
      </div>
    </div>
    <div className="cat-list-caption"><span>Danh mục</span><span>Sản phẩm & trạng thái</span></div>
    <div className="cat-list-body" ref={list} onKeyDown={navigate}>
      {loading ? <div className="cat-skeleton-list" role="status" aria-label="Đang tải danh mục">{Array.from({ length: 5 }, (_, index) => <div className="cat-skeleton-row" key={index}><span className="cat-skeleton cat-skeleton-thumb" /><span className="cat-skeleton-text"><span className="cat-skeleton" /><span className="cat-skeleton" /></span></div>)}</div>
        : error ? <CategoryEmpty icon="cloud-arrow-down" title="Chưa tải được danh mục" description={error}><button type="button" className="cat-button cat-button-secondary" onClick={manager.retry}><CategoryIcon name="arrow-rotate-right" />Thử lại</button></CategoryEmpty>
          : !result?.data.length ? <CategoryEmpty icon={filtered ? 'magnifying-glass' : 'layer-group'} title={filtered ? 'Không tìm thấy danh mục' : 'Bắt đầu với danh mục đầu tiên'} description={filtered ? 'Thử từ khóa khác hoặc đặt lại bộ lọc để xem thêm danh mục.' : 'Sắp xếp các dòng xe thành danh mục để quản lý cửa hàng dễ dàng hơn.'}>
            <button type="button" className={`cat-button ${filtered ? 'cat-button-secondary' : 'cat-button-primary'}`} onClick={filtered ? manager.reset : onCreate}><CategoryIcon name={filtered ? 'arrow-rotate-left' : 'plus'} />{filtered ? 'Đặt lại bộ lọc' : 'Thêm danh mục đầu tiên'}</button>
          </CategoryEmpty>
            : <ul aria-label="Danh sách danh mục">{result.data.map((category) => <li key={category.id}>
              <button type="button" className={`cat-list-item ${selected?.id === category.id && manager.mode !== 'create' ? 'is-selected' : ''}`}
                aria-pressed={selected?.id === category.id && manager.mode !== 'create'} disabled={busy} onClick={() => onSelect(category)}>
                <CategoryImage slug={category.slug} name={category.name} />
                <span className="cat-item-info"><strong>{category.name}</strong><span className="cat-item-slug">{category.slug}</span>
                  {category.parent && <span className="cat-item-parent"><CategoryIcon name="folder-tree" />{category.parent.name}</span>}
                </span>
                <span className="cat-item-end"><span className="cat-item-count" title="Sản phẩm trực thuộc"><CategoryIcon name="box-open" />{categoryNumber(category.products_count)}</span><CategoryStatus active={category.is_active} /></span>
                <CategoryIcon name="chevron-right" className="cat-item-arrow" />
              </button>
            </li>)}</ul>}
    </div>
    <CategoryPagination meta={result?.meta} disabled={loading || busy} onChange={manager.changeQuery} />
  </section>;
}
