import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute.jsx';
import { UserLayout } from '../layouts/UserLayout.jsx';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { LoginPage, RegisterPage, ProfilePage } from '../features/auth/index.js';
import { AdminBrandPage, AdminCategoryPage, AdminProductListPage, AdminProductCreatePage, AdminProductEditPage, ProductPage, ProductDetailPage } from '../features/product/index.js';
import { OrderPage } from '../features/order/index.js';
import { PaymentPage } from '../features/payment/index.js';
import { ReviewPage } from '../features/review/index.js';
import { ChatbotPage } from '../features/chatbot/index.js';
import { DashboardPage } from '../features/dashboard/index.js';
import { MailPage } from '../features/mail/index.js';
import { ContactPage } from '../features/contact/index.js';
import { HomePage } from './pages/HomePage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<UserLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductPage />} />
        <Route path="products/:slug" element={<ProductDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="cart" element={<OrderPage />} />
          <Route path="orders" element={<OrderPage />} />
          <Route path="checkout" element={<PaymentPage />} />
          <Route path="reviews" element={<ReviewPage />} />
          <Route path="chatbot" element={<ChatbotPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="categories" element={<AdminCategoryPage />} />
          <Route path="brands" element={<AdminBrandPage />} />
          <Route path="products" element={<AdminProductListPage />} />
          <Route path="products/create" element={<AdminProductCreatePage />} />
          <Route path="products/:id/edit" element={<AdminProductEditPage />} />
          <Route path="orders" element={<OrderPage admin />} />
          <Route path="reviews" element={<ReviewPage admin />} />
          <Route path="mail" element={<MailPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
