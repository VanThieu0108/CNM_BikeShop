import { formatVnd } from '../../../utils/currency.js';

export function TopProducts({ products }) {
  if (products.length === 0) return <p className="px-6 pb-10 text-center text-slate-600">Chưa có sản phẩm nào được bán trong khoảng thời gian này.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="border-y border-slate-100 bg-slate-50 text-sm text-slate-600">
          <tr>
            <th scope="col" className="px-8 py-3 font-semibold">Sản phẩm</th>
            <th scope="col" className="px-6 py-3 text-right font-semibold">Đã bán</th>
            <th scope="col" className="px-8 py-3 text-right font-semibold">Doanh thu</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product, index) => (
            <tr key={product.product_id ?? product.sku} className="transition-colors hover:bg-emerald-50">
              <td className="px-8 py-4">
                <div className="flex items-center gap-4">
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${index === 0 ? 'bg-emerald-800 text-white' : 'bg-emerald-50 text-emerald-900'}`}>{index + 1}</span>
                  <div><p className="font-semibold text-slate-900">{product.name}</p><p className="text-sm text-slate-500">{product.sku}</p></div>
                </div>
              </td>
              <td className="px-6 py-4 text-right text-slate-700 tabular-nums">{product.quantity_sold}</td>
              <td className="px-8 py-4 text-right font-semibold whitespace-nowrap text-slate-900 tabular-nums">{formatVnd(product.revenue_vnd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
