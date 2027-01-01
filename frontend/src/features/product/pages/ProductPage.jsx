import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useCustomerCatalog } from '../customerHooks.js';
import { focusProductSearch, scrollToProducts } from '../utils/customer.js';
import { useProductDiscovery } from '../components/customer/ProductCustomerProvider.jsx';
import { ProductHero } from '../components/customer/ProductHero.jsx';
import { CategoryBentoGrid } from '../components/customer/CategoryBentoGrid.jsx';
import { FilterChips, ProductToolbar } from '../components/customer/ProductToolbar.jsx';
import { ProductFilter, ProductFilterDrawer } from '../components/customer/ProductFilter.jsx';
import { ProductGrid } from '../components/customer/ProductGrid.jsx';
import { ProductPagination } from '../components/customer/ProductPagination.jsx';
import { CustomerButton, CustomerState } from '../components/customer/CustomerUI.jsx';

export function ProductPage() {
  const catalog = useCustomerCatalog();
  const discovery = useProductDiscovery();
  const location = useLocation();
  const [drawerGroup, setDrawerGroup] = useState(null);
  const catalogUrl = `${location.pathname}${location.search}`;
  const allDisconnected = catalog.connectionError && discovery.categoryConnectionError && discovery.brandConnectionError;
  const filterCount = catalog.query.category_ids.length + catalog.query.brand_ids.length + Number(Boolean(catalog.query.price_min || catalog.query.price_max)) + Number(catalog.query.stock !== 'all') + Number(catalog.query.is_featured !== '');
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (location.hash === '#product-search') { focusProductSearch(); return; }
      if (location.hash === '#product-results') { scrollToProducts('instant'); return; }
      const field = { '#product-categories': 'category_ids', '#product-brands': 'brand_ids' }[location.hash];
      if (!field || allDisconnected) return;
      if (window.matchMedia('(max-width: 1100px)').matches) { setDrawerGroup(field); return; }
      const group = document.getElementById(`customer-filter-${field}`);
      if (group) { group.open = true; group.scrollIntoView({ block: 'start', behavior: 'instant' }); group.querySelector('summary')?.focus({ preventScroll: true }); }
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash, location.key, allDisconnected]);
  function changePage(patch) { catalog.change(patch); scrollToProducts(); }
  function selectCategory(id) { catalog.change({ category_ids: [String(id)] }); scrollToProducts(); }
  function retryAll() { catalog.retry(); discovery.retry(); }

  return <main className="pc-customer-main">
    {!allDisconnected && <><ProductHero products={catalog.result?.data ?? []} />
      {!discovery.categoryError && <CategoryBentoGrid categories={discovery.categories} loading={discovery.categoriesLoading} onSelect={selectCategory} selected={catalog.query.category_ids} />}</>}
    <section className={`pc-container pc-catalog ${allDisconnected ? 'pc-catalog-unavailable' : ''}`} id="product-results" aria-labelledby="customer-products-title">
      <ProductToolbar catalog={catalog} filterCount={filterCount} filtersAvailable={!allDisconnected} onOpenFilters={() => setDrawerGroup('')} />
      {allDisconnected ? <div aria-busy={catalog.loading || discovery.loading}><CustomerState title="Chưa thể tải dữ liệu" icon="cloud-arrow-down" message={catalog.error || discovery.categoryError || discovery.brandError || 'Đang kết nối lại máy chủ…'} role="alert"><CustomerButton variant="secondary" icon="arrow-rotate-right" busy={catalog.loading || discovery.loading} onClick={retryAll}>Thử lại</CustomerButton></CustomerState></div>
        : <><FilterChips catalog={catalog} categories={discovery.categories} brands={discovery.brands} />
          <div className="pc-catalog-layout"><aside className="pc-filter-sidebar" aria-label="Lọc xe đạp"><ProductFilter catalog={catalog} discovery={discovery} /></aside><div className="pc-results" aria-busy={catalog.loading}>
            <ProductGrid catalog={catalog} catalogUrl={catalogUrl} />
            {!catalog.error && <ProductPagination meta={catalog.result?.meta} loading={catalog.loading} onChange={changePage} />}
          </div></div></>}
    </section>
    {drawerGroup !== null && !allDisconnected && <ProductFilterDrawer catalog={catalog} discovery={discovery} initialGroup={drawerGroup} onClose={() => setDrawerGroup(null)} />}
  </main>;
}
