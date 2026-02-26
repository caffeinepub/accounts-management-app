import { Link, useRouterState } from '@tanstack/react-router';
import { ShoppingCart, Wrench, FileText, CreditCard, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Tab {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const userTabs: Tab[] = [
  { label: 'Purchase', path: '/user-dashboard/purchase-orders', icon: <ShoppingCart className="w-5 h-5" /> },
  { label: 'Work', path: '/user-dashboard/work-orders', icon: <Wrench className="w-5 h-5" /> },
  { label: 'Bills', path: '/user-dashboard/bill-vouchers', icon: <FileText className="w-5 h-5" /> },
  { label: 'Payment', path: '/user-dashboard/payment-orders', icon: <CreditCard className="w-5 h-5" /> },
  { label: 'Profiles', path: '/user-dashboard/profiles', icon: <Building2 className="w-5 h-5" /> },
];

export default function BottomTabBar() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-card border-t border-border z-40 shadow-modal">
      <div className="flex items-stretch" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        {userTabs.map((tab) => {
          const isActive = currentPath === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={cn(
                'flex-1 flex flex-col items-center justify-center py-2.5 gap-1 transition-colors duration-150',
                isActive
                  ? 'text-teal-600'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div className={cn(
                'p-1.5 rounded-xl transition-all duration-150',
                isActive ? 'bg-teal-50' : ''
              )}>
                {tab.icon}
              </div>
              <span className={cn(
                'text-[10px] font-medium leading-none',
                isActive ? 'text-teal-600 font-semibold' : ''
              )}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
