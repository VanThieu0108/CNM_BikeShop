import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useCustomerCart, useCustomerCatalog, useCustomerDiscovery } from '../customerHooks.js';
import { scrollToProducts } from '../utils/customer.js';
import { ProductHero } from '../components/customer/ProductHero.jsx';
import { CategoryBentoGrid } from '../components/customer/CategoryBentoGrid.jsx';
import { FilterChips, ProductToolbar } from '../components/customer/ProductToolbar.jsx';
import { ProductFilter, ProductFilterDrawer } from '../components/customer/ProductFilter.jsx';
import { ProductGrid } from '../components/customer/ProductGrid.jsx';
import { ProductPagination } from '../components/customer/ProductPagination.jsx';
import { CustomerToast, Icon } from '../components/customer/CustomerUI.jsx';

export function ProductPage() {
  const catalog = useCustomerCatalog();
  const discovery = useCustomerDiscovery();
  const location = useLocation();
  const cart = useCustomerCart(catalog.result?.meta.integrations?.cart, catalog.retry);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const catalogUrl = `${location.pathname}${location.search}`;
  const filterCount = catalog.query.category_ids.length + catalog.query.brand_ids.length + Number(Boolean(catalog.query.price_min || catalog.query.price_max)) + Number(catalog.query.stock !== 'all') + Number(catalog.query.is_featured !== '');
  useEffect(() => { if (location.hash === '#product-results' && !discovery.loading) requestAnimationFrame(() => scrollToProducts('instant')); }, [location.hash, discovery.loading]);
  function changePage(patch) { catalog.change(patch); scrollToProducts(); }
  function selectCategory(id) { catalog.change({ category_ids: [String(id)] }); scrollToProducts(); }

  return <main className="pc-customer-main">
    <ProductHero products={discovery.heroProducts} />
    <CategoryBentoGrid categories={discovery.categories} loading={discovery.loading} error={discovery.categoryError} onRetry={discovery.retry} onSelect={selectCategory} selected={catalog.query.category_ids} />
    <section className="pc-container pc-catalog" id="product-results" aria-labelledby="customer-products-title">
      <ProductToolbar catalog={catalog} filterCount={filterCount} onOpenFilters={() => setDrawerOpen(true)} />
      <FilterChips catalog={catalog} categories={discovery.categories} brands={discovery.brands} />
      <div className="pc-catalog-layout"><aside className="pc-filter-sidebar" aria-label="Lọc xe đạp"><ProductFilter catalog={catalog} discovery={discovery} /></aside><div className="pc-results" aria-busy={catalog.loading}>
        {!catalog.loading && catalog.result && !cart.available && <p className="pc-cart-notice"><Icon name="circle-info" />Giỏ hàng đang được hoàn thiện.</p>}
        <ProductGrid catalog={catalog} cart={cart} catalogUrl={catalogUrl} />
        {!catalog.error && <ProductPagination meta={catalog.result?.meta} loading={catalog.loading} onChange={changePage} />}
      </div></div>
    </section>
    {drawerOpen && <ProductFilterDrawer catalog={catalog} discovery={discovery} onClose={() => setDrawerOpen(false)} />}
    <CustomerToast toast={cart.toast} onClose={cart.dismissToast} />
  </main>;
}
