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

  const loadWishlist = useCallback(async () => {
    if (!user) {
      setWishlistItems([]);
      return;
    }
    setLoading(true);
    try {
      const [rows, products] = await Promise.all([
        wishlistService.getAll({ userId: user.id }),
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
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const isInWishlist = useCallback(
    (productId) => wishlistItems.some((item) => item.productId === productId),
    [wishlistItems]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      if (!user) {
        showToast('Please sign in to save pieces to your wishlist.', 'info');
        return false;
      }
      const existing = wishlistItems.find((item) => item.productId === product.id);
      if (existing) {
        await wishlistService.remove(existing.id);
        await loadWishlist();
        showToast(`${product.name} removed from wishlist.`, 'info');
        return false;
      }
      await wishlistService.create({
        id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.id,
        productId: product.id,
        addedAt: new Date().toISOString(),
      });
      await loadWishlist();
      showToast(`${product.name} saved to your wishlist.`);
      return true;
    },
    [user, wishlistItems, loadWishlist, showToast]
  );

  const removeFromWishlist = useCallback(
    async (wishlistId) => {
      await wishlistService.remove(wishlistId);
      await loadWishlist();
      showToast('Removed from wishlist.', 'info');
    },
    [loadWishlist, showToast]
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
        reloadWishlist: loadWishlist,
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
