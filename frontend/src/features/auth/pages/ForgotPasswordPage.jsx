import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { forgotPassword } from '../api.js';
import { AuthForm, FormField } from '../components/AuthForm.jsx';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      const response = await forgotPassword({ email });
      setSuccess(response.data?.message ?? 'Nếu email tồn tại trong hệ thống, chúng tôi đã gửi liên kết đặt lại mật khẩu.');
    } catch (requestError) {
      setError(
        requestError.validationErrors?.email?.[0]
          ?? requestError.apiMessage
          ?? 'Không thể gửi yêu cầu đặt lại mật khẩu.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageContainer>
      <AuthForm
        title="Quên mật khẩu"
        description="Nhập email tài khoản Bike Shop để nhận liên kết đặt lại mật khẩu."
        onSubmit={submit}
        error={error}
        success={success}
        busy={busy}
        submitLabel="Gửi liên kết đặt lại"
      >
        <FormField
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
        <p className="text-sm text-slate-600">
          Đã nhớ mật khẩu? <Link className="font-semibold text-emerald-800" to="/login">Quay lại đăng nhập</Link>
        </p>
      </AuthForm>
    </PageContainer>
  );
}
