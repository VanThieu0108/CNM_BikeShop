import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getPayment } from '../api.js';
import { PaymentStatusBadge } from '../components/PaymentStatusBadge.jsx';
import { formatVnd } from '../../../utils/currency.js';

export function PaymentResultPage({ cancelled = false }) {
  const [params] = useSearchParams();
  const paymentId = params.get('payment_id');
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    if (!paymentId) { setError('Không tìm thấy mã thanh toán.'); return () => { active = false; }; }
    getPayment(paymentId).then(({ data }) => { if (active) setPayment(data.data); })
      .catch((requestError) => { if (active) setError(requestError.apiMessage ?? 'Không thể tải trạng thái thanh toán.'); });
    return () => { active = false; };
  }, [paymentId]);
  return <section className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm"><h1 className="text-3xl font-bold">{cancelled ? 'Thanh toán chưa hoàn tất' : 'Kết quả thanh toán'}</h1>
    {error && <p className="mt-4 text-red-700">{error}</p>}{!error && !payment && <p className="mt-4 text-slate-600">Đang tải trạng thái từ hệ thống...</p>}
    {payment && <div className="mt-5 space-y-3"><PaymentStatusBadge status={payment.status} /><p>Mã đơn: {payment.order_number}</p><p>Tổng tiền: {formatVnd(payment.amount_vnd)}</p></div>}
    <Link className="mt-6 inline-block text-emerald-800 underline" to="/orders">Xem đơn hàng</Link>
  </section>;
}
