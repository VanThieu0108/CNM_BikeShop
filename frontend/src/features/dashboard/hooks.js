import { useCallback, useEffect, useRef, useState } from 'react';
import { getDashboardSummary, getProductStats, getSalesStats } from './api.js';

/** Loads the three dashboard sections together so they always describe the same period. */
export function useDashboard(days) {
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setState((current) => ({ ...current, loading: true, error: '' }));
    let next;
    try {
      const responses = await Promise.all([getDashboardSummary, getSalesStats, getProductStats].map((request) => request({ days })));
      const [summary, sales, products] = responses.map((response) => response.data.data);
      next = { loading: false, data: { summary, sales, products }, error: '' };
    } catch (error) {
      const message = error.apiCode === 'SERVER_ERROR' ? 'Máy chủ đang gặp sự cố, vui lòng thử lại sau.' : error.apiMessage ?? 'Vui lòng thử lại.';
      next = { loading: false, data: null, error: message };
    }
    // Ignore a slow response that a newer request has replaced.
    if (requestId === latestRequest.current) setState(next);
  }, [days]);

  useEffect(() => { void reload(); }, [reload]);
  return { ...state, reload };
}
