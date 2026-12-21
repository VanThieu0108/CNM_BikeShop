import { ModulePlaceholder } from '../../../components/ModulePlaceholder.jsx';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { getCart, getOrders } from '../api.js';

export function OrderPage({ admin = false }) {
  return <PageContainer><ModulePlaceholder title={admin ? 'Quản lý đơn hàng' : 'Giỏ hàng và đơn hàng'} description="Giỏ hàng, đặt đơn, lịch sử và trạng thái đơn đang chờ module Order." owner="Ngô Tấn Dĩ" request={admin ? getOrders : getCart} /></PageContainer>;
}
