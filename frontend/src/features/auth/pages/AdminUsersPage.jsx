import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../../providers/AuthProvider.jsx';
import { getAdminUsers, updateAdminUser, updateAdminUserStatus } from '../api.js';

export function AdminUsersPage() {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', role: '', is_active: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editValues, setEditValues] = useState({ name: '', phone: '', role: 'user' });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: filters.page,
        per_page: 10,
        ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
        ...(filters.role ? { role: filters.role } : {}),
        ...(filters.is_active !== '' ? { is_active: filters.is_active } : {}),
      };
      const response = await getAdminUsers(params);
      setUsers(response.data.data ?? []);
      setMeta(response.data.meta ?? { current_page: 1, last_page: 1, total: 0 });
    } catch (requestError) {
      setError(requestError.apiMessage ?? 'Không thể tải danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  function openEditModal(target) {
    setEditingUser(target);
    setEditValues({
      name: target.name ?? '',
      phone: target.phone ?? '',
      role: target.role ?? 'user',
    });
    setError('');
    setFeedback('');
  }

  async function submitEdit(event) {
    event.preventDefault();
    if (!editingUser) return;
    setBusyId(editingUser.id);
    setError('');
    setFeedback('');
    try {
      const response = await updateAdminUser(editingUser.id, {
        name: editValues.name,
        phone: editValues.phone.trim() || null,
        role: editValues.role,
      });
      setFeedback(response.data.message ?? 'Cập nhật người dùng thành công.');
      setEditingUser(null);
      await loadUsers();
    } catch (requestError) {
      setError(
        requestError.validationErrors?.role?.[0]
          ?? requestError.validationErrors?.name?.[0]
          ?? requestError.validationErrors?.phone?.[0]
          ?? requestError.apiMessage
          ?? 'Cập nhật người dùng thất bại.',
      );
    } finally {
      setBusyId(null);
    }
  }

  async function toggleStatus(target) {
    setBusyId(target.id);
    setError('');
    setFeedback('');
    try {
      const response = await updateAdminUserStatus(target.id, !target.is_active);
      setFeedback(response.data.message ?? 'Cập nhật trạng thái thành công.');
      await loadUsers();
    } catch (requestError) {
      setError(
        requestError.validationErrors?.is_active?.[0]
          ?? requestError.apiMessage
          ?? 'Không thể cập nhật trạng thái tài khoản.',
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Quản lý người dùng</h1>
            <p className="mt-1 text-sm text-slate-600">Tổng số: {meta.total} tài khoản</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="search"
            placeholder="Tìm theo tên, email, SĐT..."
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value, page: 1 }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          />
          <select
            value={filters.role}
            onChange={(event) => setFilters((prev) => ({ ...prev, role: event.target.value, page: 1 }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          >
            <option value="">Tất cả vai trò</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <select
            value={filters.is_active}
            onChange={(event) => setFilters((prev) => ({ ...prev, is_active: event.target.value, page: 1 }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="1">Đang hoạt động</option>
            <option value="0">Đã khóa</option>
          </select>
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
        {feedback && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{feedback}</p>}

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Người dùng</th>
                <th className="px-4 py-3">SĐT</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">Đang tải danh sách…</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">Không tìm thấy người dùng phù hợp.</td>
                </tr>
              ) : (
                users.map((item) => {
                  const isSelf = currentAdmin?.id === item.id;
                  return (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          {item.name} {isSelf && <span className="text-xs text-emerald-700">(Bạn)</span>}
                        </div>
                        <div className="text-xs text-slate-500">{item.email}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{item.phone || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.role === 'admin' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                          {item.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                          {item.is_active ? 'Hoạt động' : 'Đã khóa'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id || isSelf}
                          onClick={() => void toggleStatus(item)}
                          title={isSelf ? 'Không thể tự khóa chính mình' : ''}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 ${item.is_active ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-700 hover:bg-emerald-800'}`}
                        >
                          {item.is_active ? 'Khóa' : 'Mở khóa'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span>Trang {meta.current_page} / {meta.last_page}</span>
          <div className="space-x-2">
            <button
              type="button"
              disabled={filters.page <= 1}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
              className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-50"
            >
              Trước
            </button>
            <button
              type="button"
              disabled={filters.page >= meta.last_page}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
              className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-50"
            >
              Sau
            </button>
          </div>
        </div>
      </div>

      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={submitEdit} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Cập nhật người dùng</h2>
            <p className="mt-1 text-xs text-slate-500">{editingUser.email}</p>
            <div className="mt-4 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Họ tên
                <input
                  required
                  value={editValues.name}
                  onChange={(event) => setEditValues((prev) => ({ ...prev, name: event.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Số điện thoại
                <input
                  value={editValues.phone}
                  onChange={(event) => setEditValues((prev) => ({ ...prev, phone: event.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Vai trò
                <select
                  value={editValues.role}
                  disabled={currentAdmin?.id === editingUser.id}
                  onChange={(event) => setEditValues((prev) => ({ ...prev, role: event.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 disabled:bg-slate-100"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={busyId === editingUser.id}
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {busyId === editingUser.id ? 'Đang lưu…' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
