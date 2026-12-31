import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { useAuth } from '../../../providers/AuthProvider.jsx';
import { AuthForm, FormField } from '../components/AuthForm.jsx';
import { SocialAuthButtons } from '../components/SocialAuthButtons.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(values);
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.validationErrors?.email?.[0] ?? requestError.validationErrors?.password?.[0] ?? requestError.apiMessage ?? 'Đăng ký chưa thành công.');
    } finally {
      setBusy(false);
    }
  }

  return <PageContainer><AuthForm title="Tạo tài khoản" description="Đăng ký bằng email và mật khẩu." onSubmit={submit} error={error} busy={busy} submitLabel="Tạo tài khoản" footer={<SocialAuthButtons />}>
    <FormField label="Họ tên" value={values.name} onChange={update('name')} autoComplete="name" />
    <FormField label="Email" type="email" value={values.email} onChange={update('email')} autoComplete="email" />
    <FormField label="Mật khẩu" type="password" value={values.password} onChange={update('password')} autoComplete="new-password" />
    <FormField label="Nhập lại mật khẩu" type="password" value={values.password_confirmation} onChange={update('password_confirmation')} autoComplete="new-password" />
    <p className="text-sm text-slate-600">Đã có tài khoản? <Link className="font-semibold text-emerald-800" to="/login">Đăng nhập</Link></p>
  </AuthForm></PageContainer>;
}
