import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { cartService, productService, couponService } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [cartItems, setCartItems] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeUserId = user?.id || 'guest';

  const loadCart = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const [rows, products] = await Promise.all([
        cartService.getAll({ userId: activeUserId }),
        productService.getAll(),
      ]);
      const productMap = new Map(products.map((p) => [p.id, p]));
      const enriched = rows
        .map((row) => {
          const product = productMap.get(row.productId);
          if (!product) return null;
          return { ...row, product };
        })
        .filter(Boolean);
      setCartItems(enriched);
    } catch (err) {
      console.error('Failed to load cart:', err);
    } finally {
      setLoading(false);
    }
  }, [activeUserId]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = useCallback(
    async (product, quantity = 1, selectedSize = '', selectedColour = '') => {
      if (!product.available || product.stock <= 0) {
        showToast('This piece is currently out of stock.', 'error');
        return false;
      }

      const size = selectedSize || product.sizeOptions?.[0] || 'Standard';
      const colour = selectedColour || product.colourOptions?.[0] || 'Yellow Gold';

      const existing = cartItems.find(
        (item) =>
          item.productId === product.id &&
          item.selectedSize === size &&
          item.selectedColour === colour
      );

      if (existing) {
        const nextQty = existing.quantity + quantity;
        if (nextQty > product.stock) {
          showToast(`Only ${product.stock} piece(s) available in stock.`, 'error');
          return false;
        }
        await cartService.update(existing.id, { quantity: nextQty });
        setCartItems((prev) =>
          prev.map((item) => (item.id === existing.id ? { ...item, quantity: nextQty } : item))
        );
      } else {
        if (quantity > product.stock) {
          showToast(`Only ${product.stock} piece(s) available in stock.`, 'error');
          return false;
        }
        const newRow = {
          id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userId: activeUserId,
          productId: product.id,
          quantity,
          selectedSize: size,
          selectedColour: colour,
        };
        const created = await cartService.create(newRow);
        setCartItems((prev) => [...prev, { ...created, product }]);
      }

      showToast(`${product.name} added to your shopping bag.`);
      return true;
    },
    [activeUserId, cartItems, showToast]
  );

  const updateQuantity = useCallback(
    async (cartId, nextQty) => {
      const target = cartItems.find((i) => i.id === cartId);
      if (!target) return;
      if (nextQty <= 0) {
        await cartService.remove(cartId);
        setCartItems((prev) => prev.filter((item) => item.id !== cartId));
        return;
      }
      if (nextQty > target.product.stock) {
        showToast(`Maximum available stock is ${target.product.stock}.`, 'error');
        return;
      }
      await cartService.update(cartId, { quantity: nextQty });
      setCartItems((prev) =>
        prev.map((item) => (item.id === cartId ? { ...item, quantity: nextQty } : item))
      );
    },
    [cartItems, showToast]
  );

  const removeFromCart = useCallback(
    async (cartId) => {
      await cartService.remove(cartId);
      setCartItems((prev) => prev.filter((item) => item.id !== cartId));
      showToast('Item removed from bag.', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(async () => {
    await Promise.all(cartItems.map((item) => cartService.remove(item.id)));
    setCartItems([]);
    setAppliedCoupon(null);
  }, [cartItems]);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems]
  );

  const shipping = useMemo(() => {
    if (cartItems.length === 0) return 0;
    return subtotal >= 25000 ? 0 : 1200;
  }, [cartItems.length, subtotal]);

  const discount = useMemo(() => {
    if (!appliedCoupon || subtotal === 0) return 0;
    if (subtotal < appliedCoupon.minOrderAmount) return 0;
    if (appliedCoupon.type === 'percentage') {
      return Math.round((subtotal * appliedCoupon.value) / 100);
    }
    return Math.min(appliedCoupon.value, subtotal);
  }, [appliedCoupon, subtotal]);

  const grandTotal = Math.max(0, subtotal + shipping - discount);
  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const applyCouponCode = useCallback(
    async (code) => {
      const clean = code.trim().toUpperCase();
      if (!clean) throw new Error('Please enter a coupon code.');
      const all = await couponService.getAll({ code: clean });
      const found = all.find((c) => c.code.toUpperCase() === clean);
      if (!found || !found.active) {
        throw new Error('This coupon code is invalid or inactive.');
      }
      if (found.expiryDate && new Date(found.expiryDate) < new Date()) {
        throw new Error('This coupon code has expired.');
      }
      if (subtotal < found.minOrderAmount) {
        throw new Error(`Minimum order of ₹${found.minOrderAmount.toLocaleString('en-IN')} required.`);
      }
      setAppliedCoupon(found);
      showToast(`Coupon ${found.code} applied.`);
      return found;
    },
    [subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Coupon removed.', 'info');
  }, [showToast]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        loading,
        subtotal,
        shipping,
        discount,
        grandTotal,
        appliedCoupon,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCouponCode,
        removeCoupon,
        reloadCart: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
