import { useState } from 'react';
import { useGetUserBillVouchers, useGetUserPaymentOrders, useCreatePaymentOrder } from '../../hooks/useQueries';
import { Status } from '../../backend';
import StatusChip from '../../components/StatusChip';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus, CheckCircle2, ChevronDown, ChevronUp, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function PaymentOrderTab() {
  const { data: bills } = useGetUserBillVouchers();
  const { data: payments, isLoading } = useGetUserPaymentOrders();
  const createMutation = useCreatePaymentOrder();

  const [selectedBill, setSelectedBill] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ bill?: string; amount?: string; description?: string }>({});
  const [successNumber, setSuccessNumber] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(true);

  const approvedBills = bills?.filter(b => b.status === Status.approved) ?? [];

  const validate = (): boolean => {
    const newErrors: { bill?: string; amount?: string; description?: string } = {};
    if (!selectedBill) newErrors.bill = 'Please select a bill/voucher';
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) newErrors.amount = 'Enter a valid amount';
    if (!description.trim()) newErrors.description = 'Required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBillSelect = (value: string) => {
    setSelectedBill(value);
    if (errors.bill) setErrors(prev => ({ ...prev, bill: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const number = await createMutation.mutateAsync({
        billVoucher: selectedBill,
        amount: parseFloat(amount),
        description: description.trim(),
      });
      setSuccessNumber(number);
      setSelectedBill('');
      setAmount('');
      setDescription('');
      setShowForm(false);
      toast.success(`Payment Order ${number} created successfully!`);
    } catch {
      toast.error('Failed to create payment order. Please try again.');
    }
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      {successNumber && (
        <div className="bg-status-approved-bg border border-status-approved/30 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-status-approved flex-shrink-0" />
          <div>
            <p className="font-semibold text-status-approved text-sm">Payment Order Created!</p>
            <p className="text-status-approved/80 text-xs">Payment Order Number: <span className="font-bold">{successNumber}</span></p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto text-status-approved hover:bg-status-approved/10 text-xs"
            onClick={() => { setSuccessNumber(null); setShowForm(true); }}
          >
            New
          </Button>
        </div>
      )}

      <Card className="rounded-2xl shadow-card border-border">
        <CardHeader className="pb-3 cursor-pointer" onClick={() => setShowForm(v => !v)}>
          <div className="flex items-center justify-between">
            <CardTitle className="font-display text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" />
              New Payment Order
            </CardTitle>
            {showForm ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </div>
        </CardHeader>
        {showForm && (
          <CardContent>
            {approvedBills.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                <CreditCard className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p>No approved bills or vouchers available.</p>
                <p className="text-xs mt-1">Bills must be approved by admin before creating a payment order.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Select Approved Bill/Voucher *</Label>
                  <Select value={selectedBill} onValueChange={handleBillSelect}>
                    <SelectTrigger className={cn("rounded-xl h-10", errors.bill && "border-destructive")}>
                      <SelectValue placeholder="Choose a bill or voucher..." />
                    </SelectTrigger>
                    <SelectContent>
                      {approvedBills.map(bill => (
                        <SelectItem key={bill.number} value={bill.number}>
                          <span className="font-medium">{bill.number}</span>
                          <span className="text-muted-foreground ml-2 text-xs">({bill.kind}) {bill.statusNumber}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.bill && <p className="text-destructive text-xs">{errors.bill}</p>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="pay-amount" className="text-xs font-medium">Payment Amount *</Label>
                  <Input
                    id="pay-amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={e => {
                      setAmount(e.target.value);
                      if (errors.amount) setErrors(prev => ({ ...prev, amount: undefined }));
                    }}
                    placeholder="0.00"
                    className={cn("rounded-xl h-10", errors.amount && "border-destructive")}
                  />
                  {errors.amount && <p className="text-destructive text-xs">{errors.amount}</p>}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="pay-desc" className="text-xs font-medium">Description *</Label>
                  <Textarea
                    id="pay-desc"
                    value={description}
                    onChange={e => {
                      setDescription(e.target.value);
                      if (errors.description) setErrors(prev => ({ ...prev, description: undefined }));
                    }}
                    placeholder="Payment description..."
                    rows={3}
                    className={cn("rounded-xl resize-none", errors.description && "border-destructive")}
                  />
                  {errors.description && <p className="text-destructive text-xs">{errors.description}</p>}
                </div>

                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold"
                >
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Create Payment Order
                </Button>
              </form>
            )}
          </CardContent>
        )}
      </Card>

      {/* Payment Orders List */}
      <div className="space-y-2">
        <h3 className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-teal-600" />
          My Payment Orders
        </h3>
        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>
        ) : !payments?.length ? (
          <div className="text-center py-8 text-muted-foreground text-sm">No payment orders yet.</div>
        ) : (
          [...(payments ?? [])].reverse().map(payment => (
            <Card key={payment.number} className="rounded-xl shadow-card border-border">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-semibold text-sm text-foreground">{payment.number}</p>
                    <p className="text-xs text-muted-foreground">Ref: {payment.billVoucher}</p>
                  </div>
                  <StatusChip status={payment.status} />
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                  <span>Amount: <span className="text-foreground font-semibold">₹{payment.amount.toFixed(2)}</span></span>
                </div>
                {payment.description && (
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{payment.description}</p>
                )}
                {payment.statusNumber && (
                  <div className={cn(
                    "text-xs px-2 py-1 rounded-lg font-medium",
                    payment.status === Status.approved ? "bg-status-approved-bg text-status-approved" : "bg-status-rejected-bg text-status-rejected"
                  )}>
                    {payment.status === Status.approved ? '✓' : '✗'} {payment.statusNumber}
                    {payment.statusDescription && <span className="block text-xs opacity-80 mt-0.5">{payment.statusDescription}</span>}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
