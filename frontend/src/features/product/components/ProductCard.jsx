import { formatVnd } from '../../../utils/currency.js';

export function ProductCard({ product }) {
  return <article className="rounded-2xl border border-emerald-100 bg-white p-5"><h2 className="font-bold">{product.name}</h2><p className="mt-2 text-emerald-800">{formatVnd(product.price_vnd)}</p></article>;
}
