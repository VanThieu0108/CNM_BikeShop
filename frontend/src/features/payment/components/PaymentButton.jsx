import { useState } from 'react';
import { createCheckoutSession } from '../api.js';

export function PaymentButton({ orderId, className = '' }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function checkout() {
    setLoading(true); setError('');
    try {
      const { data } = await createCheckoutSession(orderId);
      window.location.assign(data.data.checkout_url);
    } catch (requestError) {
      setError(requestError.apiMessage ?? 'Không thể bắt đầu thanh toán.'); setLoading(false);
    }
  }
  return <div><button type="button" disabled={!orderId || loading} onClick={checkout} className={`rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-60 ${className}`}>{loading ? 'Đang chuyển...' : 'Thanh toán'}</button>{error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}</div>;
}
