import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider.jsx';
import { ProductCustomerFooter, ProductCustomerNavigation, ProductCustomerProvider } from '../features/product/index.js';
import '../features/product/styles/product-customer.css';

const navClass = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-emerald-100 text-emerald-900' : 'text-slate-600 hover:bg-slate-100'}`;

export function UserLayout() {
  const { user, logout } = useAuth();
  const productCustomer = /^\/products(?:\/|$)/.test(useLocation().pathname);
  const content = (
    <div className={productCustomer ? 'product-customer' : 'min-h-screen'}>
      <header className={productCustomer ? 'pc-site-header' : 'border-b border-emerald-100 bg-white'}>
        {productCustomer ? <ProductCustomerNavigation /> : <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="text-xl font-black tracking-tight text-emerald-800">Bike Shop</Link>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/products" className={navClass}>Xe đạp</NavLink>
            <NavLink to="/cart" className={navClass}>Giỏ hàng</NavLink>
            <NavLink to="/chatbot" className={navClass}>Tư vấn</NavLink>
            <NavLink to="/contact" className={navClass}>Liên hệ</NavLink>
            {user ? <>
              <NavLink to="/profile" className={navClass}>{user.name}</NavLink>
              {user.role === 'admin' && <NavLink to="/admin" className={navClass}>Quản trị</NavLink>}
              <button onClick={() => void logout()} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Đăng xuất</button>
            </> : <NavLink to="/login" className={navClass}>Đăng nhập</NavLink>}
          </nav>
        </div>}
      </header>
      <Outlet />
      <footer className={productCustomer ? 'pc-site-footer' : 'border-t border-emerald-100 bg-white px-6 py-6 text-center text-sm text-slate-500'}>{productCustomer ? <ProductCustomerFooter /> : 'Bike Shop · Đồ án nhóm 6'}</footer>
    </div>
  );
  return productCustomer ? <ProductCustomerProvider>{content}</ProductCustomerProvider> : content;
}
