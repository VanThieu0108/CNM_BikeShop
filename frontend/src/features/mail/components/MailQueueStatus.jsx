export function MailQueueStatus({ queued = true }) {
  return <span className="rounded-full bg-sky-50 px-3 py-1 text-sm text-sky-900">{queued ? 'Gửi qua queue worker' : 'Gửi đồng bộ'}</span>;
}
