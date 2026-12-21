const labels = { pending: 'Chờ thanh toán', succeeded: 'Đã thanh toán', failed: 'Thất bại', expired: 'Hết hạn' };

export function PaymentStatusBadge({ status = 'pending' }) {
  return <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-900">{labels[status] ?? status}</span>;
}
