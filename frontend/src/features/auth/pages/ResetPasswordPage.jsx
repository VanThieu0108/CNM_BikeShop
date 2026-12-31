import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { resetPassword } from '../api.js';
import { AuthForm, FormField } from '../components/AuthForm.jsx';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [email, setEmail] = useState(searchParams.get('email') ?? '');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!token) {
      setError('Thiếu mã xác thực đặt lại mật khẩu. Vui lòng yêu cầu liên kết mới.');
      return;
    }

    setBusy(true);
    setError('');
    setSuccess('');

    try {
      const response = await resetPassword({
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      setSuccess(response.data?.message ?? 'Đặt lại mật khẩu thành công.');
      setPassword('');
      setPasswordConfirmation('');
    } catch (requestError) {
      setError(
        requestError.validationErrors?.token?.[0]
          ?? requestError.validationErrors?.email?.[0]
          ?? requestError.validationErrors?.password?.[0]
          ?? requestError.apiMessage
          ?? 'Đặt lại mật khẩu chưa thành công.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageContainer>
      <AuthForm
        title="Đặt lại mật khẩu"
        description="Nhập mật khẩu mới cho tài khoản Bike Shop của bạn."
        onSubmit={submit}
        error={error}
        success={success}
        busy={busy}
        submitLabel="Cập nhật mật khẩu"
      >
        {!token && (
          <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            Liên kết đặt lại mật khẩu không hợp lệ. Vui lòng{' '}
            <Link className="font-semibold underline" to="/forgot-password">gửi lại yêu cầu</Link>.
          </p>
        )}
        <FormField
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
        <FormField
          label="Mật khẩu mới"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
        />
        <FormField
          label="Nhập lại mật khẩu mới"
          type="password"
          value={passwordConfirmation}
          onChange={(event) => setPasswordConfirmation(event.target.value)}
          autoComplete="new-password"
        />
        <p className="text-sm text-slate-600">
          <Link className="font-semibold text-emerald-800" to="/login">Đăng nhập</Link>
        </p>
      </AuthForm>
    </PageContainer>
  );
}
