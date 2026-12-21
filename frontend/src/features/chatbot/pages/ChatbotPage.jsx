import { ModulePlaceholder } from '../../../components/ModulePlaceholder.jsx';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { getConversations } from '../api.js';

export function ChatbotPage() {
  return <PageContainer><ModulePlaceholder title="Tư vấn xe đạp" description="Khung chatbot sẽ tư vấn dựa trên dữ liệu xe và lưu lịch sử chat của tài khoản." owner="Nguyễn Đình Văn" request={getConversations} /></PageContainer>;
}
