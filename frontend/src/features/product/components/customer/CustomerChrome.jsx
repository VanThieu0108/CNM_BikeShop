import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { CustomerIconButton, Icon } from './CustomerUI.jsx';
import { catalogReturnUrl, focusProductSearch, readCatalogQuery } from '../../utils/customer.js';
import { useProductDiscovery } from './ProductCustomerProvider.jsx';

function CatalogDropdown({ title, field, options, loading, error, selected, open, onToggle, onClose, destination }) {
  const id = useId();
  const trigger = useRef(null);
  return <div className="pc-nav-dropdown" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) { event.stopPropagation(); onToggle(); trigger.current?.focus(); }
  }}>
    <button ref={trigger} type="button" className="pc-nav-trigger" aria-expanded={open} aria-controls={id} onClick={onToggle}>{title}<Icon name="chevron-down" /></button>
    <div id={id} className="pc-nav-dropdown-panel" hidden={!open}>
      {loading ? <p className="pc-dropdown-message" role="status">Đang tải…</p>
        : error ? <p className="pc-dropdown-message" role="status">Chưa tải được {title.toLowerCase()}.</p>
          : !options.length ? <p className="pc-dropdown-message">Chưa có {title.toLowerCase()}.</p>
            : <ul aria-label={title}><li><Link className={!selected.length ? 'is-selected' : ''} to={destination(field)} onClick={onClose}>Tất cả {title.toLowerCase()}</Link></li>{options.map((item) => <li key={item.id}><Link className={selected.includes(String(item.id)) ? 'is-selected' : ''} to={destination(field, item.id)} onClick={onClose}>{item.name}</Link></li>)}</ul>}
    </div>
  </div>;
}

export function ProductCustomerNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const discovery = useProductDiscovery();
  const navigation = useRef(null);
  const menuToggle = useRef(null);
  const catalogUrl = location.pathname === '/products' ? `/products${location.search}` : catalogReturnUrl(location);
  const params = new URLSearchParams(catalogUrl.split('?')[1] ?? '');
  const query = readCatalogQuery(params.toString());

  function closeMenu() { setMenuOpen(false); setOpenDropdown(null); }
  useEffect(() => { setMenuOpen(false); setOpenDropdown(null); }, [location.key]);
  useEffect(() => {
    const outside = (event) => { if (!navigation.current?.contains(event.target)) { setMenuOpen(false); setOpenDropdown(null); } };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  function destination(field, id) {
    const next = new URLSearchParams(params);
    next.delete(field === 'category_ids' ? 'category_id' : 'brand_id');
    next.delete(`${field}[]`);
    next.delete('page');
    if (id == null) next.delete(field);
    else next.set(field, String(id));
    return `/products${next.size ? `?${next}` : ''}#product-results`;
  }
  function searchProducts() {
    closeMenu();
    if (location.pathname === '/products') focusProductSearch();
    else navigate(`${catalogUrl}#product-search`);
  }

  return <div ref={navigation} className="pc-container pc-navigation-wrap" onKeyDown={(event) => { if (event.key === 'Escape' && menuOpen) { closeMenu(); menuToggle.current?.focus(); } }}>
    <div className="pc-navigation">
      <Link to="/products" className="pc-brand" onClick={closeMenu} aria-label="bikeshop — Xe đạp"><span className="pc-brand-symbol"><Icon name="bicycle" /></span><span>bike<span className="pc-brand-word">shop</span><span className="pc-brand-dot" /></span></Link>
      <nav id="customer-product-navigation" className={`pc-navigation-links ${menuOpen ? 'is-open' : ''}`} aria-label="Điều hướng xe đạp">
        <NavLink to="/products" onClick={closeMenu}>Xe đạp</NavLink>
        <CatalogDropdown title="Danh mục" field="category_ids" options={discovery.categories} loading={discovery.categoriesLoading} error={discovery.categoryError} selected={query.category_ids} open={openDropdown === 'categories'} onToggle={() => setOpenDropdown((value) => value === 'categories' ? null : 'categories')} onClose={closeMenu} destination={destination} />
        <CatalogDropdown title="Thương hiệu" field="brand_ids" options={discovery.brands} loading={discovery.brandsLoading} error={discovery.brandError} selected={query.brand_ids} open={openDropdown === 'brands'} onToggle={() => setOpenDropdown((value) => value === 'brands' ? null : 'brands')} onClose={closeMenu} destination={destination} />
      </nav>
      <div className="pc-navigation-actions">
        <CustomerIconButton label="Tìm xe đạp" icon="magnifying-glass" onClick={searchProducts} />
        <CustomerIconButton ref={menuToggle} label={menuOpen ? 'Đóng điều hướng' : 'Mở điều hướng'} icon={menuOpen ? 'xmark' : 'bars'} className="pc-menu-toggle" aria-expanded={menuOpen} aria-controls="customer-product-navigation" onClick={() => { setMenuOpen((value) => !value); setOpenDropdown(null); }} />
      </div>
    </div>
  </div>;
}

export function ProductCustomerFooter() {
  return <div className="pc-container"><div className="pc-footer-main">
    <div className="pc-footer-signature"><Link to="/products" className="pc-brand" aria-label="bikeshop — Xe đạp"><span className="pc-brand-symbol"><Icon name="bicycle" /></span><span>bike<span className="pc-brand-word">shop</span><span className="pc-brand-dot" /></span></Link><p>Đi xa theo cách của bạn.</p></div>
    <nav aria-label="Khám phá xe đạp"><Link to="/products#product-results">Xe đạp</Link><Link to="/products#product-categories">Danh mục</Link><Link to="/products#product-brands">Thương hiệu</Link></nav>
    <span className="pc-footer-wheel" aria-hidden="true" />
  </div><div className="pc-footer-bottom"><span>© {new Date().getFullYear()} Bike Shop</span></div></div>;
}
