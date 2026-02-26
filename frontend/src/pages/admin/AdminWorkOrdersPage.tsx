import { useState } from 'react';
import { useGetAllWorkOrders, useApproveWorkOrder, useRejectWorkOrder } from '../../hooks/useQueries';
import { Status } from '../../backend';
import StatusChip from '../../components/StatusChip';
import RejectModal from '../../components/RejectModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, CheckCircle, XCircle, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function AdminWorkOrdersPage() {
  const { data: orders, isLoading } = useGetAllWorkOrders();
  const approveMutation = useApproveWorkOrder();
  const rejectMutation = useRejectWorkOrder();

  const [rejectTarget, setRejectTarget] = useState<string | null>(null);

  const handleApprove = async (number: string) => {
    try {
      await approveMutation.mutateAsync(number);
      toast.success(`Work Order ${number} approved!`);
    } catch {
      toast.error('Failed to approve. Please try again.');
    }
  };

  const handleReject = async (description: string) => {
    if (!rejectTarget) return;
    try {
      await rejectMutation.mutateAsync({ number: rejectTarget, description });
      toast.success(`Work Order ${rejectTarget} rejected.`);
      setRejectTarget(null);
    } catch {
      toast.error('Failed to reject. Please try again.');
    }
  };

  const sorted = [...(orders ?? [])].sort((a, b) => {
    if (a.status === Status.pending && b.status !== Status.pending) return -1;
    if (a.status !== Status.pending && b.status === Status.pending) return 1;
    return 0;
  });

  return (
    <div className="p-4 space-y-3 animate-fade-in">
      <div className="flex items-center gap-2 mb-2">
        <Wrench className="w-4 h-4 text-slate-600" />
        <h2 className="font-display font-bold text-sm text-foreground">
          Work Orders
          {orders && <span className="ml-2 text-muted-foreground font-normal">({orders.length})</span>}
        </h2>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        </div>
      ) : !sorted.length ? (
        <div className="text-center py-12 text-muted-foreground text-sm">No work orders yet.</div>
      ) : (
        sorted.map(order => (
          <Card
            key={order.number}
            className={cn(
              'rounded-xl shadow-card border-border',
              order.status === Status.pending && 'border-amber-200'
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <p className="font-bold text-sm text-foreground">{order.number}</p>
                  <p className="text-xs text-muted-foreground">{order.vendor}</p>
                </div>
                <StatusChip status={order.status} />
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs mb-3">
                <div>
                  <span className="text-muted-foreground">Item:</span>{' '}
                  <span className="font-medium">{order.item}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Unit:</span>{' '}
                  <span className="font-medium">{order.unit}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Price:</span>{' '}
                  <span className="font-medium">₹{order.price.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Qty:</span>{' '}
                  <span className="font-medium">{order.quantity.toString()}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Total:</span>{' '}
                  <span className="font-bold text-teal-700">₹{order.total.toFixed(2)}</span>
                </div>
              </div>

              {order.description && (
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2 bg-muted/50 rounded-lg px-2 py-1.5">
                  {order.description}
                </p>
              )}

              {order.statusNumber && (
                <div
                  className={cn(
                    'text-xs px-2 py-1.5 rounded-lg font-medium mb-3',
                    order.status === Status.approved
                      ? 'bg-status-approved-bg text-status-approved'
                      : 'bg-status-rejected-bg text-status-rejected'
                  )}
                >
                  {order.status === Status.approved ? '✓ Approved:' : '✗ Rejected:'} {order.statusNumber}
                  {order.statusDescription && (
                    <span className="block opacity-80 mt-0.5">{order.statusDescription}</span>
                  )}
                </div>
              )}

              {order.status === Status.pending && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleApprove(order.number)}
                    disabled={approveMutation.isPending}
                    className="flex-1 h-9 bg-status-approved hover:bg-status-approved/90 text-white rounded-xl text-xs font-semibold"
                  >
                    {approveMutation.isPending && approveMutation.variables === order.number ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Approve
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setRejectTarget(order.number)}
                    disabled={rejectMutation.isPending}
                    className="flex-1 h-9 border-status-rejected text-status-rejected hover:bg-status-rejected-bg rounded-xl text-xs font-semibold"
                  >
                    <XCircle className="w-3 h-3 mr-1" />
                    Reject
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}

      <RejectModal
        isOpen={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleReject}
        itemType="Work Order"
        itemNumber={rejectTarget ?? ''}
        isLoading={rejectMutation.isPending}
      />
    </div>
  );
}
