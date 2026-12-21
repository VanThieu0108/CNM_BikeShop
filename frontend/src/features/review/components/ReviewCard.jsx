export function ReviewCard({ review }) {
  return <article className="rounded-xl border border-slate-200 bg-white p-4"><div className="font-semibold">{review.user?.name ?? 'Khách hàng'}</div><div className="text-amber-600">{'★'.repeat(Math.max(0, Math.min(5, review.rating ?? 0)))}</div><p className="mt-2 text-slate-600">{review.comment}</p></article>;
}
