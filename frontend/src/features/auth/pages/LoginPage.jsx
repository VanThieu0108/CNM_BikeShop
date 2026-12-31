import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { useAuth } from '../../../providers/AuthProvider.jsx';
import { AuthForm, FormField } from '../components/AuthForm.jsx';
import { SocialAuthButtons } from '../components/SocialAuthButtons.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login({ email, password });
      navigate(location.state?.from?.pathname ?? (user.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (requestError) {
      setError(requestError.apiMessage ?? 'Đăng nhập chưa thành công.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageContainer>
      <AuthForm
        title="Đăng nhập"
        description="Dùng email và mật khẩu của tài khoản Bike Shop."
        onSubmit={submit}
        error={error}
        busy={busy}
        submitLabel="Đăng nhập"
        footer={<SocialAuthButtons />}
      >
        <FormField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
        <FormField label="Mật khẩu" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>Chưa có tài khoản? <Link className="font-semibold text-emerald-800" to="/register">Đăng ký</Link></span>
          <Link className="font-semibold text-emerald-800" to="/forgot-password">Quên mật khẩu?</Link>
        </div>
      </AuthForm>
    </PageContainer>
  );
}
