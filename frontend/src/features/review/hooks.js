import { useCallback, useEffect, useRef, useState } from 'react';
import { getAdminReviews, getProductReviews } from './api.js';

function errorMessage(error, fallback) {
  if (error.apiCode === 'NOT_FOUND') return 'Không tìm thấy sản phẩm hoặc đánh giá.';
  return Object.values(error.validationErrors ?? {}).flat()[0] ?? error.apiMessage ?? fallback;
}

// The shared useApiState drops `meta`, which pagination needs.
function useReviewPage(request) {
  const [state, setState] = useState({ loading: true, reviews: [], meta: null, error: '' });
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setState((current) => ({ ...current, loading: true, error: '' }));
    let next;
    try {
      const { data } = await request();
      next = { loading: false, reviews: data.data, meta: data.meta, error: '' };
    } catch (error) {
      next = { loading: false, reviews: [], meta: null, error: errorMessage(error, 'Không tải được đánh giá.') };
    }
    // Ignore a slow response that a newer request has replaced.
    if (requestId === latestRequest.current) setState(next);
  }, [request]);

  useEffect(() => { void reload(); }, [reload]);
  return { ...state, reload };
}

export function useProductReviews(productId, page) {
  return useReviewPage(useCallback(() => getProductReviews(productId, { page }), [productId, page]));
}

export function useAdminReviews(status, page) {
  return useReviewPage(useCallback(() => getAdminReviews({ status: status || undefined, page }), [status, page]));
}

/** Runs a create/update/delete/moderate call; resolves to true when it succeeded. */
export function useReviewAction() {
  const [state, setState] = useState({ busy: false, error: '' });

  async function run(action) {
    setState({ busy: true, error: '' });
    try {
      await action();
      setState({ busy: false, error: '' });
      return true;
    } catch (error) {
      setState({ busy: false, error: errorMessage(error, 'Thao tác thất bại.') });
      return false;
    }
  }

  return { ...state, run };
}
