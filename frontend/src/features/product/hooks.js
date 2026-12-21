import { useCallback } from 'react';
import { useApiState } from '../../hooks/useApiState.js';
import { getProducts } from './api.js';

export function useProducts(params = {}) {
  const request = useCallback(() => getProducts(params), [params]);
  return useApiState(request);
}
