export function ReviewPagination({ meta, disabled, onChange }) {
  if (!meta || meta.last_page <= 1) return null;
  const buttonClass = 'rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40';
  return (
    <nav aria-label="Phân trang đánh giá" className="mt-5 flex items-center justify-center gap-3 text-sm">
      <button disabled={disabled || meta.current_page <= 1} onClick={() => onChange(meta.current_page - 1)} className={buttonClass}>Trước</button>
      <span>Trang {meta.current_page}/{meta.last_page}</span>
      <button disabled={disabled || meta.current_page >= meta.last_page} onClick={() => onChange(meta.current_page + 1)} className={buttonClass}>Sau</button>
    </nav>
  );
}
