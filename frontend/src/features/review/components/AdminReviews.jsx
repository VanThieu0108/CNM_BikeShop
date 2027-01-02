import { useState } from 'react';
import { moderateReview } from '../api.js';
import { useAdminReviewCounts, useAdminReviews, useReviewAction } from '../hooks.js';
import { smallDangerButton, smallPrimaryButton } from '../styles.js';
import { EmptyState, ErrorAlert, ReviewSkeleton, SuccessAlert } from './Feedback.jsx';
import { ReviewCard } from './ReviewCard.jsx';
import { ReviewPagination } from './ReviewPagination.jsx';

const tabs = [
  { value: 'pending', label: 'Chờ duyệt', idle: 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100', active: 'border-amber-400 bg-amber-400 text-amber-950 shadow-md' },
  { value: 'approved', label: 'Đã duyệt', idle: 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100', active: 'border-emerald-700 bg-emerald-700 text-white shadow-md' },
  { value: 'rejected', label: 'Bị từ chối', idle: 'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100', active: 'border-rose-700 bg-rose-700 text-white shadow-md' },
  { value: '', label: 'Tất cả', idle: 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50', active: 'border-slate-800 bg-slate-800 text-white shadow-md' },
];

export function AdminReviews() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const { loading, reviews, meta, error, reload } = useAdminReviews(status, page);
  const { counts, reload: reloadCounts } = useAdminReviewCounts();
  const { busy, error: actionError, run } = useReviewAction();
  const disabled = busy || loading;

  function selectTab(value) {
    setStatus(value);
    setPage(1);
    setNotice('');
  }

  async function moderate(review, nextStatus) {
    setNotice('');
    if (!await run(() => moderateReview(review.id, nextStatus))) return;
    setNotice(`${nextStatus === 'approved' ? 'Đã duyệt' : 'Đã từ chối'} đánh giá của ${review.user?.name ?? 'khách hàng'}.`);
    void reloadCounts();
    // The last item of a filtered page disappears, so step back instead of showing an empty page.
    if (status && reviews.length === 1 && page > 1) setPage(page - 1);
    else await reload();
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900">Duyệt đánh giá</h1>
        <p className="mt-1 text-slate-600">Kiểm tra nội dung trước khi hiển thị cho khách hàng.</p>
      </header>

      <div role="group" aria-label="Lọc theo trạng thái" className="grid grid-cols-4 gap-3">
        {tabs.map((tab) => (
          <button key={tab.label} type="button" aria-pressed={status === tab.value} onClick={() => selectTab(tab.value)} className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-5 py-4 text-left font-semibold! transition duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 active:scale-95 ${status === tab.value ? tab.active : tab.idle}`}>
            <span>{tab.label}</span>
            <span className="text-2xl font-black">{counts ? counts[tab.value || 'all'] : '–'}</span>
          </button>
        ))}
      </div>

      <SuccessAlert message={notice} onClose={() => setNotice('')} />
      <ErrorAlert message={actionError} />
      <ErrorAlert message={error} onRetry={() => { void reload(); void reloadCounts(); }} />
      {loading && !meta && <ReviewSkeleton />}
      {meta && !loading && reviews.length === 0 && <EmptyState title="Không có đánh giá nào">{status === 'pending' ? 'Bạn đã xử lý hết đánh giá đang chờ.' : 'Chưa có đánh giá ở trạng thái này.'}</EmptyState>}
      <div aria-busy={loading} className={`space-y-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} showStatus>
            {review.status !== 'approved' && <button disabled={disabled} onClick={() => void moderate(review, 'approved')} className={smallPrimaryButton}>Duyệt</button>}
            {review.status !== 'rejected' && <button disabled={disabled} onClick={() => void moderate(review, 'rejected')} className={smallDangerButton}>Từ chối</button>}
          </ReviewCard>
        ))}
      </div>
      <ReviewPagination meta={meta} disabled={disabled} onChange={setPage} />
    </section>
  );
}
