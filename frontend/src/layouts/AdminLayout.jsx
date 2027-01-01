import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { PageContainer } from '../components/PageContainer.jsx';
import '../features/product/category.css';
import '../features/product/admin.css';
import { useAuth } from '../providers/AuthProvider.jsx';
import { runProductAdminAction } from '../features/product/index.js';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const categoryPage = /^\/admin\/(categories|brands|products)(\/|$)/.test(useLocation().pathname);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  async function signOut() {
    if (signingOut) return;
    setSigningOut(true); setLogoutError('');
    try { await logout(); }
    catch { setLogoutError('Chưa thể đăng xuất. Vui lòng thử lại.'); }
    finally { setSigningOut(false); }
  }
  return (
    <div className={categoryPage ? 'product-admin category-admin-shell min-h-screen' : 'min-h-screen bg-slate-100'}>
      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link to={categoryPage ? '/admin/products' : '/admin'} className="text-lg font-bold cat-admin-brand">{categoryPage && <span className="cat-brand-mark"><i className="fa-solid fa-bicycle" aria-hidden="true" /></span>}<span>Bike Shop <span className="cat-admin-label">{categoryPage ? 'Quản trị' : 'Admin'}</span></span></Link>
          <nav className="flex flex-wrap gap-2 text-sm">
            {!categoryPage && <NavLink to="/admin" end className="rounded-lg px-3 py-2 hover:bg-slate-800">Tổng quan</NavLink>}
            <NavLink to="/admin/categories" className="rounded-lg px-3 py-2 hover:bg-slate-800">Danh mục</NavLink>
            <NavLink to="/admin/brands" className="rounded-lg px-3 py-2 hover:bg-slate-800">Thương hiệu</NavLink>
            <NavLink to="/admin/products" className="rounded-lg px-3 py-2 hover:bg-slate-800">Sản phẩm</NavLink>
            {!categoryPage && <><NavLink to="/admin/orders" className="rounded-lg px-3 py-2 hover:bg-slate-800">Đơn hàng</NavLink>
              <NavLink to="/admin/reviews" className="rounded-lg px-3 py-2 hover:bg-slate-800">Đánh giá</NavLink></>}
            <span className="px-3 py-2 text-slate-300">{user?.name}</span>
            {user && <button type="button" disabled={signingOut} onClick={() => void runProductAdminAction(signOut)} className="rounded-lg px-3 py-2 hover:bg-slate-800 disabled:opacity-50">{signingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}</button>}
            {logoutError && <span role="alert" className="px-3 py-2">{logoutError}</span>}
          </nav>
        </div>
      </header>
      {categoryPage ? <main className="cat-page-container"><Outlet /></main> : <PageContainer><Outlet /></PageContainer>}
    </div>
  );
}
