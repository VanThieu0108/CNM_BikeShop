import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { PageContainer } from '../components/PageContainer.jsx';
import '../features/product/category.css';
import '../features/product/admin.css';
import { useAuth } from '../providers/AuthProvider.jsx';
import { runProductAdminAction } from '../features/product/index.js';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const categoryPage = /^\/admin\/(categories|brands|products)(\/|$)/.test(useLocation().pathname);
  return (
    <div className={categoryPage ? 'product-admin category-admin-shell min-h-screen' : 'min-h-screen bg-slate-100'}>
      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/admin" className="text-lg font-bold cat-admin-brand">{categoryPage && <span className="cat-brand-mark"><i className="fa-solid fa-bicycle" aria-hidden="true" /></span>}<span>Bike Shop <span className="cat-admin-label">{categoryPage ? 'Quản trị' : 'Admin'}</span></span></Link>
          <nav className="flex flex-wrap gap-2 text-sm">
            <NavLink to="/admin" end className="rounded-lg px-3 py-2 hover:bg-slate-800">Tổng quan</NavLink>
            <NavLink to="/admin/categories" className="rounded-lg px-3 py-2 hover:bg-slate-800">Danh mục</NavLink>
            <NavLink to="/admin/brands" className="rounded-lg px-3 py-2 hover:bg-slate-800">Thương hiệu</NavLink>
            <NavLink to="/admin/products" className="rounded-lg px-3 py-2 hover:bg-slate-800">Sản phẩm</NavLink>
            <NavLink to="/admin/orders" className="rounded-lg px-3 py-2 hover:bg-slate-800">Đơn hàng</NavLink>
            <NavLink to="/admin/reviews" className="rounded-lg px-3 py-2 hover:bg-slate-800">Đánh giá</NavLink>
            <span className="px-3 py-2 text-slate-300">{user?.name}</span>
            <button onClick={() => void runProductAdminAction(logout)} className="rounded-lg px-3 py-2 hover:bg-slate-800">Đăng xuất</button>
          </nav>
        </div>
      </header>
      {categoryPage ? <main className="cat-page-container"><Outlet /></main> : <PageContainer><Outlet /></PageContainer>}
    </div>
  );
}
