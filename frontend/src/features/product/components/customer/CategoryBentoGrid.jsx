import { categoryImageSources } from '../../utils/productImage.js';
import { CustomerButton, CustomerImage, Icon } from './CustomerUI.jsx';

export function CategoryBentoGrid({ categories, loading, error, onRetry, onSelect, selected }) {
  if (!loading && !categories.length && !error) return null;
  const many = categories.length > 4;
  return <section className="pc-container pc-category-section" aria-labelledby="customer-categories-title">
    <div className="pc-section-heading"><h2 id="customer-categories-title">Khám phá danh mục<span className="pc-title-dot" aria-hidden="true" /></h2>{!!categories.length && <span>{categories.length} danh mục</span>}</div>
    {loading ? <div className="pc-category-skeleton" aria-label="Đang tải danh mục" role="status"><span className="pc-skeleton" /><span className="pc-skeleton" /></div>
      : error ? <div className="pc-inline-error" role="alert">{error}<CustomerButton variant="text" onClick={onRetry}>Thử lại</CustomerButton></div>
        : <div className={`pc-bento pc-bento-${many ? `many pc-bento-tail-${(categories.length - 2) % 3}` : categories.length}`}>
          {categories.map((category) => <button key={category.id} type="button" className={`pc-bento-item ${selected.includes(String(category.id)) ? 'is-selected' : ''}`} onClick={() => onSelect(category.id)} aria-pressed={selected.includes(String(category.id))}>
            <CustomerImage sources={categoryImageSources(category)} alt={category.name} className="pc-bento-media" />
            <span className="pc-bento-shape" aria-hidden="true" /><span className="pc-bento-caption"><span><strong>{category.name}</strong>{category.active_products_count != null && <small>{category.active_products_count} xe đạp</small>}</span><span className="pc-bento-arrow"><Icon name="arrow-up-right-from-square" /></span></span>
          </button>)}
        </div>}
  </section>;
}
