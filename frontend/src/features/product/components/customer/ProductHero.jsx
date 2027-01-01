import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { detailDestination, heroImages, scrollToProducts } from '../../utils/customer.js';
import { imagePresentation, productImageSources } from '../../utils/productImage.js';
import { CustomerButton, CustomerIconButton, CustomerImage, Icon } from './CustomerUI.jsx';

export function ProductHero({ products = [] }) {
  const [failedSlides, setFailedSlides] = useState([]);
  const slides = useMemo(() => {
    const banners = heroImages.filter((slide) => !failedSlides.includes(slide.id));
    if (banners.length) return banners;
    const headlines = [['Chinh phục', 'mọi cung đường.'], ['Bứt phá', 'mọi giới hạn.'], ['Tự do', 'khám phá.']];
    const fromProducts = products.filter((product) => !failedSlides.includes(product.id) && productImageSources(product).length).slice(0, 3);
    return fromProducts.length ? fromProducts.map((product, i) => ({ id: product.id, sources: productImageSources(product), product, title: headlines[i][0], accent: headlines[i][1] }))
      : [{ id: 'placeholder', sources: [], title: headlines[0][0], accent: headlines[0][1] }];
  }, [products, failedSlides]);
  const [position, setPosition] = useState(0);
  const current = position % slides.length;
  const slide = slides[current];
  const move = (delta) => setPosition((old) => (old + delta + slides.length) % slides.length);

  return <section className="pc-hero" aria-label="Khám phá xe đạp" aria-roledescription={slides.length > 1 ? 'trình chiếu' : undefined}
    onKeyDown={(event) => { if (slides.length < 2) return; if (event.key === 'ArrowRight') { event.preventDefault(); move(1); } if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); } }}>
    <div className="pc-container pc-hero-layout">
      <div className="pc-hero-copy" key={`text-${slide.id}`}>
        <span className="pc-eyebrow"><span aria-hidden="true" />Bắt đầu hành trình</span>
        <h1>{slide.title}<br /><em>{slide.accent}</em></h1>
        <div className="pc-hero-actions"><CustomerButton onClick={() => scrollToProducts()}>Khám phá ngay<Icon name="arrow-right" /></CustomerButton><CustomerIconButton className="pc-hero-scroll" icon="arrow-down" label="Cuộn đến danh sách xe đạp" onClick={() => scrollToProducts()} /></div>
        {slides.length > 1 && <div className="pc-hero-pagination" aria-label="Chuyển banner"><div className="pc-hero-progress">{slides.map((item, i) => <button key={item.id} type="button" aria-label={`Banner ${i + 1}`} aria-current={current === i ? 'true' : undefined} onClick={() => setPosition(i)}><span /></button>)}</div><span className="pc-hero-fraction">{String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span></div>}
      </div>
      <div className="pc-hero-art" key={`art-${slide.id}`}>
        <span className="pc-hero-slash" aria-hidden="true" /><span className="pc-hero-orbit" aria-hidden="true" /><span className="pc-hero-circle" aria-hidden="true" /><span className="pc-hero-speed" aria-hidden="true" />
        <span className="pc-hero-visual" style={{ '--hero-bike-aspect': imagePresentation(slide.sources[0]).aspectRatio }}>
          <span className="pc-hero-ground" aria-hidden="true" />
          <CustomerImage sources={slide.sources} alt={slide.product?.name ?? 'Xe đạp thể thao Bike Shop'} eager className="pc-hero-product" onUnavailable={() => setFailedSlides((old) => old.includes(slide.id) ? old : [...old, slide.id])} />
        </span>
        {slide.product && <Link to={detailDestination(slide.product)} className="pc-hero-model"><span>{slide.product.brand?.name}</span><strong>{slide.product.name}</strong><Icon name="arrow-up-right-from-square" /></Link>}
      </div>
    </div>
    {slides.length > 1 && <div className="pc-hero-controls"><CustomerIconButton icon="arrow-left" label="Banner trước" onClick={() => move(-1)} /><CustomerIconButton icon="arrow-right" label="Banner tiếp theo" onClick={() => move(1)} /></div>}
  </section>;
}
