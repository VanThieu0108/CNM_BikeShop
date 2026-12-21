import { formatVnd } from '../../../utils/currency.js';

export function CartItemRow({ item }) {
  return <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3"><span>{item.product?.name ?? item.product_name} × {item.quantity}</span><strong>{formatVnd(item.line_total_vnd ?? item.unit_price_vnd * item.quantity)}</strong></div>;
}
