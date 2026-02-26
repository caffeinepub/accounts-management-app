import { useGetAllNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '../../hooks/useQueries';
import { Kind } from '../../backend';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, BellOff, ShoppingCart, Wrench, FileText, CreditCard, CheckCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const kindConfig = {
  [Kind.purchaseOrder]: {
    label: 'Purchase Order',
    icon: <ShoppingCart className="w-4 h-4" />,
    color: 'text-blue-600 bg-blue-50',
  },
  [Kind.workOrder]: {
    label: 'Work Order',
    icon: <Wrench className="w-4 h-4" />,
    color: 'text-purple-600 bg-purple-50',
  },
  [Kind.billVoucher]: {
    label: 'Bill/Voucher',
    icon: <FileText className="w-4 h-4" />,
    color: 'text-amber-600 bg-amber-50',
  },
  [Kind.paymentOrder]: {
    label: 'Payment Order',
    icon: <CreditCard className="w-4 h-4" />,
    color: 'text-teal-600 bg-teal-50',
  },
};

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  const date = new Date(ms);
  return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function AdminNotificationsPage() {
  const { data: notifications, isLoading } = useGetAllNotifications();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const sorted = [...(notifications ?? [])].sort((a, b) => Number(b.timestamp - a.timestamp));
  const unreadCount = sorted.filter(n => !n.read).length;

  const handleMarkRead = (id: string) => {
    markReadMutation.mutate(id);
  };

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate();
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-base">All Notifications</h2>
          {unreadCount > 0 && (
            <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            disabled={markAllReadMutation.isPending}
            className="rounded-xl text-xs h-8"
          >
            {markAllReadMutation.isPending ? (
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            ) : (
              <CheckCheck className="w-3 h-3 mr-1" />
            )}
            Mark All Read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        </div>
      ) : !sorted.length ? (
        <div className="text-center py-12">
          <BellOff className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
          <p className="text-muted-foreground text-sm">No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map(notification => {
            const config = kindConfig[notification.kind] ?? kindConfig[Kind.purchaseOrder];
            return (
              <Card
                key={notification.id}
                className={cn(
                  'rounded-xl shadow-card border-border cursor-pointer transition-all duration-150',
                  !notification.read && 'border-slate-300 bg-slate-50/80'
                )}
                onClick={() => !notification.read && handleMarkRead(notification.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                        config.color
                      )}
                    >
                      {config.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold text-muted-foreground">
                          {config.label}
                        </span>
                        {!notification.read && (
                          <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-foreground font-medium leading-snug">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatTimestamp(notification.timestamp)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
