import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import { formatPrice } from '../utils/formatters';

const OrderSuccessPage = () => {
  const { state } = useLocation();
  const order = state?.order;

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#F8F6F1]">
      <div className="max-w-lg w-full bg-white border border-[#E5DDD0] p-8 sm:p-12 text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-[#F8F6F1] border border-[#B89B68] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7 text-[#B89B68]" />
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-2">
            Acquisition Confirmed
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#252321] font-normal">
            Thank You for Choosing ROSIQUE
          </h1>
        </div>

        {order ? (
          <div className="bg-[#F8F6F1] border border-[#EAE2D7] p-5 text-left space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6E675F] uppercase tracking-wider">Order ID</span>
              <span className="font-medium text-[#252321]">{order.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E675F] uppercase tracking-wider">Payment Method</span>
              <span className="text-[#252321]">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E675F] uppercase tracking-wider">Payment Status</span>
              <span className="text-[#252321]">{order.paymentStatus}</span>
            </div>
            <div className="flex justify-between border-t border-[#E5DDD0] pt-2">
              <span className="text-[#6E675F] uppercase tracking-wider">Total Amount</span>
              <span className="font-serif text-lg text-[#252321]">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#6E675F]">
            Your fine jewellery order has been placed and is being prepared at our atelier.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to={order ? `/my-orders/${order.id}` : '/my-orders'}
            className="flex-1 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.18em] hover:bg-[#9B7F4E] transition-colors inline-flex items-center justify-center gap-2"
          >
            <Package className="w-4 h-4" />
            Track Order
          </Link>
          <Link
            to="/products"
            className="flex-1 py-3.5 border border-[#252321] text-[#252321] text-xs uppercase tracking-[0.18em] hover:bg-[#EAE2D7]/50 transition-colors inline-flex items-center justify-center gap-2"
          >
            Continue Shopping
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
