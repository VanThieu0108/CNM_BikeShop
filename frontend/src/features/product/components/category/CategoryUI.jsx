import { useEffect, useId, useRef } from 'react';

export function CategoryIcon({ name, className = '' }) {
  return <i className={`fa-solid fa-${name} cat-icon ${className}`} aria-hidden="true" />;
}

export function CategoryStatus({ active }) {
  return <span className={`cat-status ${active ? 'is-active' : ''}`}><span />{active ? 'Hoạt động' : 'Ngừng hoạt động'}</span>;
}

export function CategorySwitch({ checked, onChange, disabled, id = 'category-status', label = 'Trạng thái hoạt động' }) {
  return <button id={id} type="button" role="switch" aria-checked={checked} aria-label={label}
    className={`cat-switch ${checked ? 'is-on' : ''}`} onClick={() => onChange(!checked)} disabled={disabled}><span /></button>;
}

export function CategoryEmpty({ title, description, icon = 'layer-group', children }) {
  return <div className="cat-empty"><div className="cat-empty-icon"><CategoryIcon name={icon} /></div>
    <h3>{title}</h3>{description && <p>{description}</p>}{children}</div>;
}

export function CategoryModal({ title, children, onCancel, onConfirm, confirmLabel, busy, danger = false, error }) {
  const dialog = useRef(null);
  const cancel = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    element.showModal();
    cancel.current?.focus();
    return () => { element.close(); if (previous?.isConnected) previous.focus(); };
  }, []);

  function trapFocus(event) {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.current.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]')];
    if (!controls.length) { event.preventDefault(); return; }
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  return <dialog ref={dialog} className="cat-modal" aria-labelledby={titleId} aria-describedby={descriptionId}
    onKeyDown={trapFocus}
    onCancel={(event) => { event.preventDefault(); if (!busy) onCancel(); }}>
    <div className="cat-modal-icon"><CategoryIcon name="triangle-exclamation" /></div>
    <h2 id={titleId}>{title}</h2>
    <div id={descriptionId} className="cat-modal-description">{children}</div>
    {error && <p className="cat-error-banner" role="alert">{error}</p>}
    <div className="cat-modal-actions">
      <button ref={cancel} type="button" className="cat-button cat-button-secondary" disabled={busy} onClick={onCancel}>Hủy</button>
      <button type="button" className={`cat-button ${danger ? 'cat-button-danger' : 'cat-button-secondary'}`} disabled={busy} onClick={onConfirm}>
        <CategoryIcon name={busy ? 'spinner' : danger ? 'trash-can' : 'check'} className={busy ? 'fa-spin' : ''} />
        {busy ? 'Đang xử lý…' : confirmLabel}
      </button>
    </div>
  </dialog>;
}

export function CategoryToast({ toast, onClose }) {
  if (!toast) return null;
  return <div key={toast.id} className={`cat-toast ${toast.type === 'error' ? 'is-error' : ''}`} role={toast.type === 'error' ? 'alert' : 'status'}>
    <CategoryIcon name={toast.type === 'error' ? 'circle-exclamation' : 'circle-check'} /><p>{toast.message}</p>
    <button type="button" className="cat-icon-button" aria-label="Đóng thông báo" title="Đóng thông báo" onClick={onClose}><CategoryIcon name="xmark" /></button>
  </div>;
}
