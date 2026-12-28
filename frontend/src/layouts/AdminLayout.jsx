import { Link, NavLink, Outlet } from 'react-router-dom';
import { PageContainer } from '../components/PageContainer.jsx';
import { useAuth } from '../providers/AuthProvider.jsx';

export function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/admin" className="text-lg font-bold">Bike Shop Admin</Link>
          <nav className="flex flex-wrap gap-2 text-sm">
            <NavLink to="/admin" end className="rounded-lg px-3 py-2 hover:bg-slate-800">Tổng quan</NavLink>
            <NavLink to="/admin/products" className="rounded-lg px-3 py-2 hover:bg-slate-800">Sản phẩm</NavLink>
            <NavLink to="/admin/orders" className="rounded-lg px-3 py-2 hover:bg-slate-800">Đơn hàng</NavLink>
            <NavLink to="/admin/payments" className="rounded-lg px-3 py-2 hover:bg-slate-800">Thanh toán</NavLink>
            <NavLink to="/admin/reviews" className="rounded-lg px-3 py-2 hover:bg-slate-800">Đánh giá</NavLink>
            <span className="px-3 py-2 text-slate-300">{user?.name}</span>
            <button onClick={() => void logout()} className="rounded-lg px-3 py-2 hover:bg-slate-800">Đăng xuất</button>
          </nav>
        </div>
      </header>
      <PageContainer><Outlet /></PageContainer>
    </div>
  );
}
