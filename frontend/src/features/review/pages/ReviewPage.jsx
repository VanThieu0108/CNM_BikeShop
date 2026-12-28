import { useSearchParams } from 'react-router-dom';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { AdminReviews } from '../components/AdminReviews.jsx';
import { EmptyState } from '../components/Feedback.jsx';
import { ProductReviews } from '../components/ProductReviews.jsx';
import { field, primaryButton } from '../styles.js';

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
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="rounded-[2rem] bg-emerald-900 p-10 text-white">
        <p className="text-sm font-semibold tracking-[0.2em] text-emerald-200 uppercase">Trải nghiệm thật</p>
        <h1 className="mt-3 text-5xl leading-tight font-black">Đánh giá sản phẩm</h1>
        <p className="mt-3 max-w-xl text-emerald-100">Xem người khác nói gì về chiếc xe bạn quan tâm, và chia sẻ cảm nhận của riêng bạn.</p>
        <form key={productId} onSubmit={selectProduct} className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl bg-emerald-800 p-4">
          <label className="max-w-xs flex-1 text-sm font-semibold">Mã sản phẩm
            <input name="product" type="number" min="1" required defaultValue={productId} placeholder="Ví dụ: 1" className={`${field} mt-2 font-normal!`} />
          </label>
          <button className={`${primaryButton} bg-white! text-emerald-900! hover:bg-emerald-50!`}>Xem đánh giá</button>
        </form>
      </header>
      {productId ? <ProductReviews productId={productId} /> : <EmptyState title="Chọn một sản phẩm">Nhập mã sản phẩm ở trên để xem đánh giá.</EmptyState>}
    </div>
  );
}
