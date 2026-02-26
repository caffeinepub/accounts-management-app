import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, XCircle } from 'lucide-react';

interface RejectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (description: string) => void;
  itemType: string;
  itemNumber: string;
  isLoading?: boolean;
}

export default function RejectModal({
  isOpen,
  onClose,
  onConfirm,
  itemType,
  itemNumber,
  isLoading = false,
}: RejectModalProps) {
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!description.trim()) {
      setError('Rejection reason is required.');
      return;
    }
    setError('');
    onConfirm(description.trim());
  };

  const handleClose = () => {
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-sm mx-auto rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-status-rejected-bg flex items-center justify-center">
              <XCircle className="w-4 h-4 text-status-rejected" />
            </div>
            <DialogTitle className="font-display">Reject {itemType}</DialogTitle>
          </div>
          <DialogDescription>
            You are rejecting <span className="font-semibold text-foreground">{itemNumber}</span>. Please provide a reason.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="rejection-reason">Rejection Reason <span className="text-destructive">*</span></Label>
          <Textarea
            id="rejection-reason"
            placeholder="Enter the reason for rejection..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError('');
            }}
            rows={4}
            className="resize-none rounded-xl"
          />
          {error && <p className="text-destructive text-xs">{error}</p>}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isLoading} className="flex-1 rounded-xl">
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isLoading || !description.trim()}
            className="flex-1 rounded-xl"
          >
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Reject
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
