import { useCallback, useEffect, useRef, useState } from 'react';
import { getAdminReviews, getProductReviews } from './api.js';

function errorMessage(error, fallback) {
  if (error.apiCode === 'NOT_FOUND') return 'Không tìm thấy sản phẩm hoặc đánh giá.';
  if (error.apiCode === 'SERVER_ERROR') return 'Máy chủ đang gặp sự cố, vui lòng thử lại sau.';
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

const MAX_STATS_PAGES = 20;

/** The API has no rating totals, so they are counted from the approved reviews (at most 20 pages). */
export function useReviewStats(productId) {
  const [state, setState] = useState({ stats: null, error: '' });
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    let next;
    try {
      const { data: first } = await getProductReviews(productId, { page: 1 });
      const lastPage = Math.min(first.meta.last_page, MAX_STATS_PAGES);
      const rest = await Promise.all(Array.from({ length: lastPage - 1 }, (_, index) => getProductReviews(productId, { page: index + 2 })));
      const approved = [first, ...rest.map((response) => response.data)].flatMap((body) => body.data).filter((review) => review.status === 'approved');
      const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      approved.forEach((review) => { counts[review.rating] += 1; });
      const total = approved.length;
      const average = total ? approved.reduce((sum, review) => sum + review.rating, 0) / total : 0;
      next = { stats: { counts, total, average, partial: first.meta.last_page > MAX_STATS_PAGES }, error: '' };
    } catch (error) {
      next = { stats: null, error: errorMessage(error, 'Không tải được thống kê đánh giá.') };
    }
    if (requestId === latestRequest.current) setState(next);
  }, [productId]);

  useEffect(() => { void reload(); }, [reload]);
  return { ...state, reload };
}

/** Number of reviews per status; stays null when it cannot be loaded. */
export function useAdminReviewCounts() {
  const [counts, setCounts] = useState(null);
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    let next = null;
    try {
      const [pending, approved, rejected] = (await Promise.all(['pending', 'approved', 'rejected'].map((status) => getAdminReviews({ status })))).map((response) => response.data.meta.total);
      next = { pending, approved, rejected, all: pending + approved + rejected };
    } catch {
      // The list request reports the error; the tabs simply show no numbers.
    }
    if (requestId === latestRequest.current) setCounts(next);
  }, []);

  useEffect(() => { void reload(); }, [reload]);
  return { counts, reload };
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
