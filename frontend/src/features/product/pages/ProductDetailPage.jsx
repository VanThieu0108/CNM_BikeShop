import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useCustomerCart, useCustomerProduct } from '../customerHooks.js';
import { catalogReturnUrl } from '../utils/customer.js';
import { ProductGallery } from '../components/customer/ProductGallery.jsx';
import { ProductInformation } from '../components/customer/ProductInformation.jsx';
import { ProductSpecifications } from '../components/customer/ProductSpecifications.jsx';
import { RelatedProducts } from '../components/customer/RelatedProducts.jsx';
import { CustomerButton, CustomerState, CustomerToast, Icon, ProductDetailSkeleton } from '../components/customer/CustomerUI.jsx';

export function ProductDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const detail = useCustomerProduct(slug);
  const catalogUrl = catalogReturnUrl(location);
  const cart = useCustomerCart(detail.integrations.cart, detail.retry);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [slug]);
  useEffect(() => {
    const previous = document.title;
    document.title = detail.product ? `${detail.product.name} | Bike Shop` : 'Xe đạp | Bike Shop';
    return () => { document.title = previous; };
  }, [detail.product?.name]);

  return <main className="pc-container pc-detail-page"><nav className="pc-breadcrumb" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><Icon name="chevron-right" /><Link to={`${catalogUrl}#product-results`}>Xe đạp</Link><Icon name="chevron-right" /><span aria-current="page">{detail.product?.name ?? 'Chi tiết xe đạp'}</span></nav>
    {detail.loading ? <ProductDetailSkeleton /> : detail.error ? <CustomerState heading="h1" icon={detail.notFound ? 'route' : 'cloud-arrow-down'} title={detail.notFound ? 'Không tìm thấy xe đạp' : 'Chưa thể tải sản phẩm'} message={detail.error} role="alert"><div className="pc-state-actions">{!detail.notFound && <CustomerButton variant="secondary" icon="arrow-rotate-right" onClick={detail.retry}>Thử lại</CustomerButton>}<Link className="pc-button pc-button-primary" to={`${catalogUrl}#product-results`}>Quay lại danh sách<Icon name="arrow-right" /></Link></div></CustomerState>
      : <div key={detail.product.id}><div className="pc-showcase"><ProductGallery product={detail.product} /><ProductInformation product={detail.product} cart={cart} /></div><ProductSpecifications product={detail.product} reviewsEnabled={detail.integrations.reviews} /><RelatedProducts product={detail.product} cart={cart} catalogUrl={catalogUrl} /></div>}
    <CustomerToast toast={cart.toast} onClose={cart.dismissToast} />
  </main>;
}
