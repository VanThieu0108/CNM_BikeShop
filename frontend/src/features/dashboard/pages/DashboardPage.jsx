import { ModulePlaceholder } from '../../../components/ModulePlaceholder.jsx';
import { getDashboardSummary } from '../api.js';

export function DashboardPage() {
  return <ModulePlaceholder title="Dashboard quản trị" description="Trang thống kê doanh thu, đơn hàng và sản phẩm sẽ kết nối dữ liệu sau." owner="Ngô Hoàng Huy" request={getDashboardSummary} />;
}
