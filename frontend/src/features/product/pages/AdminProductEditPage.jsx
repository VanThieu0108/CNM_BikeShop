import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getAdminProduct } from '../api.js';
import { adminError } from '../utils/admin.js';
import { ProductForm } from '../components/product/ProductForm.jsx';
import { ErrorState, PageHeader, Skeleton } from '../components/shared/AdminUI.jsx';

export function AdminProductEditPage() {
  const { id } = useParams();
  const location = useLocation();
  const [state, setState] = useState({ product: null, error: '', loading: true });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({ product: null, error: '', loading: true });
    getAdminProduct(id, controller.signal).then(({ data }) => { if (!controller.signal.aborted) setState({ product: data.data, loading: false, error: '' }); })
      .catch((e) => { if (!controller.signal.aborted) setState({ product: null, loading: false, error: adminError(e) }); });
    return () => controller.abort();
  }, [id, revision]);
  if (state.loading) return <div><PageHeader title="Chỉnh sửa sản phẩm" /><Skeleton count={2} /></div>;
  if (state.error) return <div><PageHeader title="Chỉnh sửa sản phẩm"><Link className="cat-button cat-button-secondary" to={location.state?.returnTo || '/admin/products'}>Quay lại sản phẩm</Link></PageHeader><section className="pm-panel"><ErrorState message={state.error} retry={() => setRevision((v) => v + 1)} /></section></div>;
  return <ProductForm key={state.product.id} product={state.product} />;
}
