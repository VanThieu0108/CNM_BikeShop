import { useEffect, useId, useRef, useState } from 'react';
import { CategoryIcon } from '../category/CategoryUI.jsx';
import { imagePresentation } from '../../utils/productImage.js';

export function Icon({ name, className = '' }) {
  return <CategoryIcon name={name} className={`pc-icon ${className}`} />;
}

export function CustomerButton({ children, icon, busy, variant = 'primary', type = 'button', className = '', ...props }) {
  return <button {...props} type={type} disabled={props.disabled || busy} className={`pc-button pc-button-${variant} ${className}`}>
    {(icon || busy) && <Icon name={busy ? 'spinner' : icon} className={busy ? 'fa-spin' : ''} />}{children}
  </button>;
}

export function CustomerIconButton({ label, icon, className = '', ...props }) {
  return <button {...props} type="button" title={label} aria-label={label} className={`pc-icon-button ${className}`}><Icon name={icon} /></button>;
}

export function CustomerImage({ sources = [], alt = '', eager = false, className = '', onUnavailable }) {
  const candidates = [...new Set(sources.filter(Boolean))];
  return <ImageSource key={JSON.stringify(candidates)} sources={candidates} alt={alt} eager={eager} className={className} onUnavailable={onUnavailable} />;
}

function ImageSource({ sources, alt, eager, className, onUnavailable }) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const src = sources[index];
  const presentation = imagePresentation(src);
  return <span className={`pc-image ${className} ${loaded ? 'is-loaded' : ''}`} data-image-kind={presentation.kind} style={presentation.canvasStyle}>
    {!loaded && <span className="pc-image-placeholder" role="img" aria-label={`${alt || 'Sản phẩm'}: ${src ? 'đang tải ảnh' : 'chưa có hình ảnh'}`}><Icon name="image" /><span>{src ? 'Đang tải hình ảnh…' : 'Hình ảnh đang cập nhật'}</span></span>}
    {src && <span className="pc-image-canvas"><img key={src} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async"
      onLoad={() => setLoaded(true)} onError={() => { setLoaded(false); setIndex((value) => value === index ? value + 1 : value); if (index === sources.length - 1) onUnavailable?.(); }} /></span>}
  </span>;
}

export function CustomerState({ title, message, icon = 'magnifying-glass', children, role, heading = 'h3' }) {
  const Heading = heading;
  return <div className="pc-state" role={role}><span className="pc-state-icon"><Icon name={icon} /></span><Heading>{title}</Heading>{message && <p>{message}</p>}{children}</div>;
}

export function ProductGridSkeleton({ count = 6 }) {
  return <div className="pc-product-grid" role="status" aria-label="Đang tải xe đạp">{Array.from({ length: count }, (_, i) => <div className="pc-card-skeleton" key={i}><span className="pc-skeleton pc-skeleton-photo" /><span className="pc-skeleton pc-skeleton-label" /><span className="pc-skeleton pc-skeleton-name" /><span className="pc-skeleton pc-skeleton-price" /></div>)}</div>;
}

export function ProductDetailSkeleton() {
  return <div className="pc-showcase pc-showcase-skeleton" role="status" aria-label="Đang tải chi tiết xe đạp"><span className="pc-skeleton pc-skeleton-showcase" /><div className="pc-skeleton-information">{Array.from({ length: 6 }, (_, i) => <span key={i} className="pc-skeleton" />)}</div></div>;
}

export function CustomerOverlay({ title, className = '', children, onClose, onKeyDown, header = true }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.showModal();
    return () => { element.close(); document.body.style.overflow = overflow; if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <dialog ref={dialog} className={`pc-overlay ${className}`} aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}
    onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="pc-overlay-inner">{header ? <header className="pc-overlay-heading"><h2 id={titleId}>{title}</h2><CustomerIconButton icon="xmark" label="Đóng" onClick={onClose} /></header> : <h2 id={titleId} className="sr-only">{title}</h2>}{children}</div>
  </dialog>;
}

export function CustomerToast({ toast, onClose }) {
  if (!toast) return null;
  return <div className={`pc-toast ${toast.type === 'error' ? 'is-error' : ''}`} role={toast.type === 'error' ? 'alert' : 'status'} key={toast.id}>
    <Icon name={toast.type === 'error' ? 'circle-exclamation' : 'circle-check'} /><p>{toast.message}</p><CustomerIconButton icon="xmark" label="Đóng thông báo" onClick={onClose} />
  </div>;
}
