import { useEffect } from 'react';
import { Outlet, useNavigate, useRouterState, Link } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserRole, useGetUnreadNotifications, useGetAllPurchaseOrders, useGetAllWorkOrders, useGetAllBillVouchers, useGetAllPaymentOrders } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { UserRole, Status } from '../backend';
import { Button } from '@/components/ui/button';
import { Bell, LogOut, ShoppingCart, Wrench, FileText, CreditCard, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const adminNavItems = [
  { label: 'Purchase Orders', path: '/admin-dashboard/purchase-orders', icon: <ShoppingCart className="w-4 h-4" /> },
  { label: 'Work Orders', path: '/admin-dashboard/work-orders', icon: <Wrench className="w-4 h-4" /> },
  { label: 'Bills & Vouchers', path: '/admin-dashboard/bill-vouchers', icon: <FileText className="w-4 h-4" /> },
  { label: 'Payment Orders', path: '/admin-dashboard/payment-orders', icon: <CreditCard className="w-4 h-4" /> },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { clear, identity, isInitializing } = useInternetIdentity();
  const { data: role, isLoading: roleLoading } = useGetCallerUserRole();
  const { data: notifications } = useGetUnreadNotifications();
  const { data: purchaseOrders } = useGetAllPurchaseOrders();
  const { data: workOrders } = useGetAllWorkOrders();
  const { data: billVouchers } = useGetAllBillVouchers();
  const { data: paymentOrders } = useGetAllPaymentOrders();
  const queryClient = useQueryClient();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const unreadCount = notifications?.length ?? 0;

  const pendingCounts = {
    purchaseOrders: purchaseOrders?.filter(o => o.status === Status.pending).length ?? 0,
    workOrders: workOrders?.filter(o => o.status === Status.pending).length ?? 0,
    billVouchers: billVouchers?.filter(o => o.status === Status.pending).length ?? 0,
    paymentOrders: paymentOrders?.filter(o => o.status === Status.pending).length ?? 0,
  };

  useEffect(() => {
    if (!isInitializing && !identity) {
      navigate({ to: '/' });
      return;
    }
    if (!roleLoading && role && role !== UserRole.admin) {
      if (role === UserRole.user) {
        navigate({ to: '/user-dashboard/purchase-orders' });
      } else {
        navigate({ to: '/' });
      }
    }
  }, [identity, isInitializing, role, roleLoading, navigate]);

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  const getTitle = () => {
    if (currentPath.includes('purchase-orders')) return 'Purchase Orders';
    if (currentPath.includes('work-orders')) return 'Work Orders';
    if (currentPath.includes('bill-vouchers')) return 'Bills & Vouchers';
    if (currentPath.includes('payment-orders')) return 'Payment Orders';
    if (currentPath.includes('notifications')) return 'Notifications';
    return 'Admin Dashboard';
  };

  if (isInitializing || roleLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  const totalPending = Object.values(pendingCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-dvh bg-background">
      <div className="mobile-container bg-background shadow-modal">
        {/* Admin Header */}
        <header className="sticky top-0 z-30 bg-gradient-to-r from-slate-800 to-slate-700 text-white px-4 py-3 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center overflow-hidden">
                <img
                  src="/assets/generated/logo-mark.dim_256x256.png"
                  alt="Logo"
                  className="w-6 h-6 object-contain"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display font-bold text-base leading-tight">{getTitle()}</h1>
                  <span className="text-[10px] bg-amber-500 text-white px-1.5 py-0.5 rounded-full font-bold">ADMIN</span>
                </div>
                <p className="text-slate-300 text-xs">AccountsFlow</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/admin-dashboard/notifications">
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "relative text-white hover:bg-white/20 rounded-xl",
                    currentPath.includes('notifications') && 'bg-white/20'
                  )}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="text-white hover:bg-white/20 rounded-xl"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Pending Summary Bar */}
          {totalPending > 0 && (
            <div className="mt-2 flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 rounded-xl px-3 py-1.5">
              <span className="text-amber-300 text-xs font-semibold">
                {totalPending} pending item{totalPending !== 1 ? 's' : ''} require attention
              </span>
            </div>
          )}

          {/* Nav Tabs */}
          <nav className="mt-3 flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
            {adminNavItems.map((item) => {
              const isActive = currentPath === item.path;
              const pendingKey = item.path.includes('purchase') ? 'purchaseOrders'
                : item.path.includes('work') ? 'workOrders'
                : item.path.includes('bill') ? 'billVouchers'
                : 'paymentOrders';
              const pending = pendingCounts[pendingKey as keyof typeof pendingCounts];

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 flex-shrink-0',
                    isActive
                      ? 'bg-white text-slate-800'
                      : 'text-slate-300 hover:bg-white/10'
                  )}
                >
                  {item.icon}
                  {item.label}
                  {pending > 0 && (
                    <span className={cn(
                      'w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center',
                      isActive ? 'bg-amber-500 text-white' : 'bg-amber-400 text-slate-900'
                    )}>
                      {pending}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Main Content */}
        <main className="pb-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
