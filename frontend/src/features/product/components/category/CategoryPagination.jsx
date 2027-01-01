import { categoryNumber } from '../../utils/category.js';
import { CategoryIcon } from './CategoryUI.jsx';

export function CategoryPagination({ meta, disabled, onChange, label = 'danh mục' }) {
  if (!meta) return null;
  const { current_page: current, last_page: last, per_page: size, total } = meta;
  const pages = [...new Set([1, current - 1, current, current + 1, last])].filter((page) => page >= 1 && page <= last).sort((a, b) => a - b);
  return <footer className="cat-pagination">
    <div className="cat-page-summary"><span><strong>{total ? categoryNumber((current - 1) * size + 1) : 0}–{categoryNumber(Math.min(current * size, total))}</strong> / {categoryNumber(total)} {label}</span>
      <label><span className="sr-only">Số danh mục mỗi trang</span><select aria-label="Số danh mục mỗi trang" value={size} disabled={disabled} onChange={(event) => onChange({ per_page: Number(event.target.value) })}>
        {[10, 20, 50].map((value) => <option key={value} value={value}>{value} / trang</option>)}
      </select></label>
    </div>
    <nav className="cat-pages" aria-label="Phân trang danh mục">
      <button type="button" className="cat-page-button" title="Trang trước" aria-label="Trang trước" disabled={disabled || current <= 1} onClick={() => onChange({ page: current - 1 })}><CategoryIcon name="chevron-left" /></button>
      {pages.map((page, index) => <span className="cat-page-group" key={page}>
        {index > 0 && page - pages[index - 1] > 1 && <span className="cat-page-dots" aria-hidden="true">…</span>}
        <button type="button" className={`cat-page-button ${page === current ? 'is-current' : ''}`} aria-label={`Trang ${page}`} aria-current={page === current ? 'page' : undefined} disabled={disabled} onClick={() => onChange({ page })}>{page}</button>
      </span>)}
      <button type="button" className="cat-page-button" title="Trang sau" aria-label="Trang sau" disabled={disabled || current >= last} onClick={() => onChange({ page: current + 1 })}><CategoryIcon name="chevron-right" /></button>
    </nav>
  </footer>;
}
