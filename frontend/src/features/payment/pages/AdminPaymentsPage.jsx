import { useEffect, useState } from 'react';
import { listPayments } from '../api.js';
import { PaymentStatusBadge } from '../components/PaymentStatusBadge.jsx';
import { formatVnd } from '../../../utils/currency.js';

export function AdminPaymentsPage() {
  const [status, setStatus] = useState('');
  const [result, setResult] = useState({ rows: [], meta: null });
  const [error, setError] = useState('');
  useEffect(() => {
    listPayments(status ? { status } : {}).then(({ data }) => setResult({ rows: data.data, meta: data.meta }))
      .catch((requestError) => setError(requestError.apiMessage ?? 'Không tải được thanh toán.'));
  }, [status]);
  return <section><h1 className="text-3xl font-bold">Thanh toán</h1><label className="mt-5 block">Trạng thái <select className="ml-2 rounded border p-2" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Tất cả</option>{['pending', 'succeeded', 'failed', 'expired'].map((value) => <option key={value}>{value}</option>)}</select></label>
    {error && <p className="mt-4 text-red-700">{error}</p>}
    <div className="mt-5 overflow-x-auto rounded-2xl bg-white"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-4">Mã đơn</th><th className="p-4">Người dùng ID</th><th className="p-4">Số tiền</th><th className="p-4">Trạng thái</th></tr></thead><tbody>{result.rows.map((row) => <tr className="border-b last:border-0" key={row.id}><td className="p-4">{row.order?.order_number}</td><td className="p-4">{row.order?.user_id}</td><td className="p-4">{formatVnd(row.amount_vnd)}</td><td className="p-4"><PaymentStatusBadge status={row.status} /></td></tr>)}</tbody></table></div>
    {result.meta && <p className="mt-3 text-sm text-slate-600">Trang {result.meta.current_page}/{result.meta.last_page} · {result.meta.total} giao dịch</p>}
  </section>;
}
