import { useCallback, useEffect, useRef, useState } from 'react';
import { getDashboardSummary, getProductStats, getSalesStats } from './api.js';
import { createSampleDashboard } from './sampleData.js';

/** Loads the three dashboard sections together so they always describe the same period. */
export function useDashboard(days) {
  const [state, setState] = useState({ loading: true, data: null, isSample: false, error: '' });
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setState((current) => ({ ...current, loading: true, error: '' }));
    const results = await Promise.allSettled([getDashboardSummary, getSalesStats, getProductStats].map((request) => request({ days })));
    if (requestId !== latestRequest.current) return;

    const errors = results.filter((result) => result.status === 'rejected').map((result) => result.reason);
    const realError = errors.find((error) => error.apiCode !== 'NOT_IMPLEMENTED');
    if (realError) {
      setState({ loading: false, data: null, isSample: false, error: realError.apiCode === 'SERVER_ERROR' ? 'Máy chủ đang gặp sự cố, vui lòng thử lại sau.' : realError.apiMessage ?? 'Vui lòng thử lại.' });
    } else if (errors.length > 0) {
      // Never mix real and sample figures: one missing endpoint makes the whole page a labelled sample.
      setState({ loading: false, data: createSampleDashboard(days), isSample: true, error: '' });
    } else {
      const [summary, sales, products] = results.map((result) => result.value.data.data);
      setState({ loading: false, data: { summary, sales, products }, isSample: false, error: '' });
    }
  }, [days]);

  useEffect(() => { void reload(); }, [reload]);
  return { ...state, reload };
}
