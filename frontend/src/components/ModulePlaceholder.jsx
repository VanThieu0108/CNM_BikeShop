import { useCallback } from 'react';
import { useApiState } from '../hooks/useApiState.js';

export function ModulePlaceholder({ title, description, owner, request, action, actionLabel = 'Thử API' }) {
  const stableRequest = useCallback(
    () => request ? request() : Promise.resolve({ data: { data: 'Module foundation placeholder.' } }),
    [request],
  );
  const { loading, error, data, reload } = useApiState(stableRequest);

  return (
    <section className="mx-auto w-full max-w-4xl rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">Nền móng module</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">{title}</h1>
      <p className="mt-3 max-w-2xl text-slate-600">{description}</p>
      <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-950">Phụ trách: {owner}</div>
      {loading && <p className="mt-5 text-sm text-slate-500">Đang kiểm tra API…</p>}
      {error && <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{error}</p>}
      {data && <pre className="mt-5 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-100">{JSON.stringify(data, null, 2)}</pre>}
      {(action || request) && <button onClick={action ?? reload} className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800">{actionLabel}</button>}
    </section>
  );
}
