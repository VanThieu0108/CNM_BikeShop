import { Link } from 'react-router-dom';

import { PageContainer }
  from '../../../components/PageContainer.jsx';

import { formatVnd }
  from '../../../utils/currency.js';

import { CartItemRow }
  from '../components/CartItemRow.jsx';

import { useCart } from '../hooks.js';

export function CartPage() {
  const {
    cart,
    loading,
    mutating,
    error,
    reload,
    updateQuantity,
    removeItem,
  } = useCart();

  if (loading) {
    return (
      <PageContainer>
        <p className="py-16 text-center text-slate-500">
          Đang tải giỏ hàng...
        </p>
      </PageContainer>
    );
  }

  return (
    <PageContainer>

      {/* Tiêu đề */}
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold text-slate-900">
            Giỏ hàng của bạn
            </h1>

            <p className="mt-2 text-sm text-slate-500">
            Kiểm tra sản phẩm trước khi đặt hàng.
            </p>
        </div>
    </div>
      {/* Thông báo lỗi */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg bg-red-50
                     p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Lỗi khi tải giỏ hàng */}
      {!cart ? (
        <div className="rounded-xl bg-white p-8 text-center">
          <button
            onClick={reload}
            className="rounded-lg bg-emerald-700
                       px-5 py-3 text-white"
          >
            Thử lại
          </button>
        </div>
      ) : cart.items.length === 0 ? (

        /* Giỏ hàng rỗng */
        <div className="rounded-2xl border
                        border-slate-200 bg-white
                        px-6 py-16 text-center">

          <span className="text-5xl">🛒</span>

          <h2 className="mt-4 text-xl font-semibold">
            Giỏ hàng đang trống
          </h2>

          <p className="mt-2 text-slate-500">
            Hãy lựa chọn chiếc xe phù hợp với bạn.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-block rounded-lg
                       bg-emerald-700 px-6 py-3
                       font-medium text-white"
          >
            Tiếp tục mua sắm
          </Link>
        </div>

      ) : (

        <div className="grid gap-6
                        lg:grid-cols-[minmax(0,1fr)_320px]">

          {/* Danh sách sản phẩm */}
          <section className="rounded-xl border
                              border-slate-200 bg-white p-5">

            <h2 className="mb-3 text-lg font-semibold">
              Sản phẩm ({cart.total_quantity})
            </h2>

            {cart.items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                disabled={mutating}
                onQuantityChange={updateQuantity}
                onRemove={removeItem}
              />
            ))}

            <Link
              to="/products"
              className="mt-5 inline-block font-medium
                         text-emerald-700 hover:underline"
            >
              Tiếp tục mua sắm
            </Link>
          </section>

          {/* Tổng tiền */}
          <aside className="h-fit rounded-xl border
                            border-slate-200 bg-white p-5">

            <h2 className="mb-5 text-lg font-semibold">
              Tóm tắt đơn hàng
            </h2>

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">
                Tổng số lượng
              </span>

              <span>{cart.total_quantity}</span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-slate-500">
                Tạm tính
              </span>

              <span>
                {formatVnd(cart.subtotal_vnd)}
              </span>
            </div>

            <div className="my-5 border-t border-slate-200" />

            <div className="flex items-center justify-between">
              <span className="font-semibold">
                Tổng tạm tính
              </span>

              <strong className="text-xl text-emerald-700">
                {formatVnd(cart.subtotal_vnd)}
              </strong>
            </div>

            <button
              type="button"
              disabled
              className="mt-6 w-full cursor-not-allowed
                         rounded-lg bg-emerald-700
                         px-4 py-3 font-semibold
                         text-white opacity-60"
            >
              Tiến hành đặt hàng
            </button>

            <p className="mt-3 text-center text-xs
                          text-slate-500">
              Chức năng đặt hàng sẽ được kết nối sau.
            </p>

          </aside>
        </div>
      )}
    </PageContainer>
  );
}