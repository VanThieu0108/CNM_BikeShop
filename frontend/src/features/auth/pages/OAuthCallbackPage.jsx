import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { useAuth } from '../../../providers/AuthProvider.jsx';
import { completeSocialEmail } from '../api.js';
import { AuthForm, FormField } from '../components/AuthForm.jsx';

export function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const status = searchParams.get('status') ?? '';
  const provider = searchParams.get('provider') ?? 'mạng xã hội';
  const initialMessage = searchParams.get('message') ?? '';

  const [email, setEmail] = useState('');
  const [error, setError] = useState(status === 'error' ? (initialMessage || 'Đăng nhập mạng xã hội chưa thành công.') : '');
  const [busy, setBusy] = useState(status === 'success');

  useEffect(() => {
    if (status !== 'success') return;

    let active = true;
    (async () => {
      const user = await refreshUser();
      if (!active) return;
      if (user) {
        navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
      } else {
        setBusy(false);
        setError('Không thể tải thông tin tài khoản sau khi đăng nhập.');
      }
    })();

    return () => {
      active = false;
    };
  }, [status, refreshUser, navigate]);

  async function submitEmail(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await completeSocialEmail({ email });
      const user = await refreshUser();
      navigate(user?.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (requestError) {
      setError(
        requestError.validationErrors?.email?.[0]
          ?? requestError.apiMessage
          ?? 'Không thể hoàn tất đăng ký bằng email.',
      );
    } finally {
      setBusy(false);
    }
  }

  if (status === 'needs_email') {
    return (
      <PageContainer>
        <AuthForm
          title="Bổ sung email"
          description={`Tài khoản ${provider} chưa cung cấp email. Vui lòng nhập email để hoàn tất tạo tài khoản Bike Shop.`}
          onSubmit={submitEmail}
          error={error}
          busy={busy}
          submitLabel="Hoàn tất đăng nhập"
        >
          <FormField
            label="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
          />
          <p className="text-sm text-slate-600">
            <Link className="font-semibold text-emerald-800" to="/login">Quay lại đăng nhập</Link>
          </p>
        </AuthForm>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <section className="mx-auto w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Đăng nhập mạng xã hội</h1>
        {busy && !error && (
          <p className="mt-3 text-sm text-slate-600">Đang hoàn tất đăng nhập, vui lòng chờ…</p>
        )}
        {error && (
          <div className="mt-4 space-y-4">
            <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>
            <Link className="inline-block rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white" to="/login">
              Quay lại đăng nhập
            </Link>
          </div>
        )}
      </section>
    </PageContainer>
  );
}
