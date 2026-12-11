import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistService, productService } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const activeUserId = user?.id || 'guest';

  const loadWishlist = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const [rows, products] = await Promise.all([
        wishlistService.getAll({ userId: activeUserId }),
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
      setWishlistItems(enriched);
    } catch (err) {
      console.error('Failed to load wishlist:', err);
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [activeUserId]);

  useEffect(() => {
    loadWishlist(true);
  }, [loadWishlist]);

  const isInWishlist = useCallback(
    (productId) => wishlistItems.some((item) => item.productId === productId),
    [wishlistItems]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      const existing = wishlistItems.find((item) => item.productId === product.id);
      if (existing) {
        await wishlistService.remove(existing.id);
        setWishlistItems((prev) => prev.filter((item) => item.id !== existing.id));
        showToast(`${product.name} removed from wishlist.`, 'info');
        return false;
      }
      const created = await wishlistService.create({
        id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeUserId,
        productId: product.id,
        addedAt: new Date().toISOString(),
      });
      setWishlistItems((prev) => [...prev, { ...created, product }]);
      showToast(`${product.name} saved to your wishlist.`);
      return true;
    },
    [activeUserId, wishlistItems, showToast]
  );

  const removeFromWishlist = useCallback(
    async (wishlistId) => {
      await wishlistService.remove(wishlistId);
      setWishlistItems((prev) => prev.filter((item) => item.id !== wishlistId));
      showToast('Removed from wishlist.', 'info');
    },
    [showToast]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        loading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        reloadWishlist: () => loadWishlist(false),
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
