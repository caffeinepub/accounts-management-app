import React, { useState } from 'react';
import { FileText, CheckCircle, XCircle, Loader2, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { useGetAllBillVouchers, useApproveBillVoucher, useRejectBillVoucher } from '@/hooks/useQueries';
import { Status } from '@/backend';

const statusVariant = (status: Status) => {
  if (status === Status.approved) return 'default';
  if (status === Status.rejected) return 'destructive';
  return 'secondary';
};

const statusLabel = (status: Status) => {
  if (status === Status.approved) return 'Approved';
  if (status === Status.rejected) return 'Rejected';
  return 'Pending';
};

function detectMimeType(base64Content: string): string {
  if (base64Content.startsWith('data:')) {
    const match = base64Content.match(/^data:([^;]+);/);
    if (match) return match[1];
  }
  if (base64Content.startsWith('/9j/')) return 'image/jpeg';
  if (base64Content.startsWith('iVBORw0KGgo')) return 'image/png';
  if (base64Content.startsWith('JVBERi0')) return 'application/pdf';
  return 'application/pdf';
}

function openAttachment(content: string) {
  if (!content) return;
  let dataUrl: string;
  if (content.startsWith('data:')) {
    dataUrl = content;
  } else {
    const mime = detectMimeType(content);
    dataUrl = `data:${mime};base64,${content}`;
  }
  const win = window.open();
  if (win) {
    win.document.write(`<iframe src="${dataUrl}" style="width:100%;height:100%;border:none;" />`);
  }
}

export default function AdminBillVouchersPage() {
  const { data: bills = [], isLoading } = useGetAllBillVouchers();
  const approveMutation = useApproveBillVoucher();
  const rejectMutation = useRejectBillVoucher();

  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectDescription, setRejectDescription] = useState('');
  const [expandedBills, setExpandedBills] = useState<Set<string>>(new Set());

  const toggleExpand = (number: string) => {
    setExpandedBills(prev => {
      const next = new Set(prev);
      if (next.has(number)) next.delete(number);
      else next.add(number);
      return next;
    });
  };

  const handleApprove = async (number: string) => {
    await approveMutation.mutateAsync(number);
  };

  const handleRejectConfirm = async () => {
    if (!rejectTarget || !rejectDescription.trim()) return;
    await rejectMutation.mutateAsync({ number: rejectTarget, description: rejectDescription });
    setRejectTarget(null);
    setRejectDescription('');
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <FileText className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Bills & Vouchers</h2>
        <Badge variant="secondary" className="ml-auto">{bills.length} total</Badge>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : bills.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No bills or vouchers submitted yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bills.map(bill => {
            const expanded = expandedBills.has(bill.number);
            const isPending = bill.status === Status.pending;
            const hasAttachment = !!bill.content;
            const isApproving = approveMutation.isPending && approveMutation.variables === bill.number;
            return (
              <Card key={bill.number} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-foreground">{bill.number}</span>
                        <Badge variant={statusVariant(bill.status)} className="text-xs">
                          {statusLabel(bill.status)}
                        </Badge>
                        {bill.statusNumber && (
                          <span className="text-xs text-muted-foreground">{bill.statusNumber}</span>
                        )}
                      </div>
                      <p className="text-sm text-foreground mt-1">{bill.kind}</p>
                      <p className="text-sm text-muted-foreground">{bill.reference}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(Number(bill.timestamp) / 1_000_000).toLocaleDateString()}
                      </p>

                      {/* Attachment button */}
                      {hasAttachment && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2 gap-1.5 h-7 text-xs"
                          onClick={() => openAttachment(bill.content)}
                        >
                          <ExternalLink className="w-3 h-3" />
                          View Attachment
                        </Button>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 flex-shrink-0"
                      onClick={() => toggleExpand(bill.number)}
                    >
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                  </div>

                  {expanded && (
                    <div className="mt-3 pt-3 border-t border-border space-y-3">
                      {bill.statusDescription && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">Rejection Reason: </span>
                          <span className="text-destructive">{bill.statusDescription}</span>
                        </div>
                      )}
                      {isPending && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="gap-1.5 flex-1"
                            onClick={() => handleApprove(bill.number)}
                            disabled={isApproving || rejectMutation.isPending}
                          >
                            {isApproving ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="gap-1.5 flex-1"
                            onClick={() => { setRejectTarget(bill.number); setRejectDescription(''); }}
                            disabled={isApproving || rejectMutation.isPending}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Reject Dialog */}
      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Bill/Voucher</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting <strong>{rejectTarget}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="reject-desc">Rejection Reason *</Label>
            <Textarea
              id="reject-desc"
              placeholder="Enter rejection reason..."
              value={rejectDescription}
              onChange={e => setRejectDescription(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)} disabled={rejectMutation.isPending}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectConfirm}
              disabled={!rejectDescription.trim() || rejectMutation.isPending}
            >
              {rejectMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              Confirm Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
