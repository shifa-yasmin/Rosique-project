import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, CreditCard, Banknote, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import {
  addressService,
  orderService,
  paymentService,
  productService,
  inventoryLogService,
} from '../services/api';
import {
  RAZORPAY_TEST_KEY,
  generateDemoOrderId,
  generateDemoTransactionId,
} from '../services/razorpayService';
import { formatPrice } from '../utils/formatters';
import LuxuryImage from '../components/LuxuryImage';

const CheckoutPage = () => {
  const { user } = useAuth();
  const {
    cartItems,
    subtotal,
    shipping,
    discount,
    grandTotal,
    appliedCoupon,
    clearCart,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [customer, setCustomer] = useState({
    fullName: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [razorpayModalOpen, setRazorpayModalOpen] = useState(false);
  const [razorpayError, setRazorpayError] = useState('');

  useEffect(() => {
    if (user) {
      addressService.getAll({ userId: user.id }).then((addrs) => {
        setSavedAddresses(addrs);
        const def = addrs.find((a) => a.isDefault) || addrs[0];
        if (def) {
          setAddress({
            street: def.street || '',
            city: def.city || '',
            state: def.state || '',
            pincode: def.pincode || '',
            landmark: def.landmark || '',
          });
          if (def.phone && !customer.phone) {
            setCustomer((c) => ({ ...c, phone: def.phone }));
          }
        }
      });
    }
  }, [user]);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-serif text-3xl text-[#252321]">Your Bag is Empty</h1>
        <p className="text-sm text-[#6E675F]">Add fine jewellery pieces before proceeding to checkout.</p>
        <Link
          to="/products"
          className="inline-block px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em]"
        >
          Explore Creations
        </Link>
      </div>
    );
  }

  const validateStep1 = () => {
    if (!customer.fullName.trim() || !customer.email.trim() || !customer.phone.trim()) {
      showToast('Please enter your full name, email, and phone number.', 'error');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!address.street.trim() || !address.city.trim() || !address.state.trim() || !address.pincode.trim()) {
      showToast('Please complete all required delivery address fields.', 'error');
      return false;
    }
    if (!/^\d{6}$/.test(address.pincode.trim())) {
      showToast('Please enter a valid 6-digit pincode.', 'error');
      return false;
    }
    return true;
  };

  const finalizeOrder = async ({ method, paymentStatus, transactionId }) => {
    if (placingOrder) return; // Prevent duplicate order creation
    setPlacingOrder(true);
    try {
      const orderId = generateDemoOrderId();
      const now = new Date().toISOString();

      const orderPayload = {
        id: orderId,
        userId: user.id,
        customerName: customer.fullName.trim(),
        customerEmail: customer.email.trim(),
        customerPhone: customer.phone.trim(),
        address: {
          street: address.street.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          pincode: address.pincode.trim(),
          landmark: address.landmark.trim(),
        },
        items: cartItems.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          image: item.product.images?.[0],
        })),
        subtotal,
        shipping,
        discount,
        couponCode: appliedCoupon?.code || '',
        totalAmount: grandTotal,
        paymentMethod: method,
        paymentStatus,
        orderStatus: method === 'Razorpay' ? 'Confirmed' : 'Pending',
        trackingNumber: method === 'Razorpay' ? `RSQ-TRK-${Math.floor(10000 + Math.random() * 90000)}` : '',
        createdAt: now,
        updatedAt: now,
      };

      await orderService.create(orderPayload);

      // Create linked payment record
      await paymentService.create({
        id: `pay-${Date.now()}`,
        orderId,
        userId: user.id,
        amount: grandTotal,
        method,
        status: paymentStatus === 'Paid' ? 'Success' : 'Pending',
        transactionId,
        createdAt: now,
      });

      // Deduct stock & log inventory change
      await Promise.all(
        cartItems.map(async (item) => {
          const nextStock = Math.max(0, item.product.stock - item.quantity);
          await productService.update(item.product.id, {
            stock: nextStock,
            available: nextStock > 0,
          });
          await inventoryLogService.create({
            id: `inv-${Date.now()}-${item.product.id}`,
            productId: item.product.id,
            productName: item.product.name,
            change: -item.quantity,
            newStock: nextStock,
            reason: `Order ${orderId}`,
            createdAt: now,
          });
        })
      );

      await clearCart();
      showToast('Order placed successfully.');
      navigate('/order-success', { state: { order: orderPayload }, replace: true });
    } catch (err) {
      console.error(err);
      showToast('Failed to place order. Please try again.', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handlePlaceOrderClick = () => {
    if (!validateStep1() || !validateStep2()) return;
    if (paymentMethod === 'COD') {
      finalizeOrder({
        method: 'COD',
        paymentStatus: 'Pending',
        transactionId: `COD-${Date.now().toString().slice(-6)}`,
      });
    } else {
      setRazorpayError('');
      setRazorpayModalOpen(true);
    }
  };

  const handleRazorpaySimulateSuccess = async () => {
    setRazorpayModalOpen(false);
    await finalizeOrder({
      method: 'Razorpay',
      paymentStatus: 'Paid',
      transactionId: generateDemoTransactionId(),
    });
  };

  const handleRazorpaySimulateFailure = async () => {
    setRazorpayError('Payment declined by issuing bank (Demo Simulation). Please retry or choose Cash on Delivery.');
    await paymentService.create({
      id: `pay-fail-${Date.now()}`,
      orderId: 'UNPAID-ATTEMPT',
      userId: user.id,
      amount: grandTotal,
      method: 'Razorpay',
      status: 'Failed',
      transactionId: generateDemoTransactionId(),
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <div className="mb-10">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-2">
          ROSIQUE Checkout
        </p>
        <h1 className="font-serif text-4xl text-[#252321] font-normal">Complete Your Acquisition</h1>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2 mb-10 border-b border-[#E5DDD0] pb-4">
        {[
          { num: 1, label: 'Client Details' },
          { num: 2, label: 'Delivery Address' },
          { num: 3, label: 'Order Review' },
          { num: 4, label: 'Payment' },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => s.num < step && setStep(s.num)}
            className={`text-left py-2 border-b-2 transition-colors ${
              step === s.num
                ? 'border-[#252321] text-[#252321]'
                : step > s.num
                ? 'border-[#B89B68] text-[#9B7F4E]'
                : 'border-transparent text-[#6E675F]'
            }`}
          >
            <span className="text-[10px] uppercase tracking-[0.18em] block">Step {s.num}</span>
            <span className="text-xs sm:text-sm font-medium">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Form Steps */}
        <div className="lg:col-span-8 bg-white border border-[#E5DDD0] p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl text-[#252321] mb-4">1. Customer Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                    className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="+91 98111 45678"
                  className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
                  required
                />
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => validateStep1() && setStep(2)}
                  className="px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E]"
                >
                  Continue to Delivery
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl text-[#252321] mb-4">2. Delivery Address</h2>
              {savedAddresses.length > 0 && (
                <div className="mb-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                    Saved Addresses
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {savedAddresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setAddress({
                            street: a.street,
                            city: a.city,
                            state: a.state,
                            pincode: a.pincode,
                            landmark: a.landmark || '',
                          })
                        }
                        className="px-3 py-2 text-xs bg-[#F8F6F1] border border-[#D8C3A5] hover:border-[#252321]"
                      >
                        {a.label || 'Address'} — {a.city}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                  Street Address
                </label>
                <input
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                    State
                  </label>
                  <input
                    type="text"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={address.landmark}
                  onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3.5 border border-[#D8C3A5] text-xs uppercase tracking-[0.18em]"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => validateStep2() && setStep(3)}
                  className="px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E]"
                >
                  Review Order
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl text-[#252321]">3. Order Summary</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8F6F1] p-4 border border-[#E5DDD0] text-xs">
                <div>
                  <p className="uppercase tracking-wider text-[#9B7F4E] mb-1">Client</p>
                  <p className="font-medium text-[#252321]">{customer.fullName}</p>
                  <p className="text-[#6E675F]">{customer.email}</p>
                  <p className="text-[#6E675F]">{customer.phone}</p>
                </div>
                <div>
                  <p className="uppercase tracking-wider text-[#9B7F4E] mb-1">Ship To</p>
                  <p className="text-[#252321]">{address.street}</p>
                  <p className="text-[#6E675F]">
                    {address.city}, {address.state} — {address.pincode}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#EAE2D7]">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-3 flex items-center gap-4">
                    <LuxuryImage
                      src={item.product.images?.[0]}
                      alt={item.product.name}
                      className="w-14 h-16 object-cover bg-[#EAE2D7]"
                    />
                    <div className="flex-1">
                      <p className="font-serif text-base text-[#252321]">{item.product.name}</p>
                      <p className="text-xs text-[#6E675F]">
                        Qty: {item.quantity} • Size: {item.selectedSize}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-[#252321]">
                      {formatPrice(item.product.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3.5 border border-[#D8C3A5] text-xs uppercase tracking-[0.18em]"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E]"
                >
                  Proceed to Payment
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl text-[#252321]">4. Payment Method</h2>

              <div className="space-y-3">
                <label
                  className={`flex items-start gap-4 p-5 border cursor-pointer transition-colors ${
                    paymentMethod === 'Razorpay'
                      ? 'border-[#252321] bg-[#F8F6F1]'
                      : 'border-[#E5DDD0] bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Razorpay'}
                    onChange={() => setPaymentMethod('Razorpay')}
                    className="mt-1 accent-[#252321]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#B89B68]" />
                      <span className="text-sm font-medium text-[#252321]">
                        Razorpay (Test / Demo Checkout)
                      </span>
                    </div>
                    <p className="text-xs text-[#6E675F] mt-1">
                      Cards, UPI, Netbanking — simulated test-mode gateway for local JSON Server demo.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-4 p-5 border cursor-pointer transition-colors ${
                    paymentMethod === 'COD'
                      ? 'border-[#252321] bg-[#F8F6F1]'
                      : 'border-[#E5DDD0] bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="mt-1 accent-[#252321]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-[#B89B68]" />
                      <span className="text-sm font-medium text-[#252321]">
                        Cash on Delivery (COD)
                      </span>
                    </div>
                    <p className="text-xs text-[#6E675F] mt-1">
                      Pay upon insured hand-delivery at your residence. Payment status starts as Pending.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3.5 border border-[#D8C3A5] text-xs uppercase tracking-[0.18em]"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={placingOrder}
                  onClick={handlePlaceOrderClick}
                  className="flex-1 py-4 bg-[#252321] text-white text-xs uppercase tracking-[0.22em] hover:bg-[#9B7F4E] transition-colors disabled:opacity-60"
                >
                  {placingOrder
                    ? 'Processing...'
                    : paymentMethod === 'Razorpay'
                    ? `Pay ${formatPrice(grandTotal)} with Razorpay (Demo)`
                    : `Place COD Order (${formatPrice(grandTotal)})`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Totals Sidebar */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-[#E5DDD0] p-6 space-y-4 sticky top-28">
            <h3 className="font-serif text-xl text-[#252321] border-b border-[#EAE2D7] pb-3">
              Bag Total
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#6E675F]">
                <span>Items ({cartItems.reduce((s, i) => s + i.quantity, 0)})</span>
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
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="border-t border-[#EAE2D7] pt-3 flex justify-between items-baseline">
                <span className="text-xs uppercase tracking-widest text-[#6E675F]">Total</span>
                <span className="font-serif text-2xl text-[#252321]">{formatPrice(grandTotal)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#6E675F] pt-2">
              <ShieldCheck className="w-4 h-4 text-[#B89B68] shrink-0" />
              <span>100% Insured &amp; Hallmarked Delivery</span>
            </div>
          </div>
        </div>
      </div>

      {/* Razorpay Test Mode Checkout Modal */}
      {razorpayModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full border border-[#D8C3A5] shadow-2xl overflow-hidden">
            <div className="bg-[#252321] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#D8C3A5]">
                  Razorpay Test Mode
                </p>
                <p className="font-serif text-xl">ROSIQUE Fine Jewellery</p>
              </div>
              <button
                onClick={() => {
                  setRazorpayModalOpen(false);
                  showToast('Payment cancelled.', 'info');
                }}
                className="text-[#D8C3A5] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex justify-between items-center bg-[#F8F6F1] p-4 border border-[#E5DDD0]">
                <span className="text-xs uppercase tracking-wider text-[#6E675F]">Payable Amount</span>
                <span className="font-serif text-2xl text-[#252321]">{formatPrice(grandTotal)}</span>
              </div>

              <div className="text-[11px] text-[#6E675F] bg-amber-50 border border-amber-200 p-3 leading-relaxed">
                <strong>Test Mode Notice ({RAZORPAY_TEST_KEY}):</strong> This is a local demo
                simulation. Production Razorpay requires a trusted backend to create orders and
                verify HMAC signatures.
              </div>

              {razorpayError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{razorpayError}</span>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  onClick={handleRazorpaySimulateSuccess}
                  disabled={placingOrder}
                  className="w-full py-3.5 bg-emerald-800 text-white text-xs uppercase tracking-[0.18em] hover:bg-emerald-900 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Simulate Payment Success
                </button>
                <button
                  onClick={handleRazorpaySimulateFailure}
                  disabled={placingOrder}
                  className="w-full py-3 border border-rose-300 text-rose-800 text-xs uppercase tracking-[0.18em] hover:bg-rose-50"
                >
                  Simulate Payment Failure
                </button>
                <button
                  onClick={() => {
                    setRazorpayModalOpen(false);
                    showToast('Payment cancelled by user.', 'info');
                  }}
                  className="w-full py-2.5 text-xs uppercase tracking-[0.18em] text-[#6E675F] hover:text-[#252321]"
                >
                  Cancel Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
