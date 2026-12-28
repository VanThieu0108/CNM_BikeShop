import { useSearchParams } from 'react-router-dom';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { AdminReviews } from '../components/AdminReviews.jsx';
import { ProductReviews } from '../components/ProductReviews.jsx';

export function ReviewPage({ admin = false }) {
  // AdminLayout already provides the page container.
  return admin ? <AdminReviews /> : <PageContainer><ProductReviewPage /></PageContainer>;
}

/** The product comes from the URL, e.g. /reviews?product=1. */
function ProductReviewPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get('product') ?? '';
  const productId = /^[1-9]\d*$/.test(param) ? param : '';

  function selectProduct(event) {
    event.preventDefault();
    setSearchParams({ product: new FormData(event.currentTarget).get('product') });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Đánh giá sản phẩm</h1>
      <form key={productId} onSubmit={selectProduct} className="my-5 flex items-end gap-2">
        <label className="text-sm font-medium">Mã sản phẩm
          <input name="product" type="number" min="1" required defaultValue={productId} className="mt-1 block w-40 rounded-xl border border-slate-300 bg-white p-2.5" />
        </label>
        <button className="rounded-xl bg-emerald-700 px-4 py-2.5 font-semibold text-white">Xem</button>
      </form>
      {productId ? <ProductReviews productId={productId} /> : <p className="text-slate-600">Nhập mã sản phẩm để xem đánh giá.</p>}
    </div>
  );
}
