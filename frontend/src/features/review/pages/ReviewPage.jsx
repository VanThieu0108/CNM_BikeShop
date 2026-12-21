import { ModulePlaceholder } from '../../../components/ModulePlaceholder.jsx';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { getAdminReviews, getProductReviews } from '../api.js';

export function ReviewPage({ admin = false }) {
  return <PageContainer><ModulePlaceholder title={admin ? 'Duyệt đánh giá' : 'Đánh giá sản phẩm'} description="Người dùng sẽ gửi nhận xét; admin duyệt trước khi hiển thị công khai." owner="Ngô Hoàng Huy" request={admin ? getAdminReviews : () => getProductReviews('sample')} /></PageContainer>;
}
