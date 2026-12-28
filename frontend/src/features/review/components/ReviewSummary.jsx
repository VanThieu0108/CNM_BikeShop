import { card } from '../styles.js';
import { ErrorAlert } from './Feedback.jsx';
import { Star, Stars } from './Stars.jsx';

export function ReviewSummary({ stats, error, onRetry }) {
  if (error) return <ErrorAlert message={error} onRetry={onRetry} />;
  if (!stats) return <div className={`${card} h-56 motion-safe:animate-pulse`} />;

  const { counts, total, average, partial } = stats;
  return (
    <section aria-label="Tổng quan đánh giá" className={`${card} grid grid-cols-[13rem_1fr] items-center gap-6 p-8`}>
      <div className="border-r border-emerald-100 pr-6 text-center">
        <p className="text-6xl font-black tracking-tight text-emerald-900">{total ? average.toFixed(1).replace('.', ',') : '—'}</p>
        <div className="mt-3">{total ? <Stars rating={average} className="size-6" /> : null}</div>
        <p className="mt-2 text-sm text-slate-600">{total ? `${partial ? `${total} đánh giá gần nhất` : `${total} đánh giá`}` : 'Chưa có đánh giá công khai'}</p>
      </div>
      <ul className="space-y-2.5">
        {[5, 4, 3, 2, 1].map((value) => {
          const percent = total ? Math.round((counts[value] / total) * 100) : 0;
          return (
            <li key={value} className="flex items-center gap-3 text-sm text-slate-700">
              <span className="flex w-9 items-center gap-1 font-semibold tabular-nums"><span className="sr-only">Số đánh giá </span>{value}<Star filled className="size-4" /><span className="sr-only"> sao:</span></span>
              <span aria-hidden="true" className="h-3 flex-1 overflow-hidden rounded-full bg-amber-100"><span className="block h-full rounded-full bg-amber-400 transition-[width] duration-500" style={{ width: `${percent}%` }} /></span>
              <span className="w-20 text-right tabular-nums">{counts[value]} ({percent}%)</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
