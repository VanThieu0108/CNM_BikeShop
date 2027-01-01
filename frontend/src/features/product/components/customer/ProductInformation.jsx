import { useId, useState } from 'react';
import { formatVnd } from '../../../../utils/currency.js';
import { specificationEntries } from '../../utils/customer.js';
import { CustomerButton, CustomerIconButton, Icon } from './CustomerUI.jsx';

export function QuantitySelector({ quantity, onChange, stock, error, disabled = false }) {
  const id = useId();
  const unavailable = stock < 1;
  const numeric = /^\d+$/.test(quantity) ? Number(quantity) : 1;
  function step(delta) { onChange(String(Math.min(stock, Math.max(1, numeric + delta)))); }
  return <div className="pc-quantity-field"><label htmlFor={id}>Số lượng</label><div className="pc-quantity-control">
    <CustomerIconButton icon="minus" label="Giảm số lượng" disabled={disabled || unavailable || numeric <= 1} onClick={() => step(-1)} />
    <input id={id} type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={10} value={unavailable ? '0' : quantity} disabled={disabled || unavailable} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => { const value = event.target.value.trim(); if (/^\d*$/.test(value)) onChange(value); }} />
    <CustomerIconButton icon="plus" label="Tăng số lượng" disabled={disabled || unavailable || numeric >= stock} onClick={() => step(1)} />
  </div>{error && <span id={`${id}-error`} className="pc-field-error" role="alert">{error}</span>}</div>;
}

export function ProductInformation({ product, cart }) {
  const inStock = product.stock_quantity > 0;
  const entries = specificationEntries(product.specifications).slice(0, 3);
  const icons = ['draw-polygon', 'gears', 'circle-notch'];

  return <section className="pc-product-information" aria-labelledby="customer-product-name">
    {product.brand?.name && <p className="pc-detail-brand">{product.brand.name}</p>}
    <h1 id="customer-product-name">{product.name}</h1><p className="pc-detail-sku">SKU: {product.sku}</p>
    <strong className="pc-detail-price">{formatVnd(product.price_vnd)}</strong>
    <div className={`pc-availability ${inStock ? '' : 'is-empty'}`}><span aria-hidden="true" />{inStock ? 'Còn hàng' : 'Hết hàng'}{inStock && <small>{product.stock_quantity} xe trong kho</small>}</div>
    {product.description && <p className="pc-short-description">{product.description}</p>}
    {entries.length > 0 && <dl className="pc-highlight-specs">{entries.map((entry, index) => <div key={`${entry.name}-${index}`}><Icon name={icons[index]} /><dt>{entry.name}</dt><dd>{entry.value}</dd></div>)}</dl>}
    {cart && <ProductPurchaseForm product={product} cart={cart} />}
  </section>;
}

// Có thể nối lại Order bằng cách truyền cart từ useCustomerCart.
function ProductPurchaseForm({ product, cart }) {
  const [quantity, setQuantity] = useState(product.stock_quantity > 0 ? '1' : '0');
  const [touched, setTouched] = useState(false);
  const inStock = product.stock_quantity > 0;
  let quantityError = '';
  if (inStock && (!/^[1-9]\d*$/.test(quantity) || !Number.isSafeInteger(Number(quantity)))) quantityError = 'Số lượng phải là số nguyên từ 1 trở lên.';
  else if (inStock && Number(quantity) > product.stock_quantity) quantityError = `Tối đa ${product.stock_quantity} sản phẩm trong kho.`;
  const busy = cart.busyId === product.id || (inStock && cart.available && cart.checkingSession);
  function submit(event) { event.preventDefault(); setTouched(true); if (inStock && !quantityError) void cart.add(product, Number(quantity)); }

  return <form className="pc-purchase-form" noValidate onSubmit={submit}><QuantitySelector quantity={quantity} stock={product.stock_quantity} disabled={cart.busyId != null} error={touched ? quantityError : ''} onChange={(value) => { setQuantity(value); setTouched(true); }} />
      <CustomerButton type="submit" className="pc-add-to-cart" icon="cart-shopping" busy={busy} disabled={!inStock || !cart.available || !!quantityError || cart.busyId != null} title={!cart.available ? 'Giỏ hàng đang được hoàn thiện' : undefined}>{inStock ? 'Thêm vào giỏ hàng' : 'Hết hàng'}</CustomerButton>
      {!cart.available && <p className="pc-purchase-notice"><Icon name="circle-info" />Giỏ hàng đang được hoàn thiện.</p>}
  </form>;
}
