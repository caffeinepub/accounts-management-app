import { useEffect } from 'react';
import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserRole, useGetUnreadNotifications } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { UserRole } from '../backend';
import BottomTabBar from '../components/BottomTabBar';
import { Button } from '@/components/ui/button';
import { Bell, LogOut, Loader2 } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { cn } from '@/lib/utils';

export default function UserDashboard() {
  const navigate = useNavigate();
  const { clear, identity, isInitializing } = useInternetIdentity();
  const { data: role, isLoading: roleLoading } = useGetCallerUserRole();
  const { data: notifications } = useGetUnreadNotifications();
  const queryClient = useQueryClient();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const unreadCount = notifications?.length ?? 0;

  useEffect(() => {
    if (!isInitializing && !identity) {
      navigate({ to: '/' });
      return;
    }
    if (!roleLoading && role && role !== UserRole.user) {
      if (role === UserRole.admin) {
        navigate({ to: '/admin-dashboard/purchase-orders' });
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
    if (currentPath.includes('profiles')) return 'Business Profiles';
    return 'Dashboard';
  };

  if (isInitializing || roleLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <div className="mobile-container bg-background shadow-modal">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-teal-600 text-white px-4 py-3 flex items-center justify-between shadow-md">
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
              <h1 className="font-display font-bold text-base leading-tight">{getTitle()}</h1>
              <p className="text-teal-200 text-xs">AccountsFlow</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/user-dashboard/notifications">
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
        </header>

        {/* Main Content */}
        <main className="tab-safe-bottom">
          <Outlet />
        </main>

        {/* Bottom Tab Bar */}
        <BottomTabBar />
      </div>
    </div>
  );
}
