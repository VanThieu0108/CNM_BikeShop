import { smallSecondaryButton } from '../styles.js';

export function ReviewPagination({ meta, disabled, onChange }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <nav aria-label="Phân trang đánh giá" className="mt-8 flex items-center justify-center gap-4 text-sm">
      <button disabled={disabled || meta.current_page <= 1} onClick={() => onChange(meta.current_page - 1)} className={smallSecondaryButton}>← Trước</button>
      <span className="font-medium text-slate-700 tabular-nums">Trang {meta.current_page}/{meta.last_page}</span>
      <button disabled={disabled || meta.current_page >= meta.last_page} onClick={() => onChange(meta.current_page + 1)} className={smallSecondaryButton}>Sau →</button>
    </nav>
  );
}
