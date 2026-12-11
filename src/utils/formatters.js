export const formatPrice = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const CANCELLABLE_STATUSES = ['Pending', 'Confirmed', 'Processing'];

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Delivered':
    case 'Success':
    case 'Paid':
    case 'approved':
    case 'active':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Pending':
    case 'Processing':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Confirmed':
    case 'Shipped':
    case 'Out for Delivery':
      return 'bg-stone-100 text-[#252321] border-[#D8C3A5]';
    case 'Cancelled':
    case 'Failed':
    case 'hidden':
    case 'inactive':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-[#EAE2D7] text-[#252321] border-[#D8C3A5]';
  }
};

export const FALLBACK_IMAGE = '/images/ring-01.jpg';
