import { getSocialRedirectUrl } from '../api.js';

export function SocialAuthButtons() {
  return (
    <div className="space-y-3">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200" />
        <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wide text-slate-400">
          Hoặc tiếp tục với
        </span>
        <div className="flex-grow border-t border-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <a
          href={getSocialRedirectUrl('google')}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-rose-50 text-xs font-bold text-rose-600">
            G
          </span>
          Đăng nhập với Google
        </a>
        <a
          href={getSocialRedirectUrl('facebook')}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
            f
          </span>
          Đăng nhập với Facebook
        </a>
      </div>
    </div>
  );
}
