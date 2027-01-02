import { formatDate } from '../../../utils/date.js';
import { Stars } from './Stars.jsx';
import { StatusBadge } from './StatusBadge.jsx';

export function ReviewCard({ review, showStatus = false, own = false, children }) {
  const name = review.user?.name ?? 'Khách hàng';
  return (
    <article className={`rounded-3xl border bg-white p-6 shadow-sm transition duration-200 hover:shadow-lg hover:shadow-emerald-900/5 ${own ? 'border-emerald-400' : 'border-emerald-100 hover:border-emerald-300'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-lg font-bold text-white">{name.trim().charAt(0).toUpperCase()}</span>
          <div className="min-w-0">
            <p className="font-bold break-words text-slate-900">{name}{own && <span className="ml-2 text-sm font-medium text-emerald-700">(bạn)</span>}</p>
            <p className="text-sm text-slate-500">{formatDate(review.created_at)}</p>
          </div>
        </div>
        {showStatus && <StatusBadge status={review.status} />}
      </div>
      {review.product && <p className="mt-4 w-fit rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-900">🚲 {review.product.name}</p>}
      <div className="mt-4"><Stars rating={review.rating} /></div>
      {review.comment
        ? <p className="mt-2 leading-relaxed whitespace-pre-line break-words text-slate-700">{review.comment}</p>
        : <p className="mt-2 text-sm text-slate-500 italic">Không có nhận xét.</p>}
      {children && <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">{children}</div>}
    </article>
  );
}
