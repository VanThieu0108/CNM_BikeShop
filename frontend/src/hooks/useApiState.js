import { useCallback, useEffect, useState } from 'react';

export function useApiState(request) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const reload = useCallback(async () => {
    setState({ loading: true, data: null, error: null });
    try {
      const response = await request();
      setState({ loading: false, data: response.data.data, error: null });
    } catch (error) {
      setState({ loading: false, data: null, error: error.apiMessage ?? error.message });
    }
  }, [request]);

  useEffect(() => { void reload(); }, [reload]);
  return { ...state, reload };
}
