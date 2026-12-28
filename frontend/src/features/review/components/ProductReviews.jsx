import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../providers/AuthProvider.jsx';
import { createReview, deleteReview, updateReview } from '../api.js';
import { useProductReviews, useReviewAction } from '../hooks.js';
import { ReviewCard } from './ReviewCard.jsx';
import { ReviewForm } from './ReviewForm.jsx';
import { ReviewPagination } from './ReviewPagination.jsx';

/** Reviews of one product; can also be embedded in the product detail page. */
export function ProductReviews({ productId }) {
  const { user } = useAuth();
  // Start over (page, form, list) when the product or the signed-in user changes.
  return <ReviewList key={`${productId}:${user?.id ?? 'guest'}`} productId={productId} user={user} />;
}

function ReviewList({ productId, user }) {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const { loading, reviews, meta, error, reload } = useProductReviews(productId, page);
  const { busy, error: actionError, run } = useReviewAction();

  // The API lists the viewer's own review first, so page 1 tells whether it exists.
  const ownReview = user && reviews.find((review) => review.user_id === user.id);
  const canCreate = user && meta?.current_page === 1 && !ownReview;

  async function save(data) {
    const saved = await run(() => ownReview ? updateReview(ownReview.id, data) : createReview(productId, data));
    if (!saved) return;
    setEditing(false);
    await reload();
  }

  async function remove() {
    if (!window.confirm('Xóa đánh giá của bạn?')) return;
    if (await run(() => deleteReview(ownReview.id))) await reload();
  }

  if (error) return <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{error}</p>;
  if (!meta) return <p className="text-sm text-slate-500">Đang tải đánh giá…</p>;

  return (
    <section>
      {!user && <p className="mb-4 text-sm text-slate-600"><Link to="/login" className="font-semibold text-emerald-700">Đăng nhập</Link> để viết đánh giá.</p>}
      {canCreate && <div className="mb-5"><ReviewForm busy={busy || loading} error={actionError} onSubmit={save} /></div>}
      {reviews.length === 0 && <p className="text-slate-600">Chưa có đánh giá nào.</p>}
      <div className="space-y-3">
        {reviews.map((review) => {
          if (review !== ownReview) return <ReviewCard key={review.id} review={review} />;
          if (editing) return <ReviewForm key={review.id} review={review} busy={busy || loading} error={actionError} onSubmit={save} onCancel={() => setEditing(false)} />;
          return (
            <ReviewCard key={review.id} review={review} showStatus>
              <button disabled={busy || loading} onClick={() => setEditing(true)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50">Sửa</button>
              <button disabled={busy || loading} onClick={() => void remove()} className="rounded-lg border border-rose-300 px-3 py-1.5 text-sm text-rose-700 disabled:opacity-50">Xóa</button>
              {actionError && <p role="alert" className="w-full text-sm text-rose-700">{actionError}</p>}
            </ReviewCard>
          );
        })}
      </div>
      <ReviewPagination meta={meta} disabled={busy || loading} onChange={setPage} />
    </section>
  );
}
