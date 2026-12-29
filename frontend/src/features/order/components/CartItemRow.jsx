import { formatVnd } from '../../../utils/currency.js';

export function CartItemRow({
  item,
  disabled = false,
  onQuantityChange,
  onRemove,
}) {
  const product = item.product;

  const quantity = item.quantity;
  const stock = product?.stock_quantity ?? 0;

  const available = product?.status === 'active';

  const canDecrease =
    available && stock > 0 && quantity > 1;

  const canIncrease =
    available && quantity < stock;

  return (
    <div className="flex flex-col gap-4 border-b
                    border-slate-100 py-5 sm:flex-row
                    sm:items-center">

      {/* Hình ảnh */}
      <div className="flex h-24 w-28 shrink-0 items-center
                      justify-center overflow-hidden
                      rounded-lg bg-slate-100">

        {product?.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-xs text-slate-400">
            Chưa có ảnh
          </span>
        )}
      </div>

      {/* Thông tin sản phẩm */}
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-900">
          {product?.name ?? item.product_name}
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          {product?.sku}
        </p>

        <p className="mt-2 font-medium text-emerald-700">
          {formatVnd(item.unit_price_vnd)}
        </p>

        {!available ? (
          <p className="mt-1 text-sm text-red-600">
            Sản phẩm ngừng kinh doanh
          </p>
        ) : (
          <p className="mt-1 text-xs text-slate-500">
            Còn {stock} sản phẩm
          </p>
        )}

        {available && quantity > stock && (
          <p className="mt-1 text-sm text-red-600">
            Số lượng hiện tại vượt quá tồn kho.
          </p>
        )}
      </div>

      {/* Cập nhật số lượng */}
      <div className="flex items-center rounded-lg
                      border border-slate-200">

        <button
          type="button"
          aria-label="Giảm số lượng"
          disabled={disabled || !canDecrease}
          onClick={() =>
            onQuantityChange(
              item.id,
              Math.min(quantity - 1, stock)
            )
          }
          className="px-3 py-2 hover:bg-slate-100
                     disabled:cursor-not-allowed
                     disabled:opacity-40"
        >
          −
        </button>

        <span className="min-w-10 text-center font-medium">
          {quantity}
        </span>

        <button
          type="button"
          aria-label="Tăng số lượng"
          disabled={disabled || !canIncrease}
          onClick={() =>
            onQuantityChange(item.id, quantity + 1)
          }
          className="px-3 py-2 hover:bg-slate-100
                     disabled:cursor-not-allowed
                     disabled:opacity-40"
        >
          +
        </button>
      </div>

      {/* Thành tiền */}
      <div className="min-w-32 text-right">
        <p className="font-semibold text-slate-900">
          {formatVnd(item.line_total_vnd)}
        </p>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onRemove(item.id)}
          className="mt-2 text-sm text-red-600
                     hover:underline disabled:opacity-40"
        >
          Xóa
        </button>
      </div>
    </div>
  );
}