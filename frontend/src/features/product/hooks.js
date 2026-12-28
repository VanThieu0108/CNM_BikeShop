import { useCallback, useEffect, useRef, useState } from 'react';
import { useApiState } from '../../hooks/useApiState.js';
import { createCategory, deleteCategory, getAdminCategories, getCategoryOptions, getProducts, updateCategory, updateCategoryStatus } from './api.js';
import { categoryError, defaultCategoryQuery } from './utils/category.js';

export function useProducts(params = {}) {
  const request = useCallback(() => getProducts(params), [params]);
  return useApiState(request);
}

export function useCategoryManager() {
  const [query, setQuery] = useState(defaultCategoryQuery);
  const [search, setSearch] = useState('');
  const [result, setResult] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [options, setOptions] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState('');
  const [revision, setRevision] = useState(0);
  const [mode, setMode] = useState('view');
  const [formKey, setFormKey] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const mutationLock = useRef(false);
  const editing = useRef(false);
  editing.current = mode === 'edit';

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery((previous) => previous.search === search.trim() ? previous : { ...previous, search: search.trim(), page: 1 });
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getAdminCategories(query, controller.signal).then(({ data }) => {
      if (controller.signal.aborted) return;
      setResult(data);
      if (!editing.current) {
        setSelected((previous) => data.data.find((item) => item.id === previous?.id) ?? data.data[0] ?? null);
      }
      if (data.meta.current_page !== query.page) {
        setQuery((previous) => ({ ...previous, page: data.meta.current_page }));
      }
    }).catch((requestError) => {
      if (!controller.signal.aborted) setError(categoryError(requestError));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [query, revision]);

  useEffect(() => {
    const controller = new AbortController();
    setOptionsLoading(true);
    setOptionsError('');
    getCategoryOptions(controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setOptions(data.data);
    }).catch((requestError) => {
      if (!controller.signal.aborted) setOptionsError(categoryError(requestError));
    }).finally(() => {
      if (!controller.signal.aborted) setOptionsLoading(false);
    });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    if (!dirty) return;
    const preventExit = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', preventExit);
    return () => window.removeEventListener('beforeunload', preventExit);
  }, [dirty]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message, type = 'success') => setToast({ message, type, id: Date.now() }), []);
  const retry = useCallback(() => setRevision((value) => value + 1), []);

  function guard(action) {
    if (mutationLock.current) return;
    if (dirty) setPending({ action });
    else action();
  }

  function leaveForm(action) {
    guard(() => { setDirty(false); setMode('view'); action(); });
  }

  function changeQuery(patch) {
    leaveForm(() => setQuery((previous) => ({ ...previous, ...patch, page: patch.page ?? 1 })));
  }

  async function save(values) {
    if (mutationLock.current) return false;
    mutationLock.current = true;
    setBusy(true);
    try {
      const response = mode === 'create' ? await createCategory(values) : await updateCategory(selected.id, values);
      const saved = response.data.data;
      setDirty(false);
      setMode('view');
      setSelected(saved);
      // Tìm theo slug vừa lưu để bản ghi luôn hiện trong danh sách, kể cả khi bộ lọc cũ loại nó.
      setSearch(saved.slug);
      setQuery({ ...defaultCategoryQuery, per_page: query.per_page, search: saved.slug });
      retry();
      notify(`${response.data.message} Danh sách được lọc theo đường dẫn vừa lưu.`);
      return true;
    } catch (requestError) {
      notify(categoryError(requestError), 'error');
      throw requestError;
    } finally {
      mutationLock.current = false;
      setBusy(false);
    }
  }

  async function toggleStatus() {
    if (!selected || mutationLock.current) return;
    mutationLock.current = true;
    setBusy(true);
    try {
      const { data } = await updateCategoryStatus(selected.id, !selected.is_active);
      setSelected(data.data);
      retry();
      notify(data.message);
    } catch (requestError) {
      notify(categoryError(requestError), 'error');
    } finally { mutationLock.current = false; setBusy(false); }
  }

  async function confirmDelete() {
    if (!deleteTarget || mutationLock.current) return;
    mutationLock.current = true;
    setBusy(true);
    setDeleteError('');
    try {
      const { data } = await deleteCategory(deleteTarget.id);
      setSelected(null);
      setDeleteTarget(null);
      retry();
      notify(data.message);
    } catch (requestError) {
      const message = categoryError(requestError);
      setDeleteError(message);
      notify(message, 'error');
    } finally { mutationLock.current = false; setBusy(false); }
  }

  return {
    query, search, result, selected, loading, error, options, optionsLoading, optionsError,
    mode, formKey, dirty, pending, deleteTarget, deleteError, busy, toast, retry, save, toggleStatus,
    confirmDelete, setDirty, changeQuery,
    changeSearch: (value) => leaveForm(() => setSearch(value)),
    reset: () => leaveForm(() => { setSearch(''); setQuery({ ...defaultCategoryQuery, per_page: query.per_page }); }),
    select: (category) => leaveForm(() => setSelected(category)),
    create: () => guard(() => { setDirty(false); setMode('create'); setFormKey((value) => value + 1); }),
    edit: () => guard(() => { setDirty(false); setMode('edit'); setFormKey((value) => value + 1); }),
    cancelForm: () => leaveForm(() => {}),
    requestDelete: () => { if (!busy) { setDeleteError(''); setDeleteTarget(selected); } },
    cancelDelete: () => { if (!mutationLock.current) setDeleteTarget(null); },
    cancelDiscard: () => setPending(null),
    confirmDiscard: () => { const action = pending?.action; setPending(null); setDirty(false); action?.(); },
    dismissToast: () => setToast(null),
  };
}
