import { useMemo, useRef, useState } from 'react';
import { productFallbackSources, productMedia } from '../../utils/productImage.js';
import { CustomerIconButton, CustomerImage, CustomerOverlay, Icon } from './CustomerUI.jsx';

export function ProductGallery({ product }) {
  const original = useMemo(() => productMedia(product), [product]);
  const fallbacks = useMemo(() => productFallbackSources(product), [product]);
  const [failed, setFailed] = useState([]);
  const [selected, setSelected] = useState(original[0]?.id ?? 'illustration');
  const [lightbox, setLightbox] = useState(false);
  const touch = useRef(null);
  const lastSwipe = useRef(0);
  const available = original.filter((image) => !failed.includes(image.src));
  const fallback = fallbacks.find((src) => !failed.includes(src));
  const images = available.length ? available : fallback ? [{ id: 'illustration', src: fallback, alt: product.name }] : [];
  const position = Math.max(0, images.findIndex((image) => image.id === selected));
  const current = images[position];
  function move(delta) { if (images.length > 1) setSelected(images[(position + delta + images.length) % images.length].id); }
  function unavailable(src) { setFailed((old) => old.includes(src) ? old : [...old, src]); }
  const gestures = {
    onTouchStart: (event) => { const point = event.touches[0]; touch.current = point ? { x: point.clientX, y: point.clientY } : null; },
    onTouchEnd: (event) => {
      const point = event.changedTouches[0];
      if (!point || !touch.current || images.length < 2) return;
      const dx = point.clientX - touch.current.x;
      const dy = point.clientY - touch.current.y;
      touch.current = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) + 16) { lastSwipe.current = Date.now(); move(dx < 0 ? 1 : -1); }
    },
  };
  function keys(event) {
    if (lightbox) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
  }

  return <div className="pc-gallery" onKeyDown={keys}>
    <div className="pc-gallery-stage" {...gestures}>
      <span className="pc-gallery-circle" aria-hidden="true" /><span className="pc-gallery-orbit" aria-hidden="true" />
      <button type="button" className="pc-gallery-zoom" disabled={!current} onClick={() => { if (Date.now() - lastSwipe.current > 350) setLightbox(true); }} aria-label={current ? `Phóng to ảnh ${product.name}` : 'Chưa có hình ảnh sản phẩm'}>
        <CustomerImage sources={current ? [current.src] : []} alt={current?.alt ?? product.name} eager onUnavailable={current ? () => unavailable(current.src) : undefined} />
      </button>
      {current && <span className="pc-gallery-zoom-hint" aria-hidden="true"><Icon name="expand" /></span>}
      {images.length > 1 && <><CustomerIconButton className="pc-gallery-previous" icon="arrow-left" label="Ảnh trước" onClick={() => move(-1)} /><CustomerIconButton className="pc-gallery-next" icon="arrow-right" label="Ảnh tiếp theo" onClick={() => move(1)} /><span className="pc-gallery-counter" aria-live="polite">{String(position + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</span></>}
    </div>
    {images.length > 1 && <div className="pc-gallery-thumbnails" aria-label="Chọn ảnh sản phẩm">{images.map((image, index) => <button key={image.id} type="button" className={`pc-gallery-thumbnail ${image.id === current?.id ? 'is-current' : ''}`} aria-label={`Xem ảnh ${index + 1} của ${product.name}`} aria-pressed={image.id === current?.id} onClick={() => setSelected(image.id)}><CustomerImage sources={[image.src]} alt={image.alt} onUnavailable={() => unavailable(image.src)} /></button>)}</div>}
    {lightbox && current && <ProductLightbox product={product} images={images} position={position} onMove={move} onClose={() => setLightbox(false)} gestures={gestures} canZoom={() => Date.now() - lastSwipe.current > 350} onUnavailable={unavailable} />}
  </div>;
}

function ProductLightbox({ product, images, position, onMove, onClose, gestures, canZoom, onUnavailable }) {
  const [zoomed, setZoomed] = useState(false);
  const current = images[position];
  function move(delta) { setZoomed(false); onMove(delta); }
  return <CustomerOverlay title={`Hình ảnh ${product.name}`} onClose={onClose} className="pc-lightbox" header={false} onKeyDown={(event) => {
    if (images.length < 2) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); event.stopPropagation(); move(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); event.stopPropagation(); move(-1); }
  }}>
    <div className="pc-lightbox-toolbar"><div><strong>{product.name}</strong><span aria-live="polite">{position + 1} / {images.length}</span></div><div className="pc-lightbox-actions"><CustomerIconButton label={zoomed ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'} icon={zoomed ? 'magnifying-glass-minus' : 'magnifying-glass-plus'} aria-pressed={zoomed} onClick={() => setZoomed((old) => !old)} /><CustomerIconButton icon="xmark" label="Đóng ảnh phóng to" onClick={onClose} /></div></div>
    <div className="pc-lightbox-canvas" {...(zoomed ? {} : gestures)}>
      {images.length > 1 && <CustomerIconButton label="Ảnh trước trong chế độ phóng to" icon="arrow-left" onClick={() => move(-1)} />}
      <button type="button" className={`pc-lightbox-photo ${zoomed ? 'is-zoomed' : ''}`} aria-label={zoomed ? 'Thu nhỏ hình ảnh' : 'Phóng to hình ảnh'} onClick={() => { if (canZoom()) setZoomed((old) => !old); }}><CustomerImage sources={[current.src]} alt={current.alt} eager onUnavailable={() => onUnavailable(current.src)} /></button>
      {images.length > 1 && <CustomerIconButton label="Ảnh tiếp theo trong chế độ phóng to" icon="arrow-right" onClick={() => move(1)} />}
    </div>
  </CustomerOverlay>;
}
