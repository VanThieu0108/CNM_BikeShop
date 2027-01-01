import { useEffect, useId, useState } from 'react';
import { CustomerButton, CustomerOverlay, Icon } from './CustomerUI.jsx';

function PriceInput({ label, value, onChange, invalid, describedBy }) {
  const [focused, setFocused] = useState(false);
  const formatted = /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value).toLocaleString('vi-VN') : value;
  return <label>{label}<input inputMode="numeric" autoComplete="off" maxLength={22} value={focused ? value : formatted} aria-invalid={!!invalid} aria-describedby={describedBy}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onChange={(event) => {
      const next = event.target.value.trim();
      onChange(/^\d{1,3}(?:\.\d{3})+$/.test(next) ? next.replace(/\./g, '') : next);
    }} /></label>;
}

function FilterGroup({ id, title, children }) {
  return <details id={id} className="pc-filter-group" open><summary>{title}<Icon name="chevron-down" /></summary>{children}</details>;
}

export function ProductFilter({ catalog, discovery, heading = true, idPrefix = 'customer' }) {
  const errorId = useId();
  const { query } = catalog;
  function toggle(field, id) {
    const value = String(id);
    catalog.change({ [field]: query[field].includes(value) ? query[field].filter((item) => item !== value) : [...query[field], value] });
  }
  function options(field, list, loading, error, retry) {
    if (loading) return <div className="pc-filter-options" role="status" aria-label="Đang tải bộ lọc"><span className="pc-skeleton" /><span className="pc-skeleton" /></div>;
    if (error) return <div className="pc-inline-error" role="alert">{error}<CustomerButton variant="text" onClick={retry}>Thử lại</CustomerButton></div>;
    if (!list.length) return <p className="pc-filter-empty">Chưa có lựa chọn.</p>;
    return <div className="pc-filter-options">{list.map((item) => <label className="pc-check" key={item.id}><input type="checkbox" checked={query[field].includes(String(item.id))} onChange={() => toggle(field, item.id)} /><span>{item.name}</span>{item.active_products_count != null && <small>{item.active_products_count}</small>}</label>)}</div>;
  }
  return <div className="pc-filter-panel">
    {heading && <div className="pc-filter-heading"><h3>Bộ lọc</h3><Icon name="sliders" /></div>}
    <FilterGroup id={`${idPrefix}-filter-category_ids`} title="Danh mục">{options('category_ids', discovery.categories, discovery.categoriesLoading, discovery.categoryError, discovery.retryCategories)}</FilterGroup>
    <FilterGroup id={`${idPrefix}-filter-brand_ids`} title="Thương hiệu">{options('brand_ids', discovery.brands, discovery.brandsLoading, discovery.brandError, discovery.retryBrands)}</FilterGroup>
    <FilterGroup title="Khoảng giá"><div className="pc-price-inputs"><PriceInput label="Từ (VND)" value={query.price_min} invalid={catalog.invalidPrice} describedBy={catalog.invalidPrice ? errorId : undefined} onChange={(price_min) => catalog.change({ price_min }, true)} /><PriceInput label="Đến (VND)" value={query.price_max} invalid={catalog.invalidPrice} describedBy={catalog.invalidPrice ? errorId : undefined} onChange={(price_max) => catalog.change({ price_max }, true)} /></div>{catalog.invalidPrice && <span id={errorId} className="pc-field-error" role="alert">{catalog.invalidPrice}</span>}</FilterGroup>
    <FilterGroup title="Tình trạng"><div className="pc-filter-options"><label className="pc-check"><input type="checkbox" checked={query.stock === 'in_stock'} onChange={(event) => catalog.change({ stock: event.target.checked ? 'in_stock' : 'all' })} /><span>Chỉ hiện xe còn hàng</span></label><label className="pc-check"><input type="checkbox" checked={query.is_featured === '1'} onChange={(event) => catalog.change({ is_featured: event.target.checked ? '1' : '' })} /><span>Sản phẩm nổi bật</span></label></div></FilterGroup>
    <CustomerButton variant="text" icon="arrow-rotate-left" className="pc-filter-reset" onClick={catalog.reset}>Xóa bộ lọc</CustomerButton>
  </div>;
}

export function ProductFilterDrawer({ catalog, discovery, initialGroup, onClose }) {
  useEffect(() => {
    if (!initialGroup) return;
    const group = document.getElementById(`drawer-filter-${initialGroup}`);
    if (group) { group.open = true; group.scrollIntoView({ block: 'nearest' }); group.querySelector('summary')?.focus({ preventScroll: true }); }
  }, [initialGroup]);
  return <CustomerOverlay title="Bộ lọc" onClose={onClose} className="pc-filter-drawer"><div className="pc-filter-drawer-content"><ProductFilter catalog={catalog} discovery={discovery} heading={false} idPrefix="drawer" /></div><div className="pc-filter-drawer-footer"><CustomerButton onClick={onClose}>{!catalog.loading && catalog.result ? `Xem ${catalog.result.meta.total} xe đạp` : 'Xem kết quả'}<Icon name="arrow-right" /></CustomerButton></div></CustomerOverlay>;
}
