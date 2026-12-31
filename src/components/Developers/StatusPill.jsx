import React from 'react';

export const statusLabel = (status) => {
  if (status === 'approved') return 'Approved';
  if (status === 'rejected') return 'Not Approved';
  return 'Pending';
};

const toneClass = (status) => {
  if (status === 'approved') return 'border-status-approved text-status-approved';
  if (status === 'rejected') return 'border-error text-error';
  return 'border-trophy-gold text-trophy-gold';
};

const StatusPill = ({ status }) => (
  <span className={`inline-flex border px-space-sm py-space-xs font-sans text-caption uppercase tracking-kicker ${toneClass(status)}`}>
    {statusLabel(status)}
  </span>
);

export default StatusPill;
