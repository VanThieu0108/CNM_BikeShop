import { CustomerIconButton } from './CustomerUI.jsx';

export function ProductPagination({ meta, loading, onChange }) {
  if (!meta || meta.total === 0) return null;
  const current = meta.current_page;
  const last = meta.last_page;
  const pages = [...new Set([1, current - 1, current, current + 1, last])].filter((page) => page >= 1 && page <= last).sort((a, b) => a - b);
  const sizes = [...new Set([12, 24, 36, 48, Number(meta.per_page)])].sort((a, b) => a - b);
  const from = (current - 1) * meta.per_page + 1;
  const to = Math.min(current * meta.per_page, meta.total);
  return <footer className="pc-pagination"><span className="pc-pagination-summary">{from}–{to} / {new Intl.NumberFormat('vi-VN').format(meta.total)} xe đạp</span>
    {last > 1 && <nav className="pc-pages" aria-label="Phân trang xe đạp"><CustomerIconButton icon="arrow-left" label="Trang trước" disabled={loading || current <= 1} onClick={() => onChange({ page: current - 1 })} />{pages.map((page, index) => <span className="pc-page-group" key={page}>{index > 0 && page - pages[index - 1] > 1 && <span aria-hidden="true">…</span>}<button type="button" className="pc-page-number" aria-label={`Trang ${page}`} aria-current={current === page ? 'page' : undefined} disabled={loading} onClick={() => onChange({ page })}>{page}</button></span>)}<CustomerIconButton icon="arrow-right" label="Trang tiếp theo" disabled={loading || current >= last} onClick={() => onChange({ page: current + 1 })} /></nav>}
    <label className="pc-page-size">Hiển thị<select className="pc-select" value={meta.per_page} disabled={loading} onChange={(event) => onChange({ per_page: Number(event.target.value), page: 1 })}>{sizes.map((size) => <option key={size} value={size}>{size} / trang</option>)}</select></label>
  </footer>;
}
