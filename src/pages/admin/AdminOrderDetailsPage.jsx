import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { orderService } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import {
  formatPrice,
  formatDateTime,
  ORDER_STATUSES,
  CANCELLABLE_STATUSES,
  getStatusBadgeClass,
} from '../../utils/formatters';
import LuxuryImage from '../../components/LuxuryImage';

const AdminOrderDetailsPage = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    orderService.getById(id).then((data) => {
      setOrder(data);
      setStatus(data.orderStatus);
      setPaymentStatus(data.paymentStatus);
      setTrackingNumber(data.trackingNumber || '');
    });
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await orderService.update(order.id, {
        orderStatus: status,
        paymentStatus,
        trackingNumber: trackingNumber.trim(),
        updatedAt: new Date().toISOString(),
      });
      setOrder(updated);
      showToast('Order updated.');
    } catch {
      showToast('Failed to update order.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!order) {
    return <div className="p-10 text-xs text-[#6E675F]">Loading order...</div>;
  }

  return (
    <div className="max-w-5xl space-y-6">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#6E675F] hover:text-[#252321]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="bg-white border border-[#E5DDD0] p-6 sm:p-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE2D7] pb-5">
          <div>
            <h1 className="font-serif text-3xl text-[#252321]">{order.id}</h1>
            <p className="text-xs text-[#6E675F] mt-1">
              Placed {formatDateTime(order.createdAt)} by {order.customerName}
            </p>
          </div>
          <span className={`px-3 py-1 border text-xs uppercase ${getStatusBadgeClass(order.orderStatus)}`}>
            {order.orderStatus}
          </span>
        </div>

        {/* Update Form */}
        <form onSubmit={handleSave} className="bg-[#F8F6F1] border border-[#D8C3A5] p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
              Order Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#D8C3A5] text-xs"
            >
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
              Payment Status
            </label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#D8C3A5] text-xs"
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
              Tracking Number
            </label>
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="RSQ-TRK-..."
              className="w-full px-3 py-2 bg-white border border-[#D8C3A5] text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-[0.16em] hover:bg-[#9B7F4E]"
          >
            {saving ? 'Updating...' : 'Save Update'}
          </button>
        </form>

        {CANCELLABLE_STATUSES.includes(order.orderStatus) && (
          <button
            type="button"
            onClick={async () => {
              const updated = await orderService.update(order.id, {
                orderStatus: 'Cancelled',
                updatedAt: new Date().toISOString(),
              });
              setOrder(updated);
              setStatus('Cancelled');
              showToast('Order cancelled.', 'info');
            }}
            className="px-4 py-2 border border-rose-300 text-rose-800 text-xs uppercase tracking-wider hover:bg-rose-50"
          >
            Cancel Eligible Order
          </button>
        )}

        {/* Customer & Address */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="p-4 border border-[#EAE2D7]">
            <p className="uppercase tracking-wider text-[#9B7F4E] mb-2">Delivery Address</p>
            <p className="font-medium text-[#252321]">{order.customerName}</p>
            <p className="text-[#6E675F] mt-1">{order.address?.street}</p>
            <p className="text-[#6E675F]">
              {order.address?.city}, {order.address?.state} — {order.address?.pincode}
            </p>
            <p className="text-[#6E675F] mt-1">Phone: {order.customerPhone}</p>
          </div>
          <div className="p-4 border border-[#EAE2D7]">
            <p className="uppercase tracking-wider text-[#9B7F4E] mb-2">Financial Summary</p>
            <p>Payment Method: {order.paymentMethod}</p>
            <p>Subtotal: {formatPrice(order.subtotal)}</p>
            <p>Discount: -{formatPrice(order.discount || 0)}</p>
            <p className="font-serif text-lg text-[#252321] mt-2">
              Total: {formatPrice(order.totalAmount)}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="divide-y divide-[#EAE2D7] border-t border-[#EAE2D7]">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3.5 flex items-center gap-4 text-xs">
              <LuxuryImage
                src={item.image}
                alt={item.name}
                className="w-12 h-14 object-cover bg-[#EAE2D7]"
              />
              <div className="flex-1">
                <p className="font-medium text-[#252321]">{item.name}</p>
                <p className="text-[#6E675F]">
                  Size: {item.selectedSize} • Qty: {item.quantity}
                </p>
              </div>
              <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetailsPage;
