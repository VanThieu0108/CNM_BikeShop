import { useEffect, useRef, useState } from 'react';
import { createBrand, getAdminBrand, updateBrand, updateBrandStatus } from '../../api.js';
import { adminError, slugify, validateIdentity } from '../../utils/admin.js';
import { formatDate } from '../../../../utils/date.js';
import { useNotice } from '../../adminHooks.js';
import { CategoryStatus } from '../category/CategoryUI.jsx';
import { AdminImage, Button, ConfirmModal, Drawer, ErrorState, Field, Skeleton, Switch, Toast, UnsavedGuard } from '../shared/AdminUI.jsx';

const emptyBrand = { name: '', slug: '', description: '', is_active: true };

export function BrandDrawer({ target, onClose, onSaved, onDelete, notify }) {
  const [brand, setBrand] = useState(null);
  const [initial, setInitial] = useState(emptyBrand);
  const [values, setValues] = useState(emptyBrand);
  const [mode, setMode] = useState(target.mode);
  const [loading, setLoading] = useState(!!target.id);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [discard, setDiscard] = useState(false);
  const [slugEdited, setSlugEdited] = useState(!!target.id);
  const lock = useRef(false);
  const localNotice = useNotice();
  const dirty = mode !== 'view' && JSON.stringify(initial) !== JSON.stringify(values);
  useEffect(() => {
    if (!target.id) return;
    const controller = new AbortController();
    setLoading(true); setLoadError('');
    getAdminBrand(target.id, controller.signal).then(({ data }) => {
      if (controller.signal.aborted) return;
      const b = data.data;
      const form = { name: b.name, slug: b.slug, description: b.description ?? '', is_active: b.is_active };
      setBrand(b); setInitial(form); setValues(form);
    }).catch((e) => { if (!controller.signal.aborted) setLoadError(adminError(e)); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [target.id, revision]);
  function close() { if (lock.current) return; if (dirty) setDiscard(true); else onClose(); }
  function change(name, value) {
    setValues((old) => ({ ...old, [name]: value, ...(name === 'name' && !slugEdited ? { slug: slugify(value) } : {}) }));
    setErrors((old) => ({ ...old, [name]: undefined })); setError('');
  }
  async function save(event) {
    event.preventDefault();
    if (lock.current) return;
    const validation = validateIdentity(values);
    setErrors(validation);
    if (Object.keys(validation).length) { event.currentTarget.querySelector(`[name="${Object.keys(validation)[0]}"]`)?.focus(); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const payload = { ...values, name: values.name.trim(), slug: values.slug.trim(), description: values.description.trim() || null };
      const { data } = target.id ? await updateBrand(target.id, payload) : await createBrand(payload);
      setInitial(values); notify(data.message); onSaved(); onClose();
    } catch (e) { setErrors(e.validationErrors ?? {}); setError(adminError(e)); localNotice.notify(adminError(e), 'error'); }
    finally { lock.current = false; setBusy(false); }
  }
  async function toggle() {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try { const { data } = await updateBrandStatus(brand.id, !brand.is_active); setBrand(data.data); onSaved(); localNotice.notify(data.message); }
    catch (e) { localNotice.notify(adminError(e), 'error'); }
    finally { lock.current = false; setBusy(false); }
  }
  return <Drawer title={mode === 'create' ? 'Thêm thương hiệu' : mode === 'edit' ? 'Chỉnh sửa thương hiệu' : 'Chi tiết thương hiệu'} onClose={close} busy={busy}>
    <UnsavedGuard dirty={dirty} busy={busy} />
    {loading ? <Skeleton count={1} /> : loadError ? <ErrorState message={loadError} retry={() => setRevision((v) => v + 1)} /> : mode === 'view' ? <div>
      <AdminImage slug={brand.slug} kind="brands" name={brand.name} large />
      <h3 className="pm-section-title" style={{ marginTop: 24 }}>{brand.name}</h3><CategoryStatus active={brand.is_active} />
      <dl className="pm-detail"><div><dt>Đường dẫn</dt><dd>{brand.slug}</dd></div><div><dt>Sản phẩm</dt><dd>{brand.products_count}</dd></div><div><dt>Ngày tạo</dt><dd>{formatDate(brand.created_at)}</dd></div><div><dt>Cập nhật</dt><dd>{formatDate(brand.updated_at)}</dd></div></dl>
      {brand.description && <p className="pm-detail-description">{brand.description}</p>}
      <div className="cat-status-control"><label htmlFor="brand-status-detail">Hoạt động</label><Switch id="brand-status-detail" checked={brand.is_active} onChange={toggle} disabled={busy} /></div>
      <div className="pm-actions" style={{ marginTop: 24 }}><Button icon="pen-to-square" onClick={() => { const v = { name: brand.name, slug: brand.slug, description: brand.description ?? '', is_active: brand.is_active }; setInitial(v); setValues(v); setMode('edit'); }}>Chỉnh sửa</Button><Button variant="danger" icon="trash-can" onClick={() => onDelete(brand)} disabled={busy}>Xóa</Button></div>
    </div> : <form onSubmit={save} noValidate><fieldset className="pm-fieldset pm-form-stack" disabled={busy}>
      <AdminImage slug={values.slug} kind="brands" name={values.name} large />
      <Field label="Tên thương hiệu" name="name" required autoFocus value={values.name} onChange={(e) => change('name', e.target.value)} error={errors.name} />
      <Field label="Slug" name="slug" required value={values.slug} spellCheck={false} onChange={(e) => { setSlugEdited(true); change('slug', e.target.value); }} error={errors.slug} />
      <Field label="Mô tả" name="description" multiline rows={4} value={values.description} onChange={(e) => change('description', e.target.value)} error={errors.description} />
      <div className="pm-check"><Switch id="brand-is-active" checked={values.is_active} onChange={(v) => change('is_active', v)} disabled={busy} /><label htmlFor="brand-is-active">Hoạt động</label></div>
      {errors.is_active && <p className="cat-field-error">{errors.is_active[0]}</p>}
      {error && <p role="alert" className="cat-error-banner">{error}</p>}
      <div className="pm-actions"><Button variant="secondary" onClick={close} disabled={busy}>Hủy</Button><Button type="submit" icon="floppy-disk" busy={busy}>Lưu</Button></div>
    </fieldset></form>}
    {discard && <ConfirmModal title="Bỏ thay đổi chưa lưu?" confirmLabel="Bỏ thay đổi" onCancel={() => setDiscard(false)} onConfirm={onClose}><p>Các thay đổi chưa lưu sẽ bị bỏ.</p></ConfirmModal>}
    <Toast toast={localNotice.toast} onClose={localNotice.dismissToast} />
  </Drawer>;
}
