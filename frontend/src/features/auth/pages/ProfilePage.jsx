import { useAuth } from '../../../providers/AuthProvider.jsx';
import { PageContainer } from '../../../components/PageContainer.jsx';

export function ProfilePage() {
  const { user } = useAuth();
  return <PageContainer><section className="rounded-3xl bg-white p-7 shadow-sm"><h1 className="text-2xl font-bold">Hồ sơ</h1><dl className="mt-5 space-y-2 text-slate-700"><div><dt className="inline font-semibold">Họ tên: </dt><dd className="inline">{user?.name}</dd></div><div><dt className="inline font-semibold">Email: </dt><dd className="inline">{user?.email}</dd></div><div><dt className="inline font-semibold">Vai trò: </dt><dd className="inline">{user?.role}</dd></div></dl><p className="mt-5 text-sm text-slate-500">Chỉnh sửa hồ sơ là endpoint 501, phụ trách Trần Văn Minh.</p></section></PageContainer>;
}
