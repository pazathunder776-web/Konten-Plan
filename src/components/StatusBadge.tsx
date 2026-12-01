import React from 'react';
import { STATUS_META } from '../constants/workflow';
import { WorkflowStatus } from '../types/kontenplan';

interface StatusBadgeProps {
  status: WorkflowStatus;
  compact?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, compact = false }) => {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border font-medium whitespace-nowrap shrink-0 ${meta.bgClass} ${meta.textClass} ${meta.borderClass} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
      title={meta.description}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
};
