import { useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { CustomerIconButton, Icon } from './CustomerUI.jsx';
import { scrollToProducts } from '../../utils/customer.js';

export function ProductCustomerNavigation({ user, logout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const menuToggle = useRef(null);
  const searchToggle = useRef(null);
  function closeMenu() { setMenuOpen(false); setSearchOpen(false); }
  function searchProducts(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    navigate(`/products${params.size ? `?${params}` : ''}#product-results`); closeMenu();
    requestAnimationFrame(() => scrollToProducts());
  }
  return <div className="pc-container pc-navigation-wrap" onKeyDown={(event) => { if (event.key === 'Escape') { const trigger = searchOpen ? searchToggle.current : menuToggle.current; closeMenu(); trigger?.focus(); } }}>
    <div className="pc-navigation">
      <Link to="/" className="pc-brand" onClick={closeMenu} aria-label="Bike Shop — Trang chủ"><span className="pc-brand-symbol"><Icon name="bicycle" /></span><span>bike<span className="pc-brand-word">shop</span><span className="pc-brand-dot" /></span></Link>
      <nav id="customer-product-navigation" className={`pc-navigation-links ${menuOpen ? 'is-open' : ''}`} aria-label="Điều hướng chính" onClick={() => setMenuOpen(false)}>
        <NavLink to="/products">Xe đạp</NavLink><NavLink to="/chatbot">Tư vấn</NavLink><NavLink to="/contact">Liên hệ</NavLink>
        {user?.role === 'admin' && <NavLink to="/admin">Quản trị</NavLink>}
        <div className="pc-mobile-session">{user ? <><NavLink to="/profile">{user.name}</NavLink><button type="button" onClick={() => void logout()}>Đăng xuất</button></> : <NavLink to="/login" state={{ from: { pathname: `${location.pathname}${location.search}` } }}>Đăng nhập</NavLink>}</div>
      </nav>
      <div className="pc-navigation-actions">
        <CustomerIconButton ref={searchToggle} label="Tìm xe đạp" icon={searchOpen ? 'xmark' : 'magnifying-glass'} aria-expanded={searchOpen} aria-controls="customer-header-search" onClick={() => { setSearchOpen((value) => !value); setMenuOpen(false); }} />
        <Link className="pc-icon-button" to="/cart" title="Giỏ hàng" aria-label="Giỏ hàng"><Icon name="bag-shopping" /></Link>
        <Link className="pc-account" to={user ? '/profile' : '/login'} state={!user ? { from: { pathname: `${location.pathname}${location.search}` } } : undefined} title={user?.name || 'Đăng nhập'}><Icon name="user" /><span>{user ? user.name : 'Đăng nhập'}</span></Link>
        {user && <CustomerIconButton className="pc-header-logout" label="Đăng xuất" icon="arrow-right-from-bracket" onClick={() => void logout()} />}
        <CustomerIconButton ref={menuToggle} label={menuOpen ? 'Đóng điều hướng' : 'Mở điều hướng'} icon={menuOpen ? 'xmark' : 'bars'} className="pc-menu-toggle" aria-expanded={menuOpen} aria-controls="customer-product-navigation" onClick={() => { setMenuOpen((value) => !value); setSearchOpen(false); }} />
      </div>
    </div>
    {searchOpen && <form id="customer-header-search" className="pc-header-search" role="search" onSubmit={searchProducts}>
      <Icon name="magnifying-glass" /><input autoFocus aria-label="Tìm tên xe đạp hoặc SKU" placeholder="Bạn đang tìm chiếc xe nào?" value={search} maxLength={255} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false); }} /><button type="submit" aria-label="Tìm kiếm"><Icon name="arrow-right" /></button>
    </form>}
  </div>;
}

export function ProductCustomerFooter() {
  return <div className="pc-container"><div className="pc-footer-main">
    <div className="pc-footer-signature"><Link to="/" className="pc-brand"><span className="pc-brand-symbol"><Icon name="bicycle" /></span><span>bike<span className="pc-brand-word">shop</span><span className="pc-brand-dot" /></span></Link><p>Đi xa theo cách của bạn.</p></div>
    <nav aria-label="Khám phá cửa hàng"><span>Khám phá</span><Link to="/products">Xe đạp</Link><Link to="/chatbot">Tư vấn</Link><Link to="/contact">Liên hệ</Link></nav>
    <nav aria-label="Tài khoản và giỏ hàng"><span>Của bạn</span><Link to="/profile">Tài khoản</Link><Link to="/cart">Giỏ hàng</Link><Link to="/orders">Đơn hàng</Link></nav>
    <span className="pc-footer-wheel" aria-hidden="true" />
  </div><div className="pc-footer-bottom"><span>© {new Date().getFullYear()} Bike Shop</span><Link to="/products">Khám phá xe đạp <Icon name="arrow-up-right-from-square" /></Link></div></div>;
}
