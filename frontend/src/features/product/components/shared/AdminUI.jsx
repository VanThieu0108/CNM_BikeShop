import { useEffect, useId, useRef, useState } from 'react';
import { Link, useBlocker } from 'react-router-dom';
import { CategoryIcon, CategoryModal, CategoryToast, CategoryEmpty, CategorySwitch } from '../category/CategoryUI.jsx';
import { CategoryPagination } from '../category/CategoryPagination.jsx';

export { CategoryIcon as Icon, CategoryModal as ConfirmModal, CategoryToast as Toast, CategoryEmpty as EmptyState, CategorySwitch as Switch };

export function Button({ children, icon, variant = 'primary', busy = false, className = '', ...props }) {
  return <button type="button" {...props} disabled={busy || props.disabled} className={`cat-button cat-button-${variant} ${className}`}>
    {(busy || icon) && <CategoryIcon name={busy ? 'spinner' : icon} className={busy ? 'fa-spin' : ''} />}{children}
  </button>;
}

export function IconButton({ label, icon, className = '', ...props }) {
  return <button type="button" {...props} title={label} aria-label={label} className={`cat-icon-button ${className}`}><CategoryIcon name={icon} /></button>;
}

export function PageHeader({ title, back, children, badge }) {
  return <header className="pm-header"><div className="pm-heading">{back && <Link to={back} className="cat-icon-button" title="Quay lại sản phẩm" aria-label="Quay lại sản phẩm"><CategoryIcon name="arrow-left" /></Link>}<h1>{title}</h1>{badge}</div><div className="pm-actions">{children}</div></header>;
}

export function Field({ label, error, required, children, ...props }) {
  const id = useId();
  const message = Array.isArray(error) ? error[0] : error;
  const Tag = props.multiline ? 'textarea' : 'input';
  const { multiline, className = '', ...inputProps } = props;
  return <label className={`cat-field ${className}`} htmlFor={id}>{label}{required && <span className="cat-required"> *</span>}
    {children ? <select {...inputProps} id={id} required={required} aria-invalid={!!message} aria-describedby={message ? `${id}-error` : undefined}>{children}</select>
      : <Tag {...inputProps} id={id} required={required} aria-invalid={!!message} aria-describedby={message ? `${id}-error` : undefined} />}
    {message && <span id={`${id}-error`} className="cat-field-error">{message}</span>}
  </label>;
}

export function Search({ value, onChange, placeholder = 'Tìm kiếm tên hoặc slug…' }) {
  return <div className="cat-search"><CategoryIcon name="magnifying-glass" /><input aria-label={placeholder} placeholder={placeholder} value={value} maxLength={255} onChange={(event) => onChange(event.target.value)} />
    {value && <IconButton icon="xmark" label="Xóa từ khóa" onClick={() => onChange('')} />}</div>;
}

export function StatusBadge({ status }) {
  return <span className={`pm-status pm-status-${status}`}>{({ active: 'Đang bán', draft: 'Bản nháp', inactive: 'Ngừng bán' })[status] ?? status}</span>;
}

export function StatusTabs({ value, statistics, onChange, product = false }) {
  const tabs = product ? [['all', 'Tất cả', 'total'], ['active', 'Đang bán', 'active'], ['draft', 'Bản nháp', 'draft'], ['inactive', 'Ngừng bán', 'inactive']] : [['all', 'Tất cả', 'total'], ['active', 'Hoạt động', 'active'], ['inactive', 'Ngừng hoạt động', 'inactive']];
  return <div className="pm-tabs" role="group" aria-label="Lọc trạng thái">{tabs.map(([key, label, count]) => <button key={key} type="button" className={`pm-tab ${key === value ? 'is-current' : ''}`} aria-pressed={key === value} onClick={() => onChange(key)}>{label}<span className="pm-tab-count">{statistics?.[count] ?? '—'}</span></button>)}</div>;
}

export function Pagination({ label = 'bản ghi', ...props }) {
  return <CategoryPagination {...props} label={label} />;
}

export function Skeleton({ count = 4 }) {
  return <div className="pm-skeleton-grid" role="status" aria-label="Đang tải dữ liệu">{Array.from({ length: count }, (_, index) => <div key={index} className="cat-skeleton" />)}</div>;
}

export function ErrorState({ message, retry }) {
  return <CategoryEmpty title="Chưa tải được dữ liệu" description={message} icon="cloud-arrow-down"><Button variant="secondary" icon="arrow-rotate-right" onClick={retry}>Thử lại</Button></CategoryEmpty>;
}

export function Drawer({ title, onClose, children, busy }) {
  const dialog = useRef(null);
  const id = useId();
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.showModal();
    return () => { element.close(); document.body.style.overflow = overflow; if (previous?.isConnected) previous.focus(); };
  }, []);
  return <dialog ref={dialog} className="pm-drawer" aria-labelledby={id} onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="pm-drawer-inner"><header className="pm-drawer-header"><h2 id={id}>{title}</h2><IconButton label="Đóng bảng chi tiết" icon="xmark" onClick={onClose} disabled={busy} /></header><div className="pm-drawer-content">{children}</div></div>
  </dialog>;
}

export function UnsavedGuard({ dirty, busy = false, allowLeave }) {
  const [pendingAction, setPendingAction] = useState(null);
  const released = useRef(false);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => !allowLeave?.current && !released.current && (dirty || busy) && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (!dirty && !busy) return;
    const guard = (event) => { event.preventDefault(); setPendingAction(() => event.detail); };
    window.addEventListener('product-admin:action', guard);
    return () => window.removeEventListener('product-admin:action', guard);
  }, [dirty, busy]);
  useEffect(() => {
    if (!dirty && !busy) return;
    const unload = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', unload);
    return () => window.removeEventListener('beforeunload', unload);
  }, [dirty, busy]);
  return (blocker.state === 'blocked' || pendingAction) && <CategoryModal title={busy ? 'Đang lưu dữ liệu' : 'Bỏ thay đổi chưa lưu?'} confirmLabel="Rời trang" busy={busy} onCancel={() => { setPendingAction(null); if (blocker.state === 'blocked') blocker.reset(); }} onConfirm={() => {
    if (pendingAction) { released.current = true; const action = pendingAction; setPendingAction(null); void action(); }
    else blocker.proceed();
  }}><p>{busy ? 'Vui lòng chờ thao tác hoàn tất.' : 'Các thay đổi chưa lưu sẽ bị bỏ.'}</p></CategoryModal>;
}

const staticFiles = new Set(Object.keys(import.meta.glob('/public/images/{brands,products}/*.{webp,jpg,jpeg,png}')).map((path) => path.replace('/public', '')));
export function AdminImage({ src, slug, kind = 'products', name = '', large = false }) {
  const source = src || ['webp', 'jpg', 'jpeg', 'png'].map((ext) => `/images/${kind}/${slug}.${ext}`).find((path) => staticFiles.has(path));
  return <ImageSource key={source ?? slug} source={source} name={name} large={large} kind={kind} />;
}
function ImageSource({ source, name, large, kind }) {
  const [failed, setFailed] = useState(false);
  const valid = source && /^(https?:\/\/|\/|blob:)/.test(source);
  return <div className={`pm-image ${large ? 'pm-image-large' : ''}`}><CategoryIcon name={kind === 'brands' ? 'tags' : 'bicycle'} />
    {valid && !failed ? <img src={source} alt={name} loading="lazy" onError={() => setFailed(true)} /> : <span className="sr-only">{name ? `${name}: chưa có ảnh` : 'Chưa có ảnh'}</span>}</div>;
}
