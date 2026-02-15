import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from '@/components/layouts/AdminLayout';
import AuthLayout from '@/components/layouts/AuthLayout';
import LoginPage from '@/modules/auth/pages/LoginPage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { checkAuth } from '@/modules/auth/store/authSlice';
import DashboardPage from '@/modules/dashboard/pages/DashboardPage';

// ... (other imports)
import UsersListPage from '@/modules/users/pages/UsersListPage';
import UserDetailPage from '@/modules/users/pages/UserDetailPage';

// New Pages
import AdminUsersPage from '@/modules/admin/pages/AdminUsersPage';
import RolesAccessPage from '@/modules/admin/pages/RolesAccessPage';
import SessionsPage from '@/modules/admin/pages/SessionsPage';
import UserActivityPage from '@/modules/users/pages/UserActivityPage';
import CategoriesPage from '@/modules/catalog/pages/CategoriesPage';
import ProductsPage from '@/modules/catalog/pages/ProductsPage';
import InventoryPage from '@/modules/catalog/pages/InventoryPage';
import BrandsPage from '@/modules/catalog/pages/BrandsPage';
import OrderListPage from '@/modules/orders/pages/OrderListPage';
import OrderTimelinePage from '@/modules/orders/pages/OrderTimelinePage';
import ShipmentsPage from '@/modules/logistics/pages/ShipmentsPage';
import ReturnsPage from '@/modules/logistics/pages/ReturnsPage';
import RefundsPage from '@/modules/logistics/pages/RefundsPage';
import TicketsPage from '@/modules/support/pages/TicketsPage';
import PaymentLogsPage from '@/modules/payments/pages/PaymentLogsPage';
import InvoicesPage from '@/modules/payments/pages/InvoicesPage';
import CreditNotesPage from '@/modules/payments/pages/CreditNotesPage';
import NotificationsPage from '@/modules/marketing/pages/NotificationsPage';
import UserCampaignsPage from '@/modules/marketing/pages/UserCampaignsPage';
import CategoryCampaignsPage from '@/modules/marketing/pages/CategoryCampaignsPage';
import PromotionalBannersPage from '@/modules/marketing/pages/PromotionalBannersPage';
import ReportsPage from '@/modules/reports/pages/ReportsPage';
import SystemSettingsPage from '@/modules/settings/pages/SystemSettingsPage';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';

import type { ReactNode } from 'react';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, loading } = useAppSelector((state) => state.auth);

  if (loading) {
    return <FullScreenLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Admin Routes (Protected) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />

        {/* Admin Control */}
        <Route path="admin/users" element={<AdminUsersPage />} />
        <Route path="admin/roles" element={<RolesAccessPage />} />
        <Route path="admin/sessions" element={<SessionsPage />} />

        {/* Users */}
        <Route path="users" element={<UsersListPage />} />
        <Route path="users/activity" element={<UserActivityPage />} />
        <Route path="users/:id" element={<UserDetailPage />} />

        {/* Catalog */}
        <Route path="catalog/categories" element={<CategoriesPage />} />
        <Route path="catalog/products" element={<ProductsPage />} />
        <Route path="catalog/inventory" element={<InventoryPage />} />
        <Route path="catalog/brands" element={<BrandsPage />} />

        {/* Orders */}
        <Route path="orders" element={<OrderListPage />} />
        <Route path="orders/timeline" element={<OrderTimelinePage />} />

        {/* Logistics */}
        <Route path="logistics/shipments" element={<ShipmentsPage />} />
        <Route path="logistics/returns" element={<ReturnsPage />} />
        <Route path="logistics/refunds" element={<RefundsPage />} />

        {/* Support */}
        <Route path="support/tickets" element={<TicketsPage />} />

        {/* Payments */}
        <Route path="payments/logs" element={<PaymentLogsPage />} />
        <Route path="payments/invoices" element={<InvoicesPage />} />
        <Route path="payments/credit-notes" element={<CreditNotesPage />} />

        {/* Marketing */}
        <Route path="marketing/notifications" element={<NotificationsPage />} />
        <Route path="marketing/user-campaigns" element={<UserCampaignsPage />} />
        <Route path="marketing/category-campaigns" element={<CategoryCampaignsPage />} />
        <Route path="marketing/promotional-banners" element={<PromotionalBannersPage />} />

        {/* Others */}
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SystemSettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
