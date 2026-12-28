import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../providers/AuthProvider.jsx';
import { createReview, deleteReview, updateReview } from '../api.js';
import { useProductReviews, useReviewAction, useReviewStats } from '../hooks.js';
import { smallDangerButton, smallSecondaryButton } from '../styles.js';
import { EmptyState, ErrorAlert, ReviewSkeleton, SuccessAlert } from './Feedback.jsx';
import { ReviewCard } from './ReviewCard.jsx';
import { ReviewForm } from './ReviewForm.jsx';
import { ReviewPagination } from './ReviewPagination.jsx';
import { ReviewSummary } from './ReviewSummary.jsx';

/** Reviews of one product; can also be embedded in the product detail page. */
export function ProductReviews({ productId }) {
  const { user } = useAuth();
  // Start over (page, form, list) when the product or the signed-in user changes.
  return <ReviewList key={`${productId}:${user?.id ?? 'guest'}`} productId={productId} user={user} />;
}

function ReviewList({ productId, user }) {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [notice, setNotice] = useState('');
  const { loading, reviews, meta, error, reload } = useProductReviews(productId, page);
  const { stats, error: statsError, reload: reloadStats } = useReviewStats(productId);
  const { busy, error: actionError, run } = useReviewAction();

  // The API lists the viewer's own review first, so page 1 tells whether it exists.
  const ownReview = user && reviews.find((review) => review.user_id === user.id);
  const canCreate = user && meta?.current_page === 1 && !ownReview;
  const disabled = busy || loading;

  async function save(data) {
    setNotice('');
    const saved = await run(() => ownReview ? updateReview(ownReview.id, data) : createReview(productId, data));
    if (!saved) return;
    setEditing(false);
    setNotice(ownReview ? 'Đã lưu đánh giá của bạn.' : 'Đã gửi đánh giá. Đánh giá sẽ hiển thị công khai sau khi được duyệt.');
    await Promise.all([reload(), reloadStats()]);
  }

  async function remove() {
    setNotice('');
    const removed = await run(() => deleteReview(ownReview.id));
    setConfirmingDelete(false);
    if (!removed) return;
    setNotice('Đã xóa đánh giá của bạn.');
    await Promise.all([reload(), reloadStats()]);
  }

  if (error) return <ErrorAlert message={error} onRetry={() => { void reload(); void reloadStats(); }} />;
  if (!meta) return <ReviewSkeleton />;

  return (
    <section className="space-y-6">
      <ReviewSummary stats={stats} error={statsError} onRetry={reloadStats} />
      <SuccessAlert message={notice} onClose={() => setNotice('')} />
      {!user && <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-950"><Link to="/login" className="font-bold underline underline-offset-2">Đăng nhập</Link> để viết đánh giá.</p>}
      {canCreate && <ReviewForm busy={disabled} error={actionError} onSubmit={save} />}
      {reviews.length === 0 && <EmptyState title="Chưa có đánh giá nào">Hãy là người đầu tiên chia sẻ trải nghiệm về sản phẩm này.</EmptyState>}
      <div aria-busy={loading} className={`space-y-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
        {reviews.map((review) => {
          if (review !== ownReview) return <ReviewCard key={review.id} review={review} />;
          if (editing) return <ReviewForm key={review.id} review={review} busy={disabled} error={actionError} onSubmit={save} onCancel={() => setEditing(false)} />;
          return (
            <ReviewCard key={review.id} review={review} showStatus own>
              {confirmingDelete ? <>
                <span className="mr-2 text-sm font-medium text-slate-800">Xóa hẳn đánh giá này?</span>
                <button disabled={disabled} onClick={() => void remove()} className={smallDangerButton}>{busy ? 'Đang xóa…' : 'Xóa đánh giá'}</button>
                <button disabled={disabled} onClick={() => setConfirmingDelete(false)} className={smallSecondaryButton}>Giữ lại</button>
              </> : <>
                <button disabled={disabled} onClick={() => setEditing(true)} className={smallSecondaryButton}>Sửa</button>
                <button disabled={disabled} onClick={() => setConfirmingDelete(true)} className={smallDangerButton}>Xóa</button>
              </>}
              {actionError && <div className="w-full"><ErrorAlert message={actionError} /></div>}
            </ReviewCard>
          );
        })}
      </div>
      <ReviewPagination meta={meta} disabled={disabled} onChange={setPage} />
    </section>
  );
}
