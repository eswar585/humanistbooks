import React from 'react';

const STATUS_STYLES = {
  'Pending Verification': 'border-amber-200 bg-amber-50 text-amber-800',
  Accepted: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Verified: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Rejected: 'border-red-200 bg-red-50 text-red-800',
  Available: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  'Out of Stock': 'border-red-200 bg-red-50 text-red-800',
  Published: 'border-maroon-200 bg-maroon-50 text-maroon-800',
  Unpublished: 'border-ivory-300 bg-ivory-100 text-charcoal-600',
};

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || 'border-ivory-300 bg-ivory-100 text-charcoal-700';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style}`}
    >
      {status}
    </span>
  );
}
