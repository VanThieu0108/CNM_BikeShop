import { ModulePlaceholder } from '../../../components/ModulePlaceholder.jsx';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { getProducts } from '../api.js';

export function ProductPage({ admin = false }) {
  return <PageContainer><ModulePlaceholder title={admin ? 'Quản lý xe đạp' : 'Danh mục xe đạp'} description="Danh mục, hãng, ảnh, tìm kiếm, lọc và phân trang sẽ được hoàn thiện trong module Product." owner="Lê Viết Đạt" request={getProducts} /></PageContainer>;
}
