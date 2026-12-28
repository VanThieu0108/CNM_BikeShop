const icons = {
  revenue: 'M3 7h18v11H3zM3 10.5h18M7 15h3',
  orders: 'M6 8h12l1 12H5zM9 8V6.5a3 3 0 0 1 6 0V8',
  bike: 'M6 13.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM18 13.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM6 17l3.5-7h6L18 17M9.5 10l3 7H6M12.5 17l3-7L14.5 6H17M8 7.5h3',
  customers: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.2M18 14.5a6.5 6.5 0 0 1 3.5 5.5',
};

export function StatCard({ label, value, hint, icon, highlight = false }) {
  return (
    <article className={`rounded-3xl border p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-900/10 ${highlight ? 'border-emerald-900 bg-emerald-900 text-white' : 'border-emerald-100 bg-white text-slate-900'}`}>
      <div className="flex items-center justify-between gap-3">
        <p className={`font-semibold ${highlight ? 'text-emerald-100' : 'text-slate-600'}`}>{label}</p>
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${highlight ? 'bg-emerald-800 text-emerald-100' : 'bg-emerald-50 text-emerald-700'}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[icon]} /></svg>
        </span>
      </div>
      <p className="mt-4 text-3xl font-black tracking-tight break-words">{value}</p>
      <p className={`mt-1 text-sm ${highlight ? 'text-emerald-200' : 'text-slate-500'}`}>{hint}</p>
    </article>
  );
}
