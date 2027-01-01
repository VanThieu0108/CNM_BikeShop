import { createContext, useContext } from 'react';
import { useCustomerDiscovery } from '../../customerHooks.js';

const ProductDiscoveryContext = createContext(null);

export function ProductCustomerProvider({ children }) {
  const discovery = useCustomerDiscovery();
  return <ProductDiscoveryContext.Provider value={discovery}>{children}</ProductDiscoveryContext.Provider>;
}

export function useProductDiscovery() {
  const discovery = useContext(ProductDiscoveryContext);
  if (!discovery) throw new Error('Product customer layout is required');
  return discovery;
}
