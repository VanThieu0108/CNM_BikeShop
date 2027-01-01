import { CustomerButton, CustomerIconButton, Icon } from './CustomerUI.jsx';

export function ProductToolbar({ catalog, filterCount, onOpenFilters, filtersAvailable = true }) {
  const searchId = 'customer-product-search';
  return <div className="pc-toolbar">
    <div className="pc-catalog-heading"><h2 id="customer-products-title">Xe đạp</h2><span className="pc-result-count" aria-live="polite">{catalog.loading ? 'Đang tải…' : catalog.result ? `${new Intl.NumberFormat('vi-VN').format(catalog.result.meta.total)} kết quả` : ''}</span></div>
    <div className="pc-toolbar-controls">
      <div className="pc-search" role="search"><Icon name="magnifying-glass" /><label htmlFor={searchId} className="sr-only">Tìm tên xe đạp hoặc SKU</label><input id={searchId} type="search" placeholder="Tìm tên xe đạp hoặc SKU" maxLength={255} value={catalog.search} onChange={(event) => catalog.changeSearch(event.target.value)} />{catalog.search && <CustomerIconButton icon="xmark" label="Xóa từ khóa" onClick={() => catalog.changeSearch('')} />}</div>
      <select className="pc-select" aria-label="Sắp xếp xe đạp" value={catalog.query.sort} onChange={(event) => catalog.change({ sort: event.target.value })}>
        <option value="recommended">Mặc định</option><option value="newest">Mới nhất</option><option value="price_asc">Giá thấp đến cao</option><option value="price_desc">Giá cao đến thấp</option><option value="name_asc">Tên A–Z</option><option value="name_desc">Tên Z–A</option>
      </select>
      {filtersAvailable && <CustomerButton className="pc-filter-toggle" variant="secondary" icon="sliders" onClick={onOpenFilters}>Bộ lọc{filterCount > 0 ? ` (${filterCount})` : ''}</CustomerButton>}
    </div>
  </div>;
}

export function FilterChips({ catalog, categories, brands }) {
  const { query } = catalog;
  const chips = [];
  const price = (value) => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value).toLocaleString('vi-VN') : value;
  if (query.search) chips.push({ key: 'search', label: `Tìm: ${query.search}`, remove: () => catalog.changeSearch('') });
  for (const [field, options, title] of [['category_ids', categories, 'Danh mục'], ['brand_ids', brands, 'Thương hiệu']]) {
    query[field].forEach((id) => chips.push({ key: `${field}-${id}`, label: options.find((item) => String(item.id) === id)?.name ?? `${title} #${id}`, remove: () => catalog.change({ [field]: query[field].filter((value) => value !== id) }) }));
  }
  if (query.price_min || query.price_max) chips.push({ key: 'price', label: `${query.price_min ? price(query.price_min) : '0'} – ${query.price_max ? price(query.price_max) : 'không giới hạn'} ₫`, remove: () => catalog.change({ price_min: '', price_max: '' }) });
  if (query.stock !== 'all') chips.push({ key: 'stock', label: query.stock === 'out_of_stock' ? 'Hết hàng' : 'Còn hàng', remove: () => catalog.change({ stock: 'all' }) });
  if (query.is_featured !== '') chips.push({ key: 'featured', label: query.is_featured === '1' ? 'Nổi bật' : 'Không nổi bật', remove: () => catalog.change({ is_featured: '' }) });
  if (!chips.length) return null;
  return <div className="pc-filter-chips" aria-label="Bộ lọc đang chọn">{chips.map((chip) => <button type="button" className="pc-filter-chip" key={chip.key} onClick={chip.remove} aria-label={`Bỏ bộ lọc ${chip.label}`}>{chip.label}<Icon name="xmark" /></button>)}<button type="button" className="pc-clear-filters" onClick={catalog.reset}>Xóa tất cả</button></div>;
}
