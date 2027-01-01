import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../providers/AuthProvider.jsx';
import { orderApi } from '../order/index.js';
import { reviewApi } from '../review/index.js';
import { getBrands, getCategories, getProduct, getProducts } from './api.js';
import { useNotice } from './adminHooks.js';
import { catalogDefaults, customerError, isConnectionError, priceRangeError, readCatalogQuery } from './utils/customer.js';

function invalidResponse() {
  return Object.assign(new Error('Invalid Product API response'), { apiCode: 'INVALID_RESPONSE' });
}

function readList(data) {
  if (data?.success !== true || !Array.isArray(data.data)) throw invalidResponse();
  return data.data;
}

export function useCustomerCatalog() {
  const [params, setParams] = useSearchParams();
  const key = params.toString();
  const query = useMemo(() => readCatalogQuery(key), [key]);
  const [search, setSearch] = useState(query.search);
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ result: null, loading: true, error: '', connectionError: false });
  const timer = useRef(null);
  const latestChange = useRef(null);
  const invalidPrice = priceRangeError(query);

  const change = useCallback((patch, replace = false) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const [field, value] of Object.entries({ ...patch, page: patch.page ?? 1 })) {
        if (field === 'category_ids') { next.delete('category_id'); next.delete('category_ids[]'); }
        if (field === 'brand_ids') { next.delete('brand_id'); next.delete('brand_ids[]'); }
        const encoded = Array.isArray(value) ? value.join(',') : String(value);
        const fallback = catalogDefaults[field];
        if (!encoded || encoded === String(Array.isArray(fallback) ? fallback.join(',') : fallback)) next.delete(field);
        else next.set(field, encoded);
      }
      return next;
    }, { replace, preventScrollReset: true });
  }, [setParams]);
  // Tìm kiếm đang debounce phải giữ cả bộ lọc được chọn trong lúc chờ.
  latestChange.current = change;

  useEffect(() => { setSearch(query.search); clearTimeout(timer.current); }, [query.search]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (invalidPrice) { setState({ result: null, loading: false, error: invalidPrice, connectionError: false }); return; }
    const controller = new AbortController();
    setState((old) => ({ ...old, loading: true, error: '' }));
    const request = { ...query };
    for (const field of ['price_min', 'price_max', 'is_featured']) if (request[field] === '') delete request[field];
    for (const field of ['category_ids', 'brand_ids']) if (!request[field].length) delete request[field];
    getProducts(request, controller.signal).then(({ data }) => {
      if (controller.signal.aborted) return;
      readList(data);
      if (!Number.isInteger(data.meta?.current_page) || !Number.isInteger(data.meta?.last_page) || !Number.isInteger(data.meta?.total) || !Number.isInteger(data.meta?.per_page)) throw invalidResponse();
      setState({ result: data, loading: false, error: '', connectionError: false });
      if (Number(query.page) !== data.meta.current_page) change({ page: data.meta.current_page }, true);
    }).catch((error) => { if (!controller.signal.aborted) setState({ result: null, loading: false, error: customerError(error), connectionError: isConnectionError(error) }); });
    return () => controller.abort();
  }, [query, revision, invalidPrice, change]);

  return { ...state, query, search, invalidPrice, change,
    changeSearch: (value) => { setSearch(value); clearTimeout(timer.current); timer.current = setTimeout(() => latestChange.current({ search: value.trim() }, true), 400); },
    reset: () => { clearTimeout(timer.current); setSearch(''); setParams({}, { preventScrollReset: true }); },
    retry: () => setRevision((value) => value + 1),
  };
}

function useDiscoveryOptions(request) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ items: [], loading: true, error: '', connectionError: false });
  useEffect(() => {
    const controller = new AbortController();
    setState((old) => ({ ...old, loading: true, error: '' }));
    request(controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setState({ items: readList(data), loading: false, error: '', connectionError: false });
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ items: [], loading: false, error: customerError(error), connectionError: isConnectionError(error) });
    });
    return () => controller.abort();
  }, [request, revision]);
  const retry = useCallback(() => setRevision((value) => value + 1), []);
  return { ...state, retry };
}

