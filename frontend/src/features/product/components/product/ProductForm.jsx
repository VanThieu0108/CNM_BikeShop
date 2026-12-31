import { Link } from 'react-router-dom';
import { useProductForm } from '../../productFormHook.js';
import { formatVnd } from '../../../../utils/currency.js';
import { AdminImage, Button, ErrorState, Field, Icon, PageHeader, Skeleton, StatusBadge, Switch, Toast, UnsavedGuard } from '../shared/AdminUI.jsx';
import { SpecificationEditor } from './SpecificationEditor.jsx';
import { ProductImageGallery } from './ProductImageGallery.jsx';

const integerFormat = new Intl.NumberFormat('vi-VN');

export function ProductForm({ product }) {
  const model = useProductForm(product);
  const { values, errors, busy } = model;
  const editing = !!product;
  const field = (name) => ({ name, value: values[name], error: errors[name], onChange: (e) => model.change(name, e.target.value) });
  const disabled = busy || model.options.loading || !!model.options.error;
  const primaryImage = model.images.find((image) => image.key === model.primary);
  const brand = model.options.brands.find((item) => String(item.id) === values.brand_id);
  const tabs = [['general', 'Thông tin chung'], ['pricing', 'Giá và tồn kho'], ['images', 'Hình ảnh'], ['specs', 'Thông số kỹ thuật']];

  const settings = <div className="pm-form-stack">
    <Field label="Trạng thái" {...field('status')}><option value="draft">Bản nháp</option><option value="active">Đang bán</option><option value="inactive">Ngừng bán</option></Field>
    <div className="pm-check"><Switch id="product-featured" checked={values.is_featured} onChange={(value) => model.change('is_featured', value)} disabled={busy} label="Sản phẩm nổi bật" /><label htmlFor="product-featured">Sản phẩm nổi bật</label></div>
    {errors.is_featured && <p className="cat-field-error">{errors.is_featured[0]}</p>}
  </div>;
  const general = <div className="pm-form-grid">
    <Field label="Tên sản phẩm" required className="pm-full" {...field('name')} />
    <Field label="SKU" required {...field('sku')} />
    <Field label="Slug" required {...field('slug')} spellCheck={false} onChange={(e) => model.changeSlug(e.target.value)} />
    <Field label="Danh mục" {...field('category_id')} disabled={model.options.loading || !!model.options.error}><option value="">Không chọn danh mục</option>{model.options.categories.map((item) => <option key={item.id} value={item.id}>{item.name}{!item.is_active ? ' (ngừng hoạt động)' : ''}</option>)}</Field>
    <Field label="Thương hiệu" {...field('brand_id')} disabled={model.options.loading || !!model.options.error}><option value="">Không chọn thương hiệu</option>{model.options.brands.map((item) => <option key={item.id} value={item.id}>{item.name}{!item.is_active ? ' (ngừng hoạt động)' : ''}</option>)}</Field>
    <Field label="Mô tả" className="pm-full" multiline rows={5} {...field('description')} />
    {editing && <div className="pm-full">{settings}</div>}
  </div>;
  const pricing = <div className="pm-form-grid">
    <Field label="Giá bán (VND)" required name="price_vnd" inputMode="numeric" value={/^\d+$/.test(values.price_vnd) ? integerFormat.format(Number(values.price_vnd)) : values.price_vnd} error={errors.price_vnd} onChange={(e) => model.change('price_vnd', e.target.value.replace(/\./g, '').replace(/\s/g, ''))} />
    <Field label="Số lượng tồn kho" required type="number" min="0" step="1" max="4294967295" {...field('stock_quantity')} />
    {editing && <p className="pm-hint pm-full">Tồn kho khi tải sản phẩm: {model.originalStock}.</p>}
    {model.stockConflict !== null && <div className="cat-error-banner pm-full" role="alert">Tồn kho hiện tại: <strong>{model.stockConflict}</strong>.<div className="pm-actions"><Button variant="secondary" onClick={model.acceptStock}>Dùng tồn kho mới</Button></div></div>}
  </div>;
  const gallery = <ProductImageGallery images={model.images} primary={model.primary} onChange={model.changeImages} onPrimary={model.setPrimary} onAdd={model.addImages} error={errors.images} configuration={model.options.configuration} disabled={busy} />;
  const specifications = <SpecificationEditor rows={model.specs} onChange={model.setSpecs} errors={errors} />;
  function section(title, icon, children) { return <section className="pm-panel pm-panel-body"><h2 className="pm-section-title"><Icon name={icon} />{title}</h2>{children}</section>; }

  return <div className="pm-page"><UnsavedGuard dirty={model.dirty} busy={busy} allowLeave={model.allowLeave} />
    <PageHeader title={editing ? product.name : 'Thêm sản phẩm'} back={model.returnTo} badge={editing && <StatusBadge status={product.status} />}>
      <Link to={model.returnTo} className={`cat-button cat-button-secondary ${busy ? 'pm-disabled-link' : ''}`} aria-disabled={busy} onClick={(e) => { if (busy) e.preventDefault(); }}>Hủy</Link>
      {!editing && <Button variant="secondary" icon="floppy-disk" disabled={disabled} busy={busy} onClick={() => model.save('draft')}>Lưu nháp</Button>}
      <Button icon={editing ? 'floppy-disk' : 'check'} disabled={disabled} busy={busy} onClick={() => model.save(editing ? undefined : 'active')}>{editing ? 'Lưu thay đổi' : 'Đăng bán'}</Button>
    </PageHeader>
    {model.error && <p role="alert" className="cat-error-banner pm-form-error">{model.error}</p>}
    {model.options.error && <ErrorState message={model.options.error} retry={model.options.retry} />}
    {editing && <section className="pm-panel pm-overview" aria-label="Tóm tắt sản phẩm"><AdminImage src={(product.images.find((image) => image.is_primary) ?? product.images[0])?.image_url} slug={product.slug} name={product.name} /><dl><div><dt>SKU</dt><dd>{product.sku}</dd></div><div><dt>Giá bán</dt><dd className="pm-price">{formatVnd(product.price_vnd)}</dd></div><div><dt>Tồn kho</dt><dd className={product.stock_quantity === 0 ? 'pm-stock-unavailable' : 'pm-stock-available'}>{product.stock_quantity}</dd></div></dl></section>}
    {model.options.loading ? <Skeleton count={2} /> : <form ref={model.form} noValidate onSubmit={(e) => { e.preventDefault(); model.save(editing ? undefined : values.status); }}>
      <fieldset className="pm-fieldset" disabled={busy}>
        {editing ? <section className="pm-panel"><div className="pm-tabs-row"><div className="pm-tabs" role="tablist" aria-label="Chỉnh sửa sản phẩm" onKeyDown={(e) => {
          const buttons = [...e.currentTarget.querySelectorAll('[role="tab"]')]; const i = buttons.indexOf(document.activeElement);
          const next = ({ ArrowRight: (i + 1) % buttons.length, ArrowLeft: (i - 1 + buttons.length) % buttons.length, Home: 0, End: buttons.length - 1 })[e.key];
          if (next !== undefined) { e.preventDefault(); buttons[next].click(); buttons[next].focus(); }
        }}>{tabs.map(([key, label]) => <button key={key} id={`product-tab-${key}`} type="button" role="tab" aria-selected={model.tab === key} aria-controls={`product-panel-${key}`} tabIndex={model.tab === key ? 0 : -1} className={`pm-tab ${model.tab === key ? 'is-current' : ''}`} onClick={() => model.setTab(key)}>{label}</button>)}</div></div>
          <div className="pm-panel-body" id={`product-panel-${model.tab}`} role="tabpanel" aria-labelledby={`product-tab-${model.tab}`}>{({ general, pricing, images: gallery, specs: specifications })[model.tab]}</div>
        </section> : <div className="pm-form-layout"><div className="pm-form-stack">{section('Thông tin sản phẩm', 'bicycle', general)}{section('Giá và tồn kho', 'tags', pricing)}{section('Thông số kỹ thuật', 'sliders', specifications)}</div>
          <aside className="pm-form-stack">{section('Hình ảnh', 'image', gallery)}{section('Thiết lập', 'sliders', settings)}{section('Xem trước', 'eye', <div><AdminImage src={primaryImage?.src} slug={values.slug} name={values.name} large /><div className="pm-preview-info"><p>{brand?.name ?? '—'}</p><h3>{values.name || 'Tên sản phẩm'}</h3><strong>{formatVnd(/^\d+$/.test(values.price_vnd) ? values.price_vnd : 0)}</strong><p className={Number(values.stock_quantity) > 0 ? 'pm-stock-available' : 'pm-stock-unavailable'}>{Number(values.stock_quantity) > 0 ? `Còn ${values.stock_quantity} sản phẩm` : 'Hết hàng'}</p></div></div>)}</aside>
        </div>}
      </fieldset>
    </form>}
    <Toast toast={model.notice.toast} onClose={model.notice.dismissToast} />
  </div>;
}
