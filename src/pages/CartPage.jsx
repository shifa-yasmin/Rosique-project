import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../utils/formatters';
import LuxuryImage from '../components/LuxuryImage';

const CartPage = () => {
  const {
    cartItems,
    loading,
    subtotal,
    shipping,
    discount,
    grandTotal,
    appliedCoupon,
    updateQuantity,
    removeFromCart,
    applyCouponCode,
    removeCoupon,
  } = useCart();

  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    try {
      await applyCouponCode(couponInput);
      setCouponInput('');
    } catch (err) {
      setCouponError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs uppercase tracking-widest text-[#6E675F]">
        Loading your shopping bag...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
      <div className="border-b border-[#E5DDD0] pb-6 mb-10 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-2">
            Your Selection
          </p>
          <h1 className="font-serif text-4xl text-[#252321] font-normal">Shopping Bag</h1>
        </div>
        <Link
          to="/products"
          className="text-xs uppercase tracking-[0.18em] text-[#6E675F] hover:text-[#252321]"
        >
          Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white border border-[#E5DDD0] py-20 px-4 text-center space-y-5">
          <ShoppingBag className="w-10 h-10 text-[#D8C3A5] mx-auto" />
          <h2 className="font-serif text-3xl text-[#252321]">Your Shopping Bag is Empty</h2>
          <p className="text-sm text-[#6E675F] max-w-md mx-auto">
            Discover our latest 18k gold rings, diamond pendants, and heirloom bracelets.
          </p>
          <Link
            to="/products"
            className="inline-block px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#E5DDD0] p-4 sm:p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center"
              >
                <Link
                  to={`/products/${item.product.id}`}
                  className="w-24 h-28 bg-[#EAE2D7] shrink-0 overflow-hidden"
                >
                  <LuxuryImage
                    src={item.product.images?.[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#9B7F4E]">
                    {item.product.category}
                  </p>
                  <Link
                    to={`/products/${item.product.id}`}
                    className="font-serif text-xl text-[#252321] hover:text-[#9B7F4E] block mt-0.5"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-[#6E675F] mt-1">
                    Size: {item.selectedSize} • Finish: {item.selectedColour}
                  </p>
                  <p className="text-sm font-medium text-[#252321] mt-2">
                    {formatPrice(item.product.price)}
                  </p>
                </div>

                {/* Qty Controls */}
                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="flex items-center border border-[#D8C3A5]">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-2 text-[#252321] hover:bg-[#F8F6F1]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-2 text-[#252321] hover:bg-[#F8F6F1]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[90px]">
                    <p className="text-sm font-medium text-[#252321]">
                      {formatPrice(item.product.price * item.quantity)}
                    </p>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-[#6E675F] hover:text-rose-700"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-[#E5DDD0] p-6 sm:p-8 space-y-6 sticky top-28">
              <h2 className="font-serif text-2xl text-[#252321] border-b border-[#EAE2D7] pb-4">
                Order Summary
              </h2>

              {/* Coupon */}
              <div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-[#F8F6F1] border border-[#B89B68] px-3.5 py-2.5 text-xs">
                    <span className="flex items-center gap-2 text-[#252321] font-medium">
                      <Tag className="w-3.5 h-3.5 text-[#B89B68]" />
                      {appliedCoupon.code} applied
                    </span>
                    <button onClick={removeCoupon} className="text-rose-700 hover:underline">
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Privilege code (e.g. ROSIQUE10)"
                      className="flex-1 px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#252321] text-white text-[10px] uppercase tracking-[0.16em]"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && <p className="text-xs text-rose-700 mt-1.5">{couponError}</p>}
              </div>

              <div className="space-y-3 text-sm border-b border-[#EAE2D7] pb-5">
                <div className="flex justify-between text-[#6E675F]">
                  <span>Subtotal</span>
                  <span className="text-[#252321]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#6E675F]">
                  <span>Insured Shipping</span>
                  <span className="text-[#252321]">
                    {shipping === 0 ? 'Complimentary' : formatPrice(shipping)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Privilege Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-xs uppercase tracking-[0.18em] text-[#6E675F]">
                  Grand Total
                </span>
                <span className="font-serif text-2xl text-[#252321]">
                  {formatPrice(grandTotal)}
                </span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-[#252321] text-white text-xs uppercase tracking-[0.22em] hover:bg-[#9B7F4E] transition-colors flex items-center justify-center gap-2.5"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
