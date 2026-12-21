export function AuthForm({ children, title, description, onSubmit, error, busy, submitLabel }) {
  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
      <div className="mt-6 space-y-4">{children}</div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <button disabled={busy} className="mt-6 w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-60">{busy ? 'Đang xử lý…' : submitLabel}</button>
    </form>
  );
}

export function FormField({ label, type = 'text', value, onChange, autoComplete, required = true }) {
  return <label className="block text-sm font-medium text-slate-700">{label}<input className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" type={type} value={value} onChange={onChange} autoComplete={autoComplete} required={required} /></label>;
}
