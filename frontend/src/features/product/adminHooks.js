import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminError } from './utils/admin.js';
import { getBrandOptions, getCategoryOptions, getProductConfig } from './api.js';

export function useNotice() {
  const [toast, setToast] = useState(null);
  const notify = useCallback((message, type = 'success') => setToast({ message, type, id: Date.now() }), []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 6000); return () => clearTimeout(timer); }, [toast]);
  return { toast, notify, dismissToast: () => setToast(null) };
}

export function useAdminList(request, defaults) {
  const [params, setParams] = useSearchParams();
  const key = params.toString();
  const query = useMemo(() => Object.fromEntries(Object.entries(defaults).map(([name, fallback]) => {
    const raw = new URLSearchParams(key).get(name);
    return [name, raw === null ? fallback : typeof fallback === 'number' ? Math.max(1, Number(raw) || fallback) : raw];
  })), [key, defaults]);
  const [search, setSearch] = useState(query.search);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const timer = useRef(null);
  const change = useCallback((patch, replace = true) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      const values = { ...patch, page: patch.page ?? 1 };
      for (const [name, value] of Object.entries(values)) {
        if (String(value) === String(defaults[name]) || value === '') next.delete(name);
        else next.set(name, value);
      }
      return next;
    }, { replace });
  }, [setParams, defaults]);
  useEffect(() => { setSearch(query.search); clearTimeout(timer.current); }, [query.search]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const changeSearch = (value) => {
    setSearch(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => change({ search: value.trim() }), 400);
  };
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    request(query, controller.signal).then(({ data }) => {
      if (controller.signal.aborted) return;
      setResult(data);
      if (data.meta.current_page !== query.page) change({ page: data.meta.current_page });
    }).catch((e) => { if (!controller.signal.aborted) setError(adminError(e)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [request, query, revision, change]);
  return { query, search, result, loading, error, change, changeSearch,
    reset: () => { clearTimeout(timer.current); setSearch(''); setParams({}, { replace: true }); },
    retry: () => setRevision((value) => value + 1),
  };
}

export function useProductOptions() {
  const [state, setState] = useState({ categories: [], brands: [], loading: true, error: '' });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));
    Promise.all([getCategoryOptions(controller.signal), getBrandOptions(controller.signal), getProductConfig(controller.signal)]).then(([categories, brands, configuration]) => {
      if (!controller.signal.aborted) setState({ categories: categories.data.data, brands: brands.data.data, configuration: configuration.data.data, loading: false, error: '' });
    }).catch((e) => { if (!controller.signal.aborted) setState((s) => ({ ...s, loading: false, error: adminError(e) })); });
    return () => controller.abort();
  }, [revision]);
  return { ...state, retry: () => setRevision((v) => v + 1) };
}
