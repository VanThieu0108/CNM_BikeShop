import { ProductCard } from '../ProductCard.jsx';
import { CustomerButton, CustomerState, ProductGridSkeleton } from './CustomerUI.jsx';

export function ProductGrid({ catalog, cart, catalogUrl }) {
  if (catalog.loading) return <ProductGridSkeleton />;
  if (catalog.error) return <CustomerState icon={catalog.invalidPrice ? 'sliders' : 'cloud-arrow-down'} title={catalog.invalidPrice ? 'Kiểm tra khoảng giá' : 'Chưa thể tải xe đạp'} message={catalog.error} role="alert"><div className="pc-state-actions">{!catalog.invalidPrice && <CustomerButton variant="secondary" icon="arrow-rotate-right" onClick={catalog.retry}>Thử lại</CustomerButton>}<CustomerButton variant="text" onClick={catalog.reset}>Xóa bộ lọc</CustomerButton></div></CustomerState>;
  if (!catalog.result?.data.length) return <CustomerState title="Không tìm thấy xe đạp" message="Thử từ khóa khác hoặc điều chỉnh bộ lọc."><CustomerButton variant="secondary" icon="arrow-rotate-left" onClick={catalog.reset}>Xóa bộ lọc</CustomerButton></CustomerState>;
  return <div className="pc-product-grid">{catalog.result.data.map((product) => <ProductCard key={product.id} product={product} cart={cart} catalogUrl={catalogUrl} />)}</div>;
}
