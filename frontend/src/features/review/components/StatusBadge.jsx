const statuses = {
  pending: { label: 'Chờ duyệt', icon: 'M8 4.5V8l2.5 1.5', className: 'bg-amber-100 text-amber-900 ring-amber-300' },
  approved: { label: 'Đã duyệt', icon: 'M5 8.2l2.1 2.1L11 6', className: 'bg-emerald-100 text-emerald-900 ring-emerald-300' },
  rejected: { label: 'Bị từ chối', icon: 'M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4', className: 'bg-rose-100 text-rose-900 ring-rose-300' },
};

export function StatusBadge({ status }) {
  const config = statuses[status];
  if (!config) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${config.className}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="8" r="6.5" /><path d={config.icon} />
      </svg>
      {config.label}
    </span>
  );
}
