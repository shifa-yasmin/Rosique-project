import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { orderService } from '../services/api';
import { formatPrice, formatDate, getStatusBadgeClass } from '../utils/formatters';

const MyOrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    orderService
      .getAll({ userId: user.id })
      .then((data) => {
        setOrders([...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
      <div className="border-b border-[#E5DDD0] pb-6 mb-10">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-2">
          Acquisition History
        </p>
        <h1 className="font-serif text-4xl text-[#252321] font-normal">My Orders</h1>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 bg-[#EAE2D7]/50 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E5DDD0] py-20 text-center space-y-4">
          <Package className="w-10 h-10 text-[#D8C3A5] mx-auto" />
          <h2 className="font-serif text-2xl text-[#252321]">No Orders Yet</h2>
          <p className="text-xs text-[#6E675F]">Your ROSIQUE order history will appear here.</p>
          <Link
            to="/products"
            className="inline-block px-8 py-3 bg-[#252321] text-white text-xs uppercase tracking-[0.2em]"
          >
            Explore Jewellery
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-[#E5DDD0] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-serif text-xl text-[#252321]">{order.id}</span>
                  <span
                    className={`text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 border ${getStatusBadgeClass(
                      order.orderStatus
                    )}`}
                  >
                    {order.orderStatus}
                  </span>
                </div>
                <p className="text-xs text-[#6E675F]">
                  Placed on {formatDate(order.createdAt)} • {order.items.length} item(s) •{' '}
                  {order.paymentMethod} ({order.paymentStatus})
                </p>
                <p className="text-xs text-[#252321]">
                  {order.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                </p>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-6">
                <div className="text-left md:text-right">
                  <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Total</p>
                  <p className="font-serif text-xl text-[#252321]">
                    {formatPrice(order.totalAmount)}
                  </p>
                </div>
                <Link
                  to={`/my-orders/${order.id}`}
                  className="px-5 py-2.5 border border-[#252321] text-xs uppercase tracking-[0.16em] text-[#252321] hover:bg-[#252321] hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  Details
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
