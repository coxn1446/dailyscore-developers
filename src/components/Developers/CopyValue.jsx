import React from 'react';
import toast from 'react-hot-toast';
import { CopyMark } from '../Brand/Marks';
import { copyText } from '../../utils/copyText';

export const copyIconButtonClass = 'inline-flex shrink-0 text-primary hover:text-secondary';

export const copyValue = async (value) => {
  try {
    await copyText(value);
    toast.success('Copied.');
  } catch {
    toast.error('Could not copy');
  }
};

const CopyValue = ({ value }) => (
  <div className="flex min-w-0 items-center gap-space-sm">
    <span className="min-w-0 break-all font-mono text-caption text-primary">{value}</span>
    <button
      type="button"
      aria-label="Copy"
      className={copyIconButtonClass}
      onClick={() => copyValue(value)}
    >
      <CopyMark />
    </button>
  </div>
);

export default CopyValue;
