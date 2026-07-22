const styles = {
  Confirmed: 'bg-brand-100 text-brand-800',
  CONFIRMED: 'bg-brand-100 text-brand-800',
  Success: 'bg-brand-100 text-brand-800',
  PAID: 'bg-brand-100 text-brand-800',
  CREDIT: 'bg-brand-100 text-brand-800',
  REFUND: 'bg-brand-100 text-brand-800',
  Pending: 'bg-amber-100 text-amber-800',
  PENDING: 'bg-amber-100 text-amber-800',
  RESERVED: 'bg-amber-100 text-amber-800',
  Cancelled: 'bg-rose-100 text-rose-800',
  CANCELLED: 'bg-rose-100 text-rose-800',
  Failed: 'bg-rose-100 text-rose-800',
  FAILED: 'bg-rose-100 text-rose-800',
  DEBIT: 'bg-ink-100 text-ink-700',
  AVAILABLE: 'bg-brand-100 text-brand-800',
  BOOKED: 'bg-ink-200 text-ink-600',
  Sold: 'bg-ink-200 text-ink-600',
  PUBLISHED: 'bg-brand-100 text-brand-800',
  DRAFT: 'bg-ink-100 text-ink-600',
  COMPLETED: 'bg-ink-200 text-ink-600',
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
        styles[status] || 'bg-ink-100 text-ink-700'
      }`}
    >
      {status}
    </span>
  )
}
