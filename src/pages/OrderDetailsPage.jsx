import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { orderService } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import {
  formatPrice,
  formatDateTime,
  CANCELLABLE_STATUSES,
  getStatusBadgeClass,
} from '../utils/formatters';
import LuxuryImage from '../components/LuxuryImage';

const TIMELINE_STEPS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

const OrderDetailsPage = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    orderService
      .getById(id)
      .then(setOrder)
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancelOrder = async () => {
    if (!order || !CANCELLABLE_STATUSES.includes(order.orderStatus)) return;
    setCancelling(true);
    try {
      const updated = await orderService.update(order.id, {
        orderStatus: 'Cancelled',
        updatedAt: new Date().toISOString(),
      });
      setOrder(updated);
      showToast('Order has been cancelled.', 'info');
    } catch {
      showToast('Unable to cancel order.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-xs uppercase tracking-widest text-[#6E675F]">
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl">Order Not Found</h1>
        <Link to="/my-orders" className="text-xs uppercase tracking-widest underline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentIdx = TIMELINE_STEPS.indexOf(order.orderStatus);
  const canCancel = CANCELLABLE_STATUSES.includes(order.orderStatus);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <Link
        to="/my-orders"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#6E675F] hover:text-[#252321] mb-8"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Orders
      </Link>

      <div className="bg-white border border-[#E5DDD0] p-6 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE2D7] pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9B7F4E]">Order Record</p>
            <h1 className="font-serif text-3xl text-[#252321] mt-1">{order.id}</h1>
            <p className="text-xs text-[#6E675F] mt-1">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs uppercase tracking-[0.16em] px-3 py-1 border ${getStatusBadgeClass(
                order.orderStatus
              )}`}
            >
              {order.orderStatus}
            </span>
            {canCancel && (
              <button
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="px-4 py-1.5 border border-rose-300 text-rose-800 text-xs uppercase tracking-wider hover:bg-rose-50"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>

        {/* Order Timeline */}
        {order.orderStatus !== 'Cancelled' && (
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#6E675F] mb-4">
              Order Progress {order.trackingNumber && `• Tracking: ${order.trackingNumber}`}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              {TIMELINE_STEPS.map((stepName, idx) => {
                const completed = idx <= currentIdx;
                return (
                  <div
                    key={stepName}
                    className={`p-3 border text-center ${
                      completed
                        ? 'border-[#B89B68] bg-[#F8F6F1] text-[#252321]'
                        : 'border-[#EAE2D7] text-[#6E675F]/60'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full mx-auto mb-1.5 flex items-center justify-center text-[10px] ${
                        completed ? 'bg-[#B89B68] text-white' : 'bg-[#EAE2D7] text-[#6E675F]'
                      }`}
                    >
                      {completed ? <Check className="w-3 h-3" /> : idx + 1}
                    </div>
                    <p className="text-[10px] uppercase tracking-wider">{stepName}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Address & Payment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#F8F6F1] p-5 border border-[#EAE2D7] text-xs">
          <div>
            <p className="uppercase tracking-[0.18em] text-[#9B7F4E] mb-2">Delivery Address</p>
            <p className="font-medium text-[#252321]">{order.customerName}</p>
            <p className="text-[#6E675F] mt-1">{order.address?.street}</p>
            <p className="text-[#6E675F]">
              {order.address?.city}, {order.address?.state} — {order.address?.pincode}
            </p>
            <p className="text-[#6E675F] mt-1">Phone: {order.customerPhone}</p>
          </div>
          <div>
            <p className="uppercase tracking-[0.18em] text-[#9B7F4E] mb-2">Payment Details</p>
            <p className="text-[#252321]">Method: {order.paymentMethod}</p>
            <p className="text-[#252321] mt-1">Status: {order.paymentStatus}</p>
            <p className="text-[#6E675F] mt-1">Subtotal: {formatPrice(order.subtotal)}</p>
            {order.discount > 0 && (
              <p className="text-emerald-800">Discount: -{formatPrice(order.discount)}</p>
            )}
            <p className="font-serif text-lg text-[#252321] mt-2">
              Total: {formatPrice(order.totalAmount)}
            </p>
          </div>
        </div>

        {/* Items */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#6E675F] mb-3">
            Ordered Creations
          </p>
          <div className="divide-y divide-[#EAE2D7] border-t border-[#EAE2D7]">
            {order.items.map((item, i) => (
              <div key={i} className="py-4 flex items-center gap-4">
                <LuxuryImage
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-20 object-cover bg-[#EAE2D7]"
                />
                <div className="flex-1">
                  <Link
                    to={`/products/${item.productId}`}
                    className="font-serif text-lg text-[#252321] hover:text-[#9B7F4E]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#6E675F]">
                    Size: {item.selectedSize} • Quantity: {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium text-[#252321]">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
