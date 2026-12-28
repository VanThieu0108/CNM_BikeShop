import { useState } from 'react';

export function ReviewForm({ review, busy, error, onSubmit, onCancel }) {
  const [rating, setRating] = useState(review?.rating ?? 5);
  const [comment, setComment] = useState(review?.comment ?? '');

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ rating, comment: comment.trim() || null });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-emerald-100 bg-white p-5">
      <h2 className="font-semibold">{review ? 'Sửa đánh giá của bạn' : 'Viết đánh giá'}</h2>
      <label className="mt-3 block text-sm font-medium">Số sao
        <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="mt-1 block rounded-xl border border-slate-300 bg-white p-3 text-amber-600">
          {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{'★'.repeat(value)} ({value})</option>)}
        </select>
      </label>
      <label className="mt-3 block text-sm font-medium">Nhận xét
        <textarea rows={4} maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} className="mt-1 block w-full rounded-xl border border-slate-300 p-3" />
      </label>
      <p className="mt-2 text-sm text-slate-500">Đánh giá mới hoặc vừa sửa sẽ hiển thị công khai sau khi được duyệt.</p>
      {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button disabled={busy} className="rounded-xl bg-emerald-700 px-5 py-2.5 font-semibold text-white disabled:opacity-50">{busy ? 'Đang gửi…' : review ? 'Lưu' : 'Gửi đánh giá'}</button>
        {onCancel && <button type="button" disabled={busy} onClick={onCancel} className="rounded-xl border border-slate-300 px-5 py-2.5">Hủy</button>}
      </div>
    </form>
  );
}