export function useCustomerDiscovery() {
  const categories = useDiscoveryOptions(getCategories);
  const brands = useDiscoveryOptions(getBrands);
  const retry = useCallback(() => { categories.retry(); brands.retry(); }, [categories.retry, brands.retry]);
  return {
    categories: categories.items, brands: brands.items,
    loading: categories.loading || brands.loading,
    categoriesLoading: categories.loading, brandsLoading: brands.loading,
    categoryError: categories.error, brandError: brands.error,
    categoryConnectionError: categories.connectionError, brandConnectionError: brands.connectionError,
    retryCategories: categories.retry, retryBrands: brands.retry, retry,
  };
}

export function useCustomerProduct(slug) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ slug: null, product: null, integrations: {}, loading: true, error: '', notFound: false });
  useEffect(() => {
    const controller = new AbortController();
    setState({ slug, product: null, integrations: {}, loading: true, error: '', notFound: false });
    getProduct(slug, controller.signal).then(({ data }) => {
      if (data?.success !== true || !data.data || typeof data.data !== 'object' || Array.isArray(data.data) || data.data.id == null) throw invalidResponse();
      if (!controller.signal.aborted) setState({ slug, product: data.data, integrations: data.meta?.integrations ?? {}, loading: false, error: '', notFound: false });
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ slug, product: null, integrations: {}, loading: false, error: customerError(error), notFound: error.response?.status === 404 });
    });
    return () => controller.abort();
  }, [slug, revision]);
  return { ...(state.slug === slug ? state : { ...state, product: null, loading: true, error: '', notFound: false }), retry: () => setRevision((value) => value + 1) };
}

export function useCustomerCart(enabled, refreshProduct) {
  const { user, loading: checkingSession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const notice = useNotice();
  const [busyId, setBusyId] = useState(null);
  const [unavailable, setUnavailable] = useState(false);
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  async function add(product, quantity = 1) {
    if (lock.current) return;
    if (!enabled || unavailable) { notice.notify('Giỏ hàng đang được hoàn thiện.', 'error'); return; }
    if (checkingSession) { notice.notify('Đang kiểm tra phiên đăng nhập. Vui lòng thử lại.', 'error'); return; }
    if (!user) { navigate('/login', { state: { from: { pathname: `${location.pathname}${location.search}` } } }); return; }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock_quantity) {
      notice.notify('Vui lòng chọn số lượng hợp lệ trong tồn kho.', 'error'); return;
    }
    lock.current = true; setBusyId(product.id);
    try {
      const { data } = await orderApi.addCartItem({ product_id: product.id, quantity });
      if (!mounted.current) return;
      if (data.success !== true) { notice.notify('Chưa thể thêm sản phẩm vào giỏ hàng.', 'error'); return; }
      notice.notify('Đã thêm vào giỏ hàng.');
      window.dispatchEvent(new CustomEvent('cart:updated', { detail: data.data }));
    } catch (error) {
      if (!mounted.current) return;
      const status = error.response?.status;
      if (status === 501) { setUnavailable(true); notice.notify('Giỏ hàng đang được hoàn thiện.', 'error'); }
      else if (status === 401) navigate('/login', { state: { from: { pathname: `${location.pathname}${location.search}` } } });
      else if (status === 409 || status === 422) { notice.notify('Chưa thể thêm vào giỏ. Vui lòng kiểm tra lại số lượng và tồn kho.', 'error'); refreshProduct?.(); }
      else notice.notify(customerError(error), 'error');
    } finally { lock.current = false; if (mounted.current) setBusyId(null); }
  }
  return { ...notice, add, busyId, checkingSession, available: Boolean(enabled) && !unavailable };
}

export function useCustomerReviews(productId, enabled) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ reviews: [], loading: false, error: '', unavailable: false });
  useEffect(() => {
    if (!productId || !enabled) return;
    let active = true;
    setState({ reviews: [], loading: true, error: '', unavailable: false });
    reviewApi.getProductReviews(productId).then(({ data }) => {
      if (active) setState({ reviews: Array.isArray(data.data) ? data.data : [], loading: false, error: '', unavailable: false });
    }).catch((error) => {
      if (active) setState({ reviews: [], loading: false, error: customerError(error), unavailable: error.response?.status === 501 });
    });
    return () => { active = false; };
  }, [productId, enabled, revision]);
  return { ...state, available: Boolean(enabled) && !state.unavailable, retry: () => setRevision((value) => value + 1) };
}
