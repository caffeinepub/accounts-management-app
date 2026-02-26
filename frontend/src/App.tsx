import { createRouter, RouterProvider, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useActor } from './hooks/useActor';
import { useQuery } from '@tanstack/react-query';
import { UserRole } from './backend';
import LoginPage from './pages/LoginPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PurchaseOrderTab from './pages/user/PurchaseOrderTab';
import WorkOrderTab from './pages/user/WorkOrderTab';
import BillVoucherTab from './pages/user/BillVoucherTab';
import PaymentOrderTab from './pages/user/PaymentOrderTab';
import NotificationsPage from './pages/user/NotificationsPage';
import BusinessProfilesTab from './pages/user/BusinessProfilesTab';
import AdminPurchaseOrdersPage from './pages/admin/AdminPurchaseOrdersPage';
import AdminWorkOrdersPage from './pages/admin/AdminWorkOrdersPage';
import AdminBillVouchersPage from './pages/admin/AdminBillVouchersPage';
import AdminPaymentOrdersPage from './pages/admin/AdminPaymentOrdersPage';
import AdminNotificationsPage from './pages/admin/AdminNotificationsPage';
import { Toaster } from '@/components/ui/sonner';

// Root route
const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

// Login route
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LoginPage,
});

// User dashboard route
const userDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/user-dashboard',
  component: UserDashboard,
});

const userPurchaseOrdersRoute = createRoute({
  getParentRoute: () => userDashboardRoute,
  path: '/purchase-orders',
  component: PurchaseOrderTab,
});

const userWorkOrdersRoute = createRoute({
  getParentRoute: () => userDashboardRoute,
  path: '/work-orders',
  component: WorkOrderTab,
});

const userBillVouchersRoute = createRoute({
  getParentRoute: () => userDashboardRoute,
  path: '/bill-vouchers',
  component: BillVoucherTab,
});

const userPaymentOrdersRoute = createRoute({
  getParentRoute: () => userDashboardRoute,
  path: '/payment-orders',
  component: PaymentOrderTab,
});

const userNotificationsRoute = createRoute({
  getParentRoute: () => userDashboardRoute,
  path: '/notifications',
  component: NotificationsPage,
});

const userBusinessProfilesRoute = createRoute({
  getParentRoute: () => userDashboardRoute,
  path: '/profiles',
  component: BusinessProfilesTab,
});

// Admin dashboard route
const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin-dashboard',
  component: AdminDashboard,
});

const adminPurchaseOrdersRoute = createRoute({
  getParentRoute: () => adminDashboardRoute,
  path: '/purchase-orders',
  component: AdminPurchaseOrdersPage,
});

const adminWorkOrdersRoute = createRoute({
  getParentRoute: () => adminDashboardRoute,
  path: '/work-orders',
  component: AdminWorkOrdersPage,
});

const adminBillVouchersRoute = createRoute({
  getParentRoute: () => adminDashboardRoute,
  path: '/bill-vouchers',
  component: AdminBillVouchersPage,
});

const adminPaymentOrdersRoute = createRoute({
  getParentRoute: () => adminDashboardRoute,
  path: '/payment-orders',
  component: AdminPaymentOrdersPage,
});

const adminNotificationsRoute = createRoute({
  getParentRoute: () => adminDashboardRoute,
  path: '/notifications',
  component: AdminNotificationsPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  userDashboardRoute.addChildren([
    userPurchaseOrdersRoute,
    userWorkOrdersRoute,
    userBillVouchersRoute,
    userPaymentOrdersRoute,
    userNotificationsRoute,
    userBusinessProfilesRoute,
  ]),
  adminDashboardRoute.addChildren([
    adminPurchaseOrdersRoute,
    adminWorkOrdersRoute,
    adminBillVouchersRoute,
    adminPaymentOrdersRoute,
    adminNotificationsRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-center" richColors />
    </>
  );
}
