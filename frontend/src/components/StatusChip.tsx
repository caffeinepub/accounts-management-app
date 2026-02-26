import { Status } from '../backend';
import { cn } from '@/lib/utils';

interface StatusChipProps {
  status: Status;
  className?: string;
}

const statusConfig = {
  [Status.pending]: {
    label: 'Pending',
    className: 'status-pending',
  },
  [Status.approved]: {
    label: 'Approved',
    className: 'status-approved',
  },
  [Status.rejected]: {
    label: 'Rejected',
    className: 'status-rejected',
  },
};

export default function StatusChip({ status, className }: StatusChipProps) {
  const config = statusConfig[status] ?? statusConfig[Status.pending];
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
