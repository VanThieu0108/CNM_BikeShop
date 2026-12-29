import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createProduct, updateProduct } from './api.js';
import { useNotice, useProductOptions } from './adminHooks.js';
import { adminError, slugify, validateIdentity } from './utils/admin.js';

function initialValues(product) {
  return {
    name: product?.name ?? '', sku: product?.sku ?? '', slug: product?.slug ?? '',
    category_id: String(product?.category_id ?? ''), brand_id: String(product?.brand_id ?? ''),
    description: product?.description ?? '', price_vnd: product ? String(product.price_vnd) : '',
    stock_quantity: String(product?.stock_quantity ?? 0), status: product?.status ?? 'draft', is_featured: product?.is_featured ?? false,
  };
}
const fingerprint = (values, specs, images, primary) => JSON.stringify({ values, specs: specs.map(({ name, value }) => ({ name, value })), images: images.map((image) => image.key), primary });

export function useProductForm(product) {
  const options = useProductOptions();
  const notice = useNotice();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = /^\/admin\/products(?:\?|$)/.test(location.state?.returnTo ?? '') ? location.state.returnTo : '/admin/products';
  const [values, setValues] = useState(() => initialValues(product));
  const [specs, setSpecs] = useState(() => Object.entries(product?.specifications ?? {}).map(([name, value]) => ({ key: crypto.randomUUID(), name, value: String(value) })));
  const [images, setImages] = useState(() => (product?.images ?? []).map((image) => ({ key: `image:${image.id}`, id: image.id, src: image.image_url, name: image.alt_text || product.name })));
  const [primary, setPrimary] = useState(() => { const image = product?.images.find((item) => item.is_primary) ?? product?.images[0]; return image ? `image:${image.id}` : null; });
  const [originalStock, setOriginalStock] = useState(product?.stock_quantity ?? 0);
  const [stockConflict, setStockConflict] = useState(null);
  const [initial] = useState(() => fingerprint(values, specs, images, primary));
  const [slugEdited, setSlugEdited] = useState(!!product);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('general');
  const form = useRef(null);
  const lock = useRef(false);
  const allowLeave = useRef(false);
  const urls = useRef(new Set());
  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), []);
  const dirty = fingerprint(values, specs, images, primary) !== initial;
  function change(name, value) {
    setValues((old) => ({ ...old, [name]: value, ...(name === 'name' && !slugEdited ? { slug: slugify(value) } : {}) }));
    setErrors((old) => ({ ...old, [name]: undefined })); setError('');
  }
  function changeImages(next) {
    const retained = new Set(next.map((image) => image.key));
    images.forEach((image) => { if (image.file && !retained.has(image.key)) { URL.revokeObjectURL(image.src); urls.current.delete(image.src); } });
    setImages(next);
    if (!retained.has(primary)) setPrimary(next[0]?.key ?? null);
    setErrors((old) => ({ ...old, images: undefined }));
  }
  function addImages(files) {
    const max = options.configuration?.max_images ?? 8;
    const size = (options.configuration?.max_image_size_kb ?? 5120) * 1024;
    let message = '';
    if (images.length + files.length > max) message = `Mỗi sản phẩm tối đa ${max} ảnh.`;
    else if (files.some((file) => !['image/webp', 'image/jpeg', 'image/png'].includes(file.type) || !/\.(webp|jpe?g|png)$/i.test(file.name))) message = 'Chỉ hỗ trợ ảnh WebP, JPG, JPEG hoặc PNG.';
    else if (files.some((file) => file.size > size)) message = `Mỗi ảnh tối đa ${size / 1048576} MB.`;
    if (message) { setErrors((old) => ({ ...old, images: [message] })); notice.notify(message, 'error'); return; }
    const added = files.map((file) => { const src = URL.createObjectURL(file); urls.current.add(src); return { key: crypto.randomUUID(), file, src, name: file.name }; });
    changeImages([...images, ...added]);
  }
  function validate() {
    const result = validateIdentity(values, { product: true });
    if (!/^\d+$/.test(values.price_vnd) || !Number.isSafeInteger(Number(values.price_vnd))) result.price_vnd = ['Giá bán phải là số nguyên VND không âm, trong giới hạn an toàn.'];
    if (!/^\d+$/.test(values.stock_quantity) || Number(values.stock_quantity) > 4294967295) result.stock_quantity = ['Tồn kho phải là số nguyên không âm, tối đa 4.294.967.295.'];
    for (const [name, choices] of [['category_id', options.categories], ['brand_id', options.brands]]) {
      if (values[name] && !choices.some((choice) => String(choice.id) === values[name])) result[name] = ['Lựa chọn không còn tồn tại.'];
    }
    const seen = new Set();
    specs.forEach((row, i) => {
      const name = row.name.trim().toLocaleLowerCase('vi');
      if (!name || row.name.trim().length > 255 || seen.has(name)) result[`spec_name_${i}`] = ['Nhập tên duy nhất, tối đa 255 ký tự.'];
      if (!row.value.trim() || row.value.trim().length > 1000) result[`spec_value_${i}`] = ['Nhập giá trị, tối đa 1.000 ký tự.'];
      seen.add(name);
    });
    if (specs.length > 100) result.specifications = ['Tối đa 100 thông số kỹ thuật.'];
    return result;
  }
  function focusErrors(validation) {
    const name = Object.keys(validation)[0];
    if (name?.startsWith('spec')) setTab('specs');
    else if (['price_vnd', 'stock_quantity', 'stock_original'].includes(name)) setTab('pricing');
    else if (name?.startsWith('image') || name === 'primary_image') setTab('images');
    else setTab('general');
    requestAnimationFrame(() => { const input = form.current?.querySelector(`[name="${name}"]`); (input ?? form.current?.querySelector('[aria-invalid="true"]'))?.focus(); });
  }
  async function save(status) {
    if (lock.current || options.loading || options.error) return;
    const validation = validate(); setErrors(validation); setError('');
    if (Object.keys(validation).length) { focusErrors(validation); return; }
    lock.current = true; setBusy(true);
    try {
      const data = new FormData();
      const payload = { ...values, status: status ?? values.status, name: values.name.trim(), sku: values.sku.trim(), slug: values.slug.trim(), is_featured: values.is_featured ? '1' : '0' };
      if (product && Number(values.stock_quantity) === originalStock) delete payload.stock_quantity;
      else if (product) payload.stock_original = String(originalStock);
      Object.entries(payload).forEach(([key, value]) => data.append(key, value));
      data.append('specifications', JSON.stringify(Object.fromEntries(specs.map((row) => [row.name.trim(), row.value.trim()]))));
      const order = []; let uploaded = 0; let primaryToken = '';
      images.forEach((image) => {
        const token = image.id ? `image:${image.id}` : `upload:${uploaded++}`;
        if (image.file) data.append('images[]', image.file);
        order.push(token); if (image.key === primary) primaryToken = token;
      });
      data.append('image_order', JSON.stringify(order)); data.append('primary_image', primaryToken);
      const { data: response } = product ? await updateProduct(product.id, data) : await createProduct(data);
      allowLeave.current = true;
      navigate(returnTo, { replace: true, state: { notice: response.message } });
    } catch (e) {
      const validation = e.validationErrors ?? {};
      const mapped = { ...validation };
      const imageError = Object.keys(validation).find((key) => key.startsWith('images.') || key.startsWith('image_order') || key === 'primary_image');
      if (imageError) mapped.images = validation[imageError];
      setErrors(mapped); setError(adminError(e)); notice.notify(adminError(e), 'error'); focusErrors(mapped);
      if (e.apiCode === 'STOCK_CONFLICT') setStockConflict(e.response.data.meta.current_stock);
    } finally { lock.current = false; setBusy(false); }
  }
  return { options, notice, values, specs, images, primary, originalStock, stockConflict, errors, error, busy, dirty, tab, form, allowLeave, returnTo,
    change, changeImages, addImages, setPrimary, setSpecs: (rows) => { setSpecs(rows); setErrors((old) => Object.fromEntries(Object.entries(old).filter(([key]) => !key.startsWith('spec')))); },
    changeSlug: (value) => { setSlugEdited(true); change('slug', value); }, setTab, save,
    acceptStock: () => { setOriginalStock(stockConflict); change('stock_quantity', String(stockConflict)); setStockConflict(null); },
  };
}
