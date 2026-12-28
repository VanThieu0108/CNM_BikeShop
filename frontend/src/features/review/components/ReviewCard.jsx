import { formatDate } from '../../../utils/date.js';

const statuses = {
  pending: { label: 'Chờ duyệt', className: 'bg-amber-100 text-amber-900' },
  approved: { label: 'Đã duyệt', className: 'bg-emerald-100 text-emerald-900' },
  rejected: { label: 'Bị từ chối', className: 'bg-rose-100 text-rose-900' },
};

export function ReviewCard({ review, showStatus = false, children }) {
  const status = statuses[review.status];
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold">{review.user?.name ?? 'Khách hàng'}</span>
        <span className="text-sm text-slate-500">{formatDate(review.created_at)}</span>
        {showStatus && status && <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}>{status.label}</span>}
      </div>
      {review.product && <p className="mt-1 text-sm text-slate-600">Sản phẩm: {review.product.name}</p>}
      <div role="img" aria-label={`${review.rating} trên 5 sao`} className="mt-1 text-amber-600">
        {'★'.repeat(review.rating)}<span className="text-slate-300">{'★'.repeat(5 - review.rating)}</span>
      </div>
      {review.comment && <p className="mt-2 whitespace-pre-line break-words text-slate-600">{review.comment}</p>}
      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </article>
  );
}
