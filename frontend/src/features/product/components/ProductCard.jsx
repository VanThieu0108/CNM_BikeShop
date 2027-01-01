import { Link } from 'react-router-dom';
import { formatVnd } from '../../../utils/currency.js';
import { detailDestination } from '../utils/customer.js';
import { productImageSources } from '../utils/productImage.js';
import { CustomerIconButton, CustomerImage, Icon } from './customer/CustomerUI.jsx';

export function ProductCard({ product, catalogUrl = '/products', cart }) {
  const destination = detailDestination(product, catalogUrl);
  const inStock = product.stock_quantity > 0;
  const busy = cart?.busyId === product.id || (inStock && cart?.available && cart.checkingSession);
  const unavailable = !cart?.available;
  const cartLabel = !inStock ? 'Sản phẩm đã hết hàng' : unavailable ? 'Giỏ hàng đang được hoàn thiện' : `Thêm ${product.name} vào giỏ hàng`;
  return <article className="pc-product-card">
    <div className="pc-card-image-wrap"><Link className="pc-card-image-link" to={destination} state={{ catalogUrl }} aria-label={`Xem ${product.name}`}><CustomerImage sources={productImageSources(product)} alt={product.name} /></Link>
      {product.is_featured && <span className="pc-featured"><Icon name="star" />Nổi bật</span>}
      {cart && <span title={cartLabel}><CustomerIconButton className={`pc-card-quick-add ${busy ? 'is-busy' : ''}`} icon={busy ? 'spinner' : 'cart-shopping'} label={busy ? 'Đang xử lý giỏ hàng' : cartLabel} disabled={!inStock || unavailable || busy || cart?.busyId != null} onClick={() => cart?.add(product)} /></span>}
    </div>
    <div className="pc-product-card-body"><span className="pc-product-brand">{product.brand?.name}</span><h3><Link to={destination} state={{ catalogUrl }}>{product.name}</Link></h3><div className="pc-card-bottom"><div><strong className="pc-card-price">{formatVnd(product.price_vnd)}</strong><span className={`pc-stock-label ${inStock ? '' : 'is-empty'}`}>{inStock ? 'Còn hàng' : 'Hết hàng'}</span></div><Link className="pc-icon-button pc-card-detail" to={destination} state={{ catalogUrl }} title={`Chi tiết ${product.name}`} aria-label={`Chi tiết ${product.name}`}><Icon name="arrow-up-right-from-square" /></Link></div></div>
  </article>;
}
