import { useState } from 'react';
import { moderateReview } from '../api.js';
import { useAdminReviews, useReviewAction } from '../hooks.js';
import { ReviewCard } from './ReviewCard.jsx';
import { ReviewPagination } from './ReviewPagination.jsx';

export function AdminReviews() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const { loading, reviews, meta, error, reload } = useAdminReviews(status, page);
  const { busy, error: actionError, run } = useReviewAction();

  async function moderate(review, nextStatus) {
    if (!await run(() => moderateReview(review.id, nextStatus))) return;
    // The last item of a filtered page disappears, so step back instead of showing an empty page.
    if (status && reviews.length === 1 && page > 1) setPage(page - 1);
    else await reload();
  }

  return (
    <section>
      <h1 className="text-2xl font-bold">Duyệt đánh giá</h1>
      <label className="mt-4 block text-sm font-medium">Trạng thái
        <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="mt-1 block rounded-xl border border-slate-300 bg-white p-3">
          <option value="pending">Chờ duyệt</option>
          <option value="approved">Đã duyệt</option>
          <option value="rejected">Bị từ chối</option>
          <option value="">Tất cả</option>
        </select>
      </label>
      {(error || actionError) && <p role="alert" className="mt-4 text-sm text-rose-700">{error || actionError}</p>}
      {loading && <p className="mt-4 text-sm text-slate-500">Đang tải đánh giá…</p>}
      {!loading && !error && reviews.length === 0 && <p className="mt-4 text-slate-600">Không có đánh giá nào.</p>}
      <div className="mt-4 space-y-3">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} showStatus>
            {review.status !== 'approved' && <button disabled={busy || loading} onClick={() => void moderate(review, 'approved')} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">Duyệt</button>}
            {review.status !== 'rejected' && <button disabled={busy || loading} onClick={() => void moderate(review, 'rejected')} className="rounded-lg border border-rose-300 px-3 py-1.5 text-sm text-rose-700 disabled:opacity-50">Từ chối</button>}
          </ReviewCard>
        ))}
      </div>
      <ReviewPagination meta={meta} disabled={busy || loading} onChange={setPage} />
    </section>
  );
}
