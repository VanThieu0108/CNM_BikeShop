import { useSearchParams } from 'react-router-dom';
import { PaymentButton } from '../components/PaymentButton.jsx';

export function PaymentPage() {
  const [params] = useSearchParams();
  const orderId = Number(params.get('order_id')) || null;
  return <section className="mx-auto max-w-3xl rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
    <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Thanh toán Stripe</p>
    <h1 className="mt-2 text-3xl font-bold text-slate-900">Hoàn tất thanh toán đơn hàng</h1>
    <p className="mt-3 text-slate-600">Hệ thống lấy tổng tiền từ đơn hàng đã lưu. Stripe Checkout xử lý thanh toán bằng VND.</p>
    {orderId ? <div className="mt-6"><p className="mb-3">Mã đơn #{orderId}</p><PaymentButton orderId={orderId} /></div>
      : <p className="mt-6 rounded-xl bg-amber-50 p-4 text-amber-900">Chưa có đơn hàng để thanh toán. Mở trang chi tiết đơn rồi chọn Thanh toán.</p>}
  </section>;
}
