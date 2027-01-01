import { ProductCard } from '../ProductCard.jsx';

export function RelatedProducts({ product, cart, catalogUrl }) {
  const related = (product.related_products ?? []).filter((item) => item.id !== product.id && item.status === 'active').slice(0, 4);
  if (!related.length) return null;
  return <section className="pc-related-products" aria-labelledby="customer-related-title"><div className="pc-section-heading"><h2 id="customer-related-title">Có thể bạn quan tâm<span className="pc-title-dot" aria-hidden="true" /></h2></div><div className="pc-related-grid" tabIndex={0} aria-label="Xe đạp liên quan">{related.map((item) => <ProductCard key={item.id} product={item} cart={cart} catalogUrl={catalogUrl} />)}</div></section>;
}
