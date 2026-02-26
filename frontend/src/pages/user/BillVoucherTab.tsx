import React, { useState, useRef } from 'react';
import { FileText, Loader2, AlertCircle, Upload, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSubmitBillVoucher, useGetBillVouchersByUser } from '@/hooks/useQueries';
import { useActor } from '@/hooks/useActor';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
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

export default function BillVoucherTab() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const submitMutation = useSubmitBillVoucher();
  const { data: bills = [], isLoading: billsLoading } = useGetBillVouchersByUser();

  const isAnonymous = !identity || identity.getPrincipal().isAnonymous();
  const isSessionReady = !!actor && !actorFetching && !isAnonymous;

  const [kind, setKind] = useState('');
  const [reference, setReference] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [expandedBills, setExpandedBills] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleExpand = (number: string) => {
    setExpandedBills(prev => {
      const next = new Set(prev);
      if (next.has(number)) next.delete(number);
      else next.add(number);
      return next;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setFileContent(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    try {
      const number = await submitMutation.mutateAsync({
        kind,
        reference,
        content: fileContent,
      });
      setSuccessMsg(`Bill/Voucher ${number} submitted successfully!`);
      setKind('');
      setReference('');
      setFileContent('');
      setFileName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      // error shown via mutation.error
    }
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Form */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Submit Bill / Voucher
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!isSessionReady && (
            <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>Please log in to submit a bill or voucher.</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="bv-kind">Type *</Label>
              <Input id="bv-kind" placeholder="e.g. Bill, Voucher, Invoice" value={kind} onChange={e => setKind(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bv-reference">Reference *</Label>
              <Input id="bv-reference" placeholder="Reference number or description" value={reference} onChange={e => setReference(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Attachment</Label>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {fileName ? 'Change File' : 'Upload File'}
                </Button>
                {fileName && <span className="text-sm text-muted-foreground truncate max-w-[180px]">{fileName}</span>}
              </div>
            </div>

            {submitMutation.error && (
              <p className="text-sm text-destructive">{(submitMutation.error as Error).message}</p>
            )}
            {successMsg && (
              <p className="text-sm text-green-600">{successMsg}</p>
            )}

            <Button type="submit" className="w-full gap-1.5" disabled={!isSessionReady || submitMutation.isPending}>
              {submitMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Bill / Voucher
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Bills List */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary" />
          My Bills & Vouchers
        </h3>

        {billsLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          </div>
        ) : bills.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>No bills or vouchers yet</p>
          </div>
        ) : (
          bills.map(bill => {
            const expanded = expandedBills.has(bill.number);
            const hasAttachment = !!bill.content;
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
                      </div>
                      <p className="text-sm text-foreground mt-1">{bill.kind}</p>
                      <p className="text-sm text-muted-foreground">{bill.reference}</p>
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
                    <div className="mt-3 pt-3 border-t border-border space-y-1.5 text-sm">
                      {bill.statusNumber && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status Ref:</span>
                          <span className="font-medium">{bill.statusNumber}</span>
                        </div>
                      )}
                      {bill.statusDescription && (
                        <div>
                          <span className="text-muted-foreground">Reason: </span>
                          <span className="text-destructive">{bill.statusDescription}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Submitted:</span>
                        <span>{new Date(Number(bill.timestamp) / 1_000_000).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
