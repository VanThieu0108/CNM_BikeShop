import { useEffect, useState } from 'react';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { useAuth } from '../../../providers/AuthProvider.jsx';
import { changePassword } from '../api.js';
import { FormField } from '../components/AuthForm.jsx';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [profileValues, setProfileValues] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    avatar_url: user?.avatar_url ?? '',
  });
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);

  const [passwordValues, setPasswordValues] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfileValues({
      name: user.name ?? '',
      phone: user.phone ?? '',
      avatar_url: user.avatar_url ?? '',
    });
  }, [user]);

  const updateProfileField = (field) => (event) =>
    setProfileValues((current) => ({ ...current, [field]: event.target.value }));

  const updatePasswordField = (field) => (event) =>
    setPasswordValues((current) => ({ ...current, [field]: event.target.value }));

  async function submitProfile(event) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const response = await updateProfile({
        name: profileValues.name,
        phone: profileValues.phone.trim() || null,
        avatar_url: profileValues.avatar_url.trim() || null,
      });
      setProfileSuccess(response.message ?? 'Cập nhật hồ sơ thành công.');
    } catch (requestError) {
      setProfileError(
        requestError.validationErrors?.name?.[0]
          ?? requestError.validationErrors?.phone?.[0]
          ?? requestError.validationErrors?.avatar_url?.[0]
          ?? requestError.apiMessage
          ?? 'Cập nhật hồ sơ chưa thành công.',
      );
    } finally {
      setProfileBusy(false);
    }
  }

  async function submitPasswordChange(event) {
    event.preventDefault();
    setPasswordBusy(true);
    setPasswordError('');
    setPasswordSuccess('');

    try {
      const response = await changePassword(passwordValues);
      setPasswordSuccess(response.data?.message ?? 'Đổi mật khẩu thành công.');
      setPasswordValues({ current_password: '', password: '', password_confirmation: '' });
    } catch (requestError) {
      setPasswordError(
        requestError.validationErrors?.current_password?.[0]
          ?? requestError.validationErrors?.password?.[0]
          ?? requestError.apiMessage
          ?? 'Đổi mật khẩu chưa thành công.',
      );
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <PageContainer>
      <div className="space-y-6">
        <section className="flex flex-col gap-4 rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm sm:flex-row sm:items-center">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.name}
              className="h-16 w-16 rounded-full border border-emerald-200 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800">
              {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Hồ sơ cá nhân</h1>
            <dl className="mt-2 space-y-1 text-sm text-slate-700">
              <div>
                <dt className="inline font-semibold">Họ tên: </dt>
                <dd className="inline">{user?.name}</dd>
              </div>
              <div>
                <dt className="inline font-semibold">Email: </dt>
                <dd className="inline">{user?.email}</dd>
              </div>
              <div>
                <dt className="inline font-semibold">Số điện thoại: </dt>
                <dd className="inline">{user?.phone || 'Chưa cập nhật'}</dd>
              </div>
              <div>
                <dt className="inline font-semibold">Vai trò: </dt>
                <dd className="inline">{user?.role}</dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form onSubmit={submitProfile} className="rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Cập nhật thông tin</h2>
            <p className="mt-2 text-sm text-slate-600">Chỉnh sửa họ tên, số điện thoại và ảnh đại diện của bạn.</p>
            <div className="mt-5 space-y-4">
              <FormField
                label="Họ tên"
                value={profileValues.name}
                onChange={updateProfileField('name')}
                autoComplete="name"
              />
              <FormField
                label="Số điện thoại"
                type="tel"
                value={profileValues.phone}
                onChange={updateProfileField('phone')}
                autoComplete="tel"
                required={false}
              />
              <FormField
                label="Ảnh đại diện (URL)"
                type="url"
                value={profileValues.avatar_url}
                onChange={updateProfileField('avatar_url')}
                autoComplete="photo"
                required={false}
              />
            </div>
            {profileError && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{profileError}</p>}
            {profileSuccess && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{profileSuccess}</p>}
            <button disabled={profileBusy} className="mt-6 w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-60">
              {profileBusy ? 'Đang lưu…' : 'Lưu thay đổi'}
            </button>
          </form>

          <form onSubmit={submitPasswordChange} className="rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Đổi mật khẩu</h2>
            <p className="mt-2 text-sm text-slate-600">Cập nhật mật khẩu mới cho tài khoản của bạn.</p>
            <div className="mt-5 space-y-4">
              <FormField
                label="Mật khẩu hiện tại"
                type="password"
                value={passwordValues.current_password}
                onChange={updatePasswordField('current_password')}
                autoComplete="current-password"
              />
              <FormField
                label="Mật khẩu mới"
                type="password"
                value={passwordValues.password}
                onChange={updatePasswordField('password')}
                autoComplete="new-password"
              />
              <FormField
                label="Nhập lại mật khẩu mới"
                type="password"
                value={passwordValues.password_confirmation}
                onChange={updatePasswordField('password_confirmation')}
                autoComplete="new-password"
              />
            </div>
            {passwordError && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{passwordError}</p>}
            {passwordSuccess && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{passwordSuccess}</p>}
            <button disabled={passwordBusy} className="mt-6 w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-60">
              {passwordBusy ? 'Đang xử lý…' : 'Đổi mật khẩu'}
            </button>
          </form>
        </div>
      </div>
    </PageContainer>
  );
}
