const labels = { pending: 'Chờ thanh toán', succeeded: 'Đã thanh toán', failed: 'Thất bại', expired: 'Hết hạn', cancelled: 'Đã hủy' };

export function PaymentStatusBadge({ status = 'pending' }) {
  const paid = status === 'succeeded';
  return <span className={`rounded-full px-3 py-1 text-sm font-semibold ${paid ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>{labels[status] ?? status}</span>;
}
