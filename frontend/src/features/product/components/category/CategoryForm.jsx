import { useEffect, useRef, useState } from 'react';
import { categoryError, categoryFormData, categorySlug, validateCategory, validCategoryParents } from '../../utils/category.js';
import { CategoryImage } from './CategoryImage.jsx';
import { CategoryIcon, CategorySwitch } from './CategoryUI.jsx';

export function CategoryForm({ category, mode, options, optionsLoading, optionsError, busy, onSave, onCancel, onDirty, onRetry }) {
  const [initial] = useState(() => categoryFormData(mode === 'edit' ? category : null));
  const [values, setValues] = useState(initial);
  const [slugEdited, setSlugEdited] = useState(mode === 'edit');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const form = useRef(null);
  const name = useRef(null);
  const submitting = useRef(false);
  const categoryId = mode === 'edit' ? category.id : null;
  const parents = validCategoryParents(options, categoryId);
  const isDirty = JSON.stringify(values) !== JSON.stringify(initial);

  useEffect(() => { name.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { onDirty(isDirty); }, [isDirty, onDirty]);

  function change(field, value) {
    setValues((previous) => ({ ...previous, [field]: value, ...(field === 'name' && !slugEdited ? { slug: categorySlug(value) } : {}) }));
    setErrors((previous) => ({ ...previous, [field]: undefined, ...(field === 'name' && !slugEdited ? { slug: undefined } : {}) }));
    setError('');
  }

  function focusError(fields) {
    requestAnimationFrame(() => form.current?.querySelector(`[name="${Object.keys(fields)[0]}"]`)?.focus());
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting.current || busy || optionsLoading || optionsError) return;
    const validation = validateCategory(values, options, categoryId);
    setErrors(validation);
    setError('');
    if (Object.keys(validation).length) { focusError(validation); return; }
    submitting.current = true;
    try {
      await onSave({ ...values, name: values.name.trim(), slug: values.slug.trim(), parent_id: values.parent_id ? Number(values.parent_id) : null, description: values.description.trim() || null });
    } catch (requestError) {
      setErrors(requestError.validationErrors ?? {});
      setError(categoryError(requestError));
      focusError(requestError.validationErrors ?? {});
    } finally { submitting.current = false; }
  }

  const errorAttributes = (field) => ({ 'aria-invalid': Boolean(errors[field]), 'aria-describedby': errors[field] ? `category-${field}-error` : undefined });
  const fieldError = (field) => errors[field] && <span id={`category-${field}-error`} className="cat-field-error">{errors[field][0]}</span>;

  return <form className="cat-form cat-panel-transition" ref={form} onSubmit={submit} noValidate>
    <div className="cat-form-scroll">
    <div className="cat-form-preview"><CategoryImage slug={values.slug} name={values.name} /><div><strong>Ảnh theo đường dẫn</strong><p>Ảnh tự động hiển thị khi có tệp tương ứng.</p></div></div>
    <fieldset disabled={busy} className="cat-form-fields">
      <label className="cat-field" htmlFor="category-name">Tên danh mục <span className="cat-required">*</span>
        <input ref={name} id="category-name" name="name" autoComplete="off" placeholder="Ví dụ: Xe đạp địa hình" value={values.name} onChange={(event) => change('name', event.target.value)} required {...errorAttributes('name')} />
        {fieldError('name')}
      </label>
      <label className="cat-field" htmlFor="category-slug">Đường dẫn (slug) <span className="cat-required">*</span>
        <input id="category-slug" name="slug" autoComplete="off" spellCheck={false} placeholder="xe-dap-dia-hinh" value={values.slug} onChange={(event) => { setSlugEdited(true); change('slug', event.target.value); }} required {...errorAttributes('slug')} />
        {fieldError('slug') || <span className="cat-field-hint">Tự tạo từ tên; bạn có thể chỉnh sửa đường dẫn.</span>}
      </label>
      <label className="cat-field" htmlFor="category-parent">Danh mục cha
        <select id="category-parent" name="parent_id" value={values.parent_id} disabled={busy || optionsLoading || Boolean(optionsError)} onChange={(event) => change('parent_id', event.target.value)} {...errorAttributes('parent_id')}>
          <option value="">{optionsLoading ? 'Đang tải danh mục cha…' : 'Không có — Danh mục gốc'}</option>
          {parents.map((item) => <option value={item.id} key={item.id}>{item.name}{!item.is_active ? ' (ngừng hoạt động)' : ''}</option>)}
        </select>
        {fieldError('parent_id')}
      </label>
      {optionsError && <div className="cat-error-banner" role="alert">{optionsError} <button type="button" className="cat-text-button" onClick={onRetry}>Thử lại</button></div>}
      <label className="cat-field" htmlFor="category-description">Mô tả <span className="cat-optional">(không bắt buộc)</span>
        <textarea id="category-description" name="description" placeholder="Đặc điểm và các dòng xe thuộc danh mục…" rows={4} value={values.description} onChange={(event) => change('description', event.target.value)} {...errorAttributes('description')} />
        {fieldError('description')}
      </label>
      <div className="cat-status-control"><div><label htmlFor="form-category-status">Trạng thái hoạt động</label><p>{values.is_active ? 'Hiển thị danh mục tại cửa hàng.' : 'Ẩn danh mục tại cửa hàng.'}</p></div>
        <CategorySwitch id="form-category-status" checked={values.is_active} onChange={(value) => change('is_active', value)} disabled={busy} />
      </div>
      {fieldError('is_active')}
    </fieldset>
    {error && <p role="alert" className="cat-error-banner">{error}</p>}
    </div>
    <div className="cat-form-actions"><button type="button" className="cat-button cat-button-secondary" onClick={onCancel} disabled={busy}>Hủy</button>
      <button type="submit" className="cat-button cat-button-primary" disabled={busy || optionsLoading || Boolean(optionsError)}><CategoryIcon name={busy ? 'spinner' : 'floppy-disk'} className={busy ? 'fa-spin' : ''} />{busy ? 'Đang lưu…' : mode === 'create' ? 'Lưu danh mục' : 'Lưu thay đổi'}</button>
    </div>
  </form>;
}
