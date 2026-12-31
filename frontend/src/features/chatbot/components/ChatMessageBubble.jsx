import { formatVnd } from '../../../utils/currency.js';

function ProductSuggestion({ product }) {
  return (
    <a href="/products" className="block rounded-xl border border-emerald-200 bg-white p-3 text-left text-emerald-950">
      <p className="font-semibold">{product.name}</p>
      <p className="mt-1 text-sm text-slate-600">
        {[product.brand, product.category].filter(Boolean).join(' · ')}
      </p>
      <p className="mt-1 font-bold text-emerald-800">{formatVnd(product.price_vnd)}</p>
      <p className={`mt-1 text-xs font-medium ${product.in_stock ? 'text-emerald-700' : 'text-rose-600'}`}>
        {product.in_stock ? `Còn ${product.stock_quantity} chiếc` : 'Hết hàng'}
      </p>
    </a>
  );
}

export function ChatMessageBubble({ message }) {
  const assistant = message.role === 'assistant';
  const products = message.metadata?.products ?? [];

  return (
    <div className={`flex flex-col gap-2 ${assistant ? 'items-start' : 'items-end'}`}>
      <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 ${assistant ? 'bg-emerald-100 text-emerald-950' : 'bg-slate-900 text-white'}`}>
        {message.content}
      </div>
      {products.length > 0 && (
        <div className="grid w-full max-w-md gap-2 sm:grid-cols-2">
          {products.map((product) => <ProductSuggestion key={product.id} product={product} />)}
        </div>
      )}
    </div>
  );
}
