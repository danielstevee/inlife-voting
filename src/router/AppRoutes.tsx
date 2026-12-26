import { Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from '../components/layout/AdminLayout'
import AdminRoute from '../components/layout/AdminRoute'
import ProtectedRoute from '../components/layout/ProtectedRoute'
import AdminCandidatesPage from '../pages/admin/AdminCandidatesPage'
import AdminDashboardPage from '../pages/admin/AdminDashboardPage'
import AdminEventsPage from '../pages/admin/AdminEventsPage'
import AdminOrdersPage from '../pages/admin/AdminOrdersPage'
import AdminQuotaPage from '../pages/admin/AdminQuotaPage'
import AdminScanPage from '../pages/admin/AdminScanPage'
import AdminUsersPage from '../pages/admin/AdminUsersPage'
import CheckoutPage from '../pages/user/CheckoutPage'
import DashboardPage from '../pages/user/DashboardPage'
import OrdersPage from '../pages/user/OrdersPage'
import CandidateDetailPage from '../pages/public/CandidateDetailPage'
import EventDetailPage from '../pages/public/EventDetailPage'
import EventListPage from '../pages/public/EventListPage'
import LandingPage from '../pages/public/LandingPage'
import LoginPage from '../pages/public/LoginPage'
import QuotaPage from '../pages/public/QuotaPage'
import RegisterPage from '../pages/public/RegisterPage'
import NotFoundPage from '../pages/NotFoundPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/event" element={<EventListPage />} />
      <Route path="/event/:slug" element={<EventDetailPage />} />
      <Route path="/kandidat/:id" element={<CandidateDetailPage />} />
      <Route path="/kuota" element={<QuotaPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/pesanan" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
      <Route path="/checkout/:orderId" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="pesanan" element={<AdminOrdersPage />} />
        <Route path="scan" element={<AdminScanPage />} />
        <Route path="event" element={<AdminEventsPage />} />
        <Route path="kandidat" element={<AdminCandidatesPage />} />
        <Route path="kuota" element={<AdminQuotaPage />} />
        <Route path="user" element={<AdminUsersPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
