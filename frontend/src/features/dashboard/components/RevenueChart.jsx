import { useEffect, useRef, useState } from 'react';
import { formatVnd } from '../../../utils/currency.js';

const HEIGHT = 300;
const MARGIN = { top: 16, right: 20, bottom: 32, left: 64 };

// The API sends plain dates; building a Date from them could shift the day by timezone.
function dayLabel(date) {
  const [, month, day] = date.split('-');
  return `${day}/${month}`;
}

function axisLabel(value) {
  if (value === 0) return '0';
  const [unit, suffix] = value >= 1e9 ? [1e9, 'tỷ'] : value >= 1e6 ? [1e6, 'tr'] : [1e3, 'k'];
  return `${(value / unit).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} ${suffix}`;
}

/** Round axis steps (1, 2, 2.5 or 5 × 10ⁿ) with at most four intervals. */
function axisTicks(max) {
  const power = 10 ** Math.floor(Math.log10(max / 4));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate * 4 >= max);
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, index) => index * step);
}

export function RevenueChart({ sales }) {
  const container = useRef(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  const max = Math.max(0, ...sales.map((day) => day.revenue_vnd));
  if (max === 0) return <div ref={container} className="py-16 text-center text-slate-600">Chưa có doanh thu trong khoảng thời gian này.</div>;

  const ticks = axisTicks(max);
  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const baseline = MARGIN.top + plotHeight;
  const x = (index) => MARGIN.left + (sales.length > 1 ? (index / (sales.length - 1)) * plotWidth : plotWidth / 2);
  const y = (value) => baseline - (value / ticks.at(-1)) * plotHeight;
  const line = sales.map((day, index) => `${index ? 'L' : 'M'}${x(index)},${y(day.revenue_vnd)}`).join('');
  const labelEvery = Math.max(1, Math.ceil(sales.length / Math.max(1, Math.floor(plotWidth / 56))));
  const last = sales.length - 1;
  const activeDay = sales[active];

  function handleMouseMove(event) {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left - MARGIN.left;
    setActive(Math.min(last, Math.max(0, Math.round((offset / plotWidth) * last))));
  }

  function handleKey(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((current) => Math.min(last, Math.max(0, (current ?? last) + step)));
  }

  return (
    <div>
      <div ref={container} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width} height={HEIGHT} role="img" tabIndex={0}
            aria-label="Biểu đồ doanh thu theo ngày. Dùng phím mũi tên trái, phải để xem từng ngày; số liệu đầy đủ có trong bảng bên dưới."
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-emerald-600"
            onMouseMove={handleMouseMove} onMouseLeave={() => setActive(null)}
            onKeyDown={handleKey} onFocus={() => setActive((current) => current ?? last)} onBlur={() => setActive(null)}
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} className="stroke-slate-200" />
                <text x={MARGIN.left - 10} y={y(tick)} dy="0.35em" textAnchor="end" className="fill-slate-500 text-xs tabular-nums">{axisLabel(tick)}</text>
              </g>
            ))}
            {sales.map((day, index) => (last - index) % labelEvery === 0 && (
              <text key={day.date} x={x(index)} y={HEIGHT - 10} textAnchor="middle" className="fill-slate-500 text-xs tabular-nums">{dayLabel(day.date)}</text>
            ))}
            <path d={`${line}L${x(last)},${baseline}L${x(0)},${baseline}Z`} className="fill-emerald-600/10" />
            <path d={line} className="fill-none stroke-emerald-600" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {activeDay && <>
              <line x1={x(active)} x2={x(active)} y1={MARGIN.top} y2={baseline} className="stroke-slate-400" />
              <circle cx={x(active)} cy={y(activeDay.revenue_vnd)} r="5" className="fill-emerald-600 stroke-white" strokeWidth="2" />
            </>}
          </svg>
        )}
        {activeDay && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute top-0 w-40 rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-lg"
            style={{ left: Math.min(Math.max(0, x(active) > width / 2 ? x(active) - 172 : x(active) + 12), Math.max(0, width - 160)) }}
          >
            <p className="font-bold text-slate-900">{formatVnd(activeDay.revenue_vnd)}</p>
            <p className="text-slate-600">{activeDay.orders_count} đơn · {dayLabel(activeDay.date)}</p>
          </div>
        )}
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer rounded-lg font-semibold text-emerald-800 hover:underline">Xem số liệu dạng bảng</summary>
        <div className="mt-3 max-h-72 overflow-auto rounded-xl border border-slate-200">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-slate-50 text-slate-600"><tr><th scope="col" className="px-4 py-2">Ngày</th><th scope="col" className="px-4 py-2 text-right">Đơn</th><th scope="col" className="px-4 py-2 text-right">Doanh thu</th></tr></thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {sales.map((day) => <tr key={day.date}><td className="px-4 py-2">{dayLabel(day.date)}</td><td className="px-4 py-2 text-right">{day.orders_count}</td><td className="px-4 py-2 text-right">{formatVnd(day.revenue_vnd)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
