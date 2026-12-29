import { useRef, useState } from 'react';
import { AdminImage, ConfirmModal, Icon, IconButton } from '../shared/AdminUI.jsx';

export function ProductImageGallery({ images, primary, onChange, onPrimary, onAdd, error, configuration, disabled }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [enlarged, setEnlarged] = useState(null);
  const [remove, setRemove] = useState(null);
  const max = configuration?.max_images ?? 8;
  function move(index, delta) { const next = [...images]; [next[index], next[index + delta]] = [next[index + delta], next[index]]; onChange(next); }
  function drop(event) { event.preventDefault(); setDragging(false); if (!disabled) onAdd(Array.from(event.dataTransfer.files)); }
  return <div>
    <input ref={input} type="file" className="sr-only" accept="image/webp,image/jpeg,image/png,.webp,.jpg,.jpeg,.png" multiple aria-label="Chọn hình ảnh sản phẩm" disabled={disabled || images.length >= max} onChange={(event) => { onAdd(Array.from(event.target.files)); event.target.value = ''; }} />
    <button type="button" className={`pm-dropzone ${dragging ? 'is-dragging' : ''}`} disabled={disabled || images.length >= max} onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
      <Icon name="cloud-arrow-up" /><span>Kéo thả hoặc chọn ảnh</span><small>WebP, JPG, PNG · Tối đa {max} ảnh, {(configuration?.max_image_size_kb ?? 5120) / 1024} MB/ảnh</small>
    </button>
    {error && <p className="cat-field-error" role="alert">{Array.isArray(error) ? error[0] : error}</p>}
    <div className="pm-gallery">{images.map((image, index) => <div key={image.key} className={`pm-gallery-item ${primary === image.key ? 'is-primary' : ''}`}>
      <button type="button" className="pm-gallery-image" aria-label={`Xem ảnh ${index + 1}`} onClick={() => setEnlarged(image)}><AdminImage src={image.src} name={image.name || `Ảnh ${index + 1}`} /></button>
      <div className="pm-gallery-actions"><IconButton label={`Chọn ảnh ${index + 1} làm đại diện`} icon="star" aria-pressed={primary === image.key} className={primary === image.key ? 'is-current' : ''} disabled={disabled} onClick={() => onPrimary(image.key)} />
        <IconButton label={`Đưa ảnh ${index + 1} sang trái`} icon="chevron-left" disabled={disabled || index === 0} onClick={() => move(index, -1)} />
        <IconButton label={`Đưa ảnh ${index + 1} sang phải`} icon="chevron-right" disabled={disabled || index === images.length - 1} onClick={() => move(index, 1)} />
        <IconButton label={`Xóa ảnh ${index + 1}`} icon="trash-can" disabled={disabled} onClick={() => image.id ? setRemove(image) : onChange(images.filter((item) => item.key !== image.key))} /></div>
    </div>)}</div>
    {remove && <ConfirmModal title="Xóa hình ảnh?" confirmLabel="Bỏ ảnh khỏi sản phẩm" onCancel={() => setRemove(null)} onConfirm={() => { onChange(images.filter((image) => image.key !== remove.key)); setRemove(null); }}><p>Ảnh sẽ được xóa khi bạn lưu thay đổi.</p></ConfirmModal>}
    {enlarged && <ImageLightbox image={enlarged} onClose={() => setEnlarged(null)} />}
  </div>;
}

function ImageLightbox({ image, onClose }) {
  // Dialog dùng chung giữ ESC và focus, ảnh lớn không gây điều hướng khỏi form.
  return <ConfirmModal title="Hình ảnh sản phẩm" confirmLabel="Đóng ảnh" onCancel={onClose} onConfirm={onClose}><img src={image.src} alt={image.name || 'Hình ảnh sản phẩm'} style={{ width: '100%', maxHeight: '60dvh', objectFit: 'contain' }} /></ConfirmModal>;
}
