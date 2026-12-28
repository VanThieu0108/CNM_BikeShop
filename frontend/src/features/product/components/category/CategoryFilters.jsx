import { useEffect, useRef, useState } from 'react';
import { CategoryIcon } from './CategoryUI.jsx';

export function CategoryFilters({ manager }) {
  const { query, search, options, optionsLoading, optionsError, busy } = manager;
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  const filterCount = Number(query.type !== 'all') + Number(Boolean(query.parent_id)) + Number(query.sort !== 'newest');
  useEffect(() => {
    if (!open) return;
    function outside(event) { if (!container.current?.contains(event.target)) setOpen(false); }
    function escape(event) { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);

  return <div className="cat-toolbar">
    <div className="cat-search">
      <CategoryIcon name="magnifying-glass" />
      <input aria-label="Tìm kiếm tên hoặc slug" placeholder="Tìm kiếm tên hoặc slug..." value={search} maxLength={255}
        disabled={busy} onChange={(event) => manager.changeSearch(event.target.value)} />
      {search && <button type="button" className="cat-icon-button" title="Xóa từ khóa" aria-label="Xóa từ khóa" disabled={busy} onClick={() => manager.changeSearch('')}><CategoryIcon name="xmark" /></button>}
    </div>
    <div className="cat-filter-container" ref={container}>
      <button ref={trigger} type="button" className={`cat-button cat-button-secondary ${filterCount ? 'has-filter' : ''}`}
        aria-expanded={open} aria-controls="category-filters" disabled={busy} onClick={() => setOpen((value) => !value)}>
        <CategoryIcon name="filter" /><span>Bộ lọc</span>{filterCount > 0 && <span className="cat-filter-count">{filterCount}</span>}
      </button>
      {open && <div className="cat-filter-popover" id="category-filters">
        <div className="cat-filter-heading"><strong>Lọc danh mục</strong><button type="button" className="cat-icon-button" aria-label="Đóng bộ lọc" title="Đóng bộ lọc" onClick={() => { setOpen(false); trigger.current?.focus(); }}><CategoryIcon name="xmark" /></button></div>
        <label className="cat-field">Phân cấp
          <select aria-label="Phân cấp" value={query.type} onChange={(event) => manager.changeQuery({ type: event.target.value, parent_id: '' })}>
            <option value="all">Tất cả danh mục</option><option value="root">Danh mục gốc</option><option value="child">Danh mục con</option>
          </select>
        </label>
        <label className="cat-field">Danh mục cha
          <select aria-label="Danh mục cha" value={query.parent_id} disabled={optionsLoading || Boolean(optionsError) || query.type === 'root'} onChange={(event) => manager.changeQuery({ parent_id: event.target.value })}>
            <option value="">Tất cả danh mục cha</option>{options.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        {optionsError && <button className="cat-text-button" type="button" onClick={manager.retry}>Tải lại danh mục cha</button>}
        <label className="cat-field">Sắp xếp
          <select aria-label="Sắp xếp" value={query.sort} onChange={(event) => manager.changeQuery({ sort: event.target.value })}>
            <option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option><option value="name_asc">Tên A–Z</option><option value="name_desc">Tên Z–A</option>
          </select>
        </label>
      </div>}
    </div>
    <button type="button" className="cat-icon-button cat-reset" title="Đặt lại tìm kiếm và bộ lọc" aria-label="Đặt lại tìm kiếm và bộ lọc" disabled={busy} onClick={manager.reset}><CategoryIcon name="arrow-rotate-left" /></button>
  </div>;
}
