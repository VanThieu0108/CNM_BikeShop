import { useState } from 'react';
import { card, field, primaryButton, secondaryButton } from '../styles.js';
import { ErrorAlert } from './Feedback.jsx';
import { Star } from './Stars.jsx';

const MAX_COMMENT = 2000;
const ratingLabels = { 1: 'Rất tệ', 2: 'Chưa tốt', 3: 'Bình thường', 4: 'Tốt', 5: 'Tuyệt vời' };

export function ReviewForm({ review, busy, error, onSubmit, onCancel }) {
  const [rating, setRating] = useState(review?.rating ?? 5);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState(review?.comment ?? '');
  const shown = hovered || rating;

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ rating, comment: comment.trim() || null });
  }

  return (
    <form onSubmit={handleSubmit} className={`${card} p-8`}>
      <h2 className="text-xl font-bold text-slate-900">{review ? 'Sửa đánh giá của bạn' : 'Chia sẻ trải nghiệm của bạn'}</h2>
      <p className="mt-1 text-sm text-slate-600">Đánh giá mới hoặc vừa sửa sẽ hiển thị công khai sau khi được duyệt.</p>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-slate-800">Bạn chấm mấy sao?</legend>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="flex" onMouseLeave={() => setHovered(0)}>
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} onMouseEnter={() => setHovered(value)} className="cursor-pointer rounded-lg p-1 transition hover:scale-110 active:scale-95 has-focus-visible:outline-2 has-focus-visible:outline-emerald-600">
                <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
                <Star filled={value <= shown} className="size-9" />
                <span className="sr-only">{value} sao, {ratingLabels[value]}</span>
              </label>
            ))}
          </div>
          <span aria-hidden="true" className="font-semibold text-slate-700">{ratingLabels[shown]}</span>
        </div>
      </fieldset>

      <label className="mt-6 block text-sm font-semibold text-slate-800">Nhận xét <span className="font-normal text-slate-500">(không bắt buộc)</span>
        <textarea rows={4} maxLength={MAX_COMMENT} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Xe chạy có êm không? Phanh, yên và màu sắc thế nào?" className={`${field} mt-2 font-normal!`} />
      </label>
      <p className="mt-1 text-right text-xs text-slate-500 tabular-nums">{comment.length}/{MAX_COMMENT}</p>

      <div className="mt-3"><ErrorAlert message={error} /></div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button disabled={busy} className={primaryButton}>{busy ? 'Đang gửi…' : review ? 'Lưu thay đổi' : 'Gửi đánh giá'}</button>
        {onCancel && <button type="button" disabled={busy} onClick={onCancel} className={secondaryButton}>Hủy</button>}
      </div>
    </form>
  );
}
