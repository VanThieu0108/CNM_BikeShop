import { useState } from 'react';
import { ModulePlaceholder } from '../../../components/ModulePlaceholder.jsx';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { createCheckoutSession } from '../api.js';

export function PaymentPage() {
  const [message, setMessage] = useState('');
  async function startCheckout() {
    try {
      await createCheckoutSession(null);
    } catch (error) {
      setMessage(error.apiMessage ?? 'Thanh toán chưa sẵn sàng.');
    }
  }
  return <PageContainer><ModulePlaceholder title="Thanh toán Stripe" description="Thanh toán test bằng VND. Webhook kiểm chữ ký và sự kiện hết hạn hoàn tồn kho một lần." owner="Nguyễn Văn Thiệu" action={startCheckout} actionLabel="Kiểm tra API thanh toán" />{message && <p className="mx-auto mt-4 max-w-4xl text-sm text-slate-600">{message}</p>}</PageContainer>;
}
