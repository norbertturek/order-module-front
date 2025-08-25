'use client';

import { OrderStatus } from '@/lib/types';

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

const statusConfig = {
  PENDING: {
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    dotColor: 'bg-amber-400',
    label: 'Pending'
  },
  CANCELLED: {
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    dotColor: 'bg-rose-400',
    label: 'Cancelled'
  },
  PAID: {
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-400',
    label: 'Paid'
  },
};

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border
        ${config.color}
        ${className}
      `}
    >
      <div className={`w-2 h-2 rounded-full ${config.dotColor}`}></div>
      {config.label}
    </span>
  );
}
