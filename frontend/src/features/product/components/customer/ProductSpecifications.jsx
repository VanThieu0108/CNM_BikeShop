import { useId, useState } from 'react';
import { formatDate } from '../../../../utils/date.js';
import { specificationEntries } from '../../utils/customer.js';
import { useCustomerReviews } from '../../customerHooks.js';
import { CustomerButton, Icon } from './CustomerUI.jsx';

export function ProductSpecifications({ product, reviewsEnabled = false }) {
  const entries = specificationEntries(product.specifications);
  const reviews = useCustomerReviews(product.id, reviewsEnabled);
  const [tab, setTab] = useState(product.description ? 'description' : 'specifications');
  const id = useId();
  const tabs = [['description', 'Mô tả'], ['specifications', 'Thông số kỹ thuật'], ...(reviews.available ? [['reviews', 'Đánh giá']] : [])];
  const selected = tabs.some(([key]) => key === tab) ? tab : tabs[0][0];
  return <section className="pc-product-details" aria-label="Thông tin xe đạp">
    <div className="pc-product-tablist" role="tablist" aria-label="Thông tin chi tiết" onKeyDown={(event) => {
      const buttons = [...event.currentTarget.querySelectorAll('[role="tab"]')];
      const index = buttons.indexOf(document.activeElement);
      const next = ({ ArrowRight: (index + 1) % buttons.length, ArrowLeft: (index - 1 + buttons.length) % buttons.length, Home: 0, End: buttons.length - 1 })[event.key];
      if (next !== undefined) { event.preventDefault(); buttons[next].click(); buttons[next].focus(); }
    }}>{tabs.map(([key, label]) => <button key={key} id={`${id}-${key}`} type="button" role="tab" aria-selected={selected === key} tabIndex={selected === key ? 0 : -1} aria-controls={`${id}-${key}-panel`} onClick={() => setTab(key)}>{label}</button>)}</div>
    <div id={`${id}-${selected}-panel`} role="tabpanel" tabIndex={0} aria-labelledby={`${id}-${selected}`} className="pc-product-tabpanel">
      {selected === 'description' && (product.description ? <p className="pc-full-description">{product.description}</p> : <p className="pc-content-empty">Chưa có mô tả cho sản phẩm này.</p>)}
      {selected === 'specifications' && (entries.length ? <table className="pc-specification-table"><caption className="sr-only">Thông số kỹ thuật {product.name}</caption><tbody>{entries.map((entry, index) => <tr key={`${entry.name}-${index}`}><th scope="row">{entry.name}</th><td>{entry.value}</td></tr>)}</tbody></table> : <p className="pc-content-empty">Thông số kỹ thuật đang được cập nhật.</p>)}
      {selected === 'reviews' && <ProductReviews reviews={reviews} />}
    </div>
  </section>;
}

function ProductReviews({ reviews }) {
  if (reviews.loading) return <div className="pc-review-loading" role="status" aria-label="Đang tải đánh giá"><span className="pc-skeleton" /><span className="pc-skeleton" /></div>;
  if (reviews.error) return <div className="pc-inline-error" role="alert">{reviews.error}<CustomerButton variant="text" onClick={reviews.retry}>Thử lại</CustomerButton></div>;
  if (!reviews.reviews.length) return <p className="pc-content-empty">Chưa có đánh giá.</p>;
  return <div className="pc-reviews">{reviews.reviews.map((review) => <article key={review.id} className="pc-review"><header><strong>{review.user?.name ?? 'Khách hàng'}</strong>{Number(review.rating) >= 1 && Number(review.rating) <= 5 && <span><Icon name="star" />{review.rating}/5</span>}{review.created_at && <time dateTime={review.created_at}>{formatDate(review.created_at)}</time>}</header>{review.comment && <p>{review.comment}</p>}</article>)}</div>;
}
