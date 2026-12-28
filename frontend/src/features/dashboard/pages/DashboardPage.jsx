import { useState } from 'react';
import { formatVnd } from '../../../utils/currency.js';
import { RevenueChart } from '../components/RevenueChart.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { TopProducts } from '../components/TopProducts.jsx';
import { useDashboard } from '../hooks.js';

const periods = [7, 30, 90];
const panel = 'overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm';
// `!`: styles.css sets `font: inherit` on buttons outside any CSS layer.
const button = 'cursor-pointer rounded-xl px-4 py-2 text-sm! font-semibold! transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 active:scale-95';

export function DashboardPage() {
  const [days, setDays] = useState(30);
  const { loading, data, isSample, error, reload } = useDashboard(days);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">Tổng quan cửa hàng</h1>
          <p className="mt-1 text-slate-600">Doanh thu, đơn hàng và sản phẩm bán chạy.</p>
        </div>
        <div role="group" aria-label="Khoảng thời gian" className="flex gap-1 rounded-2xl border border-emerald-100 bg-white p-1 shadow-sm">
          {periods.map((period) => (
            <button key={period} type="button" aria-pressed={days === period} onClick={() => setDays(period)} className={`${button} ${days === period ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-700 hover:bg-emerald-50'}`}>{period} ngày</button>
          ))}
        </div>
      </header>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <p><strong>Không tải được số liệu.</strong> {error}</p>
          <button type="button" onClick={() => void reload()} className={`${button} border border-rose-200 bg-white text-rose-700 hover:border-rose-400`}>Thử lại</button>
        </div>
      )}
      {isSample && (
        <p role="status" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <strong>Dữ liệu mẫu.</strong> API thống kê chưa hoàn thành nên các số dưới đây chỉ để minh họa, không phải số liệu thật của cửa hàng.
        </p>
      )}
      {loading && !data && <DashboardSkeleton />}
      {data && (
        <div aria-busy={loading} className={`space-y-6 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          <Statistics summary={data.summary} days={days} />
          <section className={`${panel} p-8`}>
            <PanelTitle title="Doanh thu theo ngày" isSample={isSample} />
            <div className="mt-6"><RevenueChart sales={data.sales} /></div>
          </section>
          <section className={panel}>
            <div className="px-8 py-6"><PanelTitle title="Sản phẩm bán chạy" isSample={isSample} /></div>
            <TopProducts products={data.products} />
          </section>
        </div>
      )}
    </div>
  );
}

function Statistics({ summary, days }) {
  const hint = `Trong ${days} ngày qua`;
  const count = (value) => Number(value).toLocaleString('vi-VN');
  return (
    <div className="grid grid-cols-4 gap-4">
      <StatCard label="Doanh thu" value={formatVnd(summary.revenue_vnd)} hint={hint} icon="revenue" highlight />
      <StatCard label="Đơn hàng" value={count(summary.orders_count)} hint={hint} icon="orders" />
      <StatCard label="Sản phẩm đã bán" value={count(summary.items_sold)} hint={hint} icon="bike" />
      <StatCard label="Khách mua hàng" value={count(summary.customers_count)} hint={hint} icon="customers" />
    </div>
  );
}

function PanelTitle({ title, isSample }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      {isSample && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Dữ liệu mẫu</span>}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" className="space-y-6 motion-safe:animate-pulse">
      <span className="sr-only">Đang tải số liệu…</span>
      <div className="grid grid-cols-4 gap-4">{[1, 2, 3, 4].map((key) => <div key={key} className="h-40 rounded-3xl bg-slate-200" />)}</div>
      <div className="h-96 rounded-3xl bg-slate-200" />
    </div>
  );
}
