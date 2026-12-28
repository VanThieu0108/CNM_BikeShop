import { smallDangerButton } from '../styles.js';

export function ErrorAlert({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
      <p><strong>Có lỗi xảy ra.</strong> {message}</p>
      {onRetry && <button type="button" onClick={onRetry} className={smallDangerButton}>Thử lại</button>}
    </div>
  );
}

/** The live region stays mounted so screen readers announce new messages. */
export function SuccessAlert({ message, onClose }) {
  return (
    <div role="status">
      {message && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p><strong>Thành công!</strong> {message}</p>
          <button type="button" onClick={onClose} aria-label="Đóng thông báo" className="cursor-pointer rounded-lg px-2 text-xl! leading-none transition hover:bg-emerald-100 active:scale-90">×</button>
        </div>
      )}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-3xl border border-dashed border-emerald-200 bg-white px-6 py-12 text-center">
      <p className="text-4xl" aria-hidden="true">🚲</p>
      <p className="mt-3 font-bold text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-600">{children}</p>
    </div>
  );
}

export function ReviewSkeleton({ count = 3 }) {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Đang tải đánh giá…</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-3xl border border-emerald-100 bg-white p-6 motion-safe:animate-pulse">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-full bg-slate-200" />
            <div className="space-y-2"><div className="h-4 w-36 rounded bg-slate-200" /><div className="h-3 w-24 rounded bg-slate-100" /></div>
          </div>
          <div className="mt-5 h-3 rounded bg-slate-100" />
          <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
