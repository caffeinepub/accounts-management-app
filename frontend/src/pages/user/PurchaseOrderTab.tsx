import React, { useState } from 'react';
import { ShoppingCart, Loader2, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreatePurchaseOrder, useGetPurchaseOrdersByUser } from '@/hooks/useQueries';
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

export default function PurchaseOrderTab() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const createMutation = useCreatePurchaseOrder();
  const { data: orders = [], isLoading: ordersLoading } = useGetPurchaseOrdersByUser();

  const isAnonymous = !identity || identity.getPrincipal().isAnonymous();
  const isSessionReady = !!actor && !actorFetching && !isAnonymous;

  const [vendor, setVendor] = useState('');
  const [item, setItem] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());

  const toggleExpand = (number: string) => {
    setExpandedOrders(prev => {
      const next = new Set(prev);
      if (next.has(number)) next.delete(number);
      else next.add(number);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    try {
      const number = await createMutation.mutateAsync({
        vendor,
        item,
        price: parseFloat(price),
        quantity: BigInt(parseInt(quantity)),
        unit,
        description,
      });
      setSuccessMsg(`Purchase Order ${number} created successfully!`);
      setVendor('');
      setItem('');
      setDescription('');
      setPrice('');
      setQuantity('');
      setUnit('');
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
            <ShoppingCart className="w-4 h-4 text-primary" />
            New Purchase Order
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!isSessionReady && (
            <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>Please log in to submit a purchase order.</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="po-vendor">Vendor *</Label>
                <Input id="po-vendor" placeholder="Vendor name" value={vendor} onChange={e => setVendor(e.target.value)} required />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="po-item">Item *</Label>
                <Input id="po-item" placeholder="Item name" value={item} onChange={e => setItem(e.target.value)} required />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="po-description">Item Description</Label>
                <Textarea
                  id="po-description"
                  placeholder="Describe the item (optional)"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="po-price">Price *</Label>
                <Input id="po-price" type="number" min="0" step="0.01" placeholder="0.00" value={price} onChange={e => setPrice(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="po-quantity">Quantity *</Label>
                <Input id="po-quantity" type="number" min="1" placeholder="1" value={quantity} onChange={e => setQuantity(e.target.value)} required />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="po-unit">Unit *</Label>
                <Input id="po-unit" placeholder="e.g. pcs, kg, m" value={unit} onChange={e => setUnit(e.target.value)} required />
              </div>
            </div>

            {createMutation.error && (
              <p className="text-sm text-destructive">{(createMutation.error as Error).message}</p>
            )}
            {successMsg && (
              <p className="text-sm text-green-600">{successMsg}</p>
            )}

            <Button type="submit" className="w-full gap-1.5" disabled={!isSessionReady || createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Purchase Order
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Orders List */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-primary" />
          My Purchase Orders
        </h3>

        {ordersLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>No purchase orders yet</p>
          </div>
        ) : (
          orders.map(order => {
            const expanded = expandedOrders.has(order.number);
            return (
              <Card key={order.number} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-foreground">{order.number}</span>
                        <Badge variant={statusVariant(order.status)} className="text-xs">
                          {statusLabel(order.status)}
                        </Badge>
                      </div>
                      <p className="text-sm text-foreground mt-1">{order.vendor}</p>
                      <p className="text-sm text-muted-foreground">{order.item}</p>
                      {order.description && (
                        <p className="text-xs text-muted-foreground/80 mt-0.5 italic line-clamp-2">{order.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                        <span>Qty: {order.quantity.toString()} {order.unit}</span>
                        <span>Price: {order.price.toFixed(2)}</span>
                        <span className="font-medium text-foreground">Total: {order.total.toFixed(2)}</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 flex-shrink-0"
                      onClick={() => toggleExpand(order.number)}
                    >
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                  </div>

                  {expanded && (
                    <div className="mt-3 pt-3 border-t border-border space-y-1.5 text-sm">
                      {order.statusNumber && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status Ref:</span>
                          <span className="font-medium">{order.statusNumber}</span>
                        </div>
                      )}
                      {order.statusDescription && (
                        <div>
                          <span className="text-muted-foreground">Reason: </span>
                          <span className="text-destructive">{order.statusDescription}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Submitted:</span>
                        <span>{new Date(Number(order.timestamp) / 1_000_000).toLocaleDateString()}</span>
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
