export function ContactField({ label, name, error, multiline = false, className = '', ...props }) {
  const Control = multiline ? 'textarea' : 'input';
  const tone = error
    ? 'border-rose-400 bg-rose-50 focus:border-rose-600 focus:ring-rose-100'
    : 'border-slate-300 bg-slate-50 hover:border-emerald-400 focus:border-emerald-600 focus:bg-white focus:ring-emerald-100';
  return (
    <div className={className}>
      <label htmlFor={`contact-${name}`} className="text-sm font-semibold text-slate-800">{label}</label>
      <Control
        id={`contact-${name}`}
        name={name}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `contact-${name}-error` : undefined}
        className={`mt-2 block w-full rounded-xl border px-4 py-3 text-slate-900 transition duration-200 placeholder:text-slate-400 focus:ring-4 focus:outline-none ${tone}`}
        {...props}
      />
      {error && <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-rose-700">{error}</p>}
    </div>
  );
}
