import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../utils/formatters';
import LuxuryImage from '../components/LuxuryImage';

const WishlistPage = () => {
  const { wishlistItems, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = async (item) => {
    const ok = await addToCart(item.product, 1);
    if (ok) {
      await removeFromWishlist(item.id);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs uppercase tracking-widest text-[#6E675F]">
        Loading your wishlist...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
      <div className="border-b border-[#E5DDD0] pb-6 mb-10 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-2">
            Saved Creations
          </p>
          <h1 className="font-serif text-4xl text-[#252321] font-normal">My Wishlist</h1>
        </div>
        <span className="text-xs uppercase tracking-[0.18em] text-[#6E675F]">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'Piece' : 'Pieces'}
        </span>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="bg-white border border-[#E5DDD0] py-20 text-center space-y-5">
          <Heart className="w-10 h-10 text-[#D8C3A5] mx-auto" />
          <h2 className="font-serif text-3xl text-[#252321]">Your Wishlist is Empty</h2>
          <p className="text-sm text-[#6E675F] max-w-md mx-auto">
            Curate your personal collection of fine 18k gold and diamond pieces as you explore the
            maison.
          </p>
          <Link
            to="/products"
            className="inline-block px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors"
          >
            Explore Jewellery
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {wishlistItems.map((item) => {
            const p = item.product;
            const outOfStock = !p.available || p.stock <= 0;
            return (
              <div key={item.id} className="bg-white border border-[#E5DDD0] flex flex-col">
                <Link to={`/products/${p.id}`} className="aspect-[4/5] bg-[#EAE2D7] overflow-hidden">
                  <LuxuryImage
                    src={p.images?.[0]}
                    alt={p.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E675F]">
                    {p.category}
                  </span>
                  <Link
                    to={`/products/${p.id}`}
                    className="font-serif text-lg text-[#252321] mt-1 mb-2 hover:text-[#9B7F4E]"
                  >
                    {p.name}
                  </Link>
                  <p className="text-sm font-medium text-[#252321] mb-4">
                    {formatPrice(p.price)}
                  </p>

                  <div className="mt-auto flex gap-2">
                    <button
                      onClick={() => handleMoveToCart(item)}
                      disabled={outOfStock}
                      className="flex-1 py-2.5 bg-[#252321] text-white text-[11px] uppercase tracking-[0.16em] hover:bg-[#9B7F4E] transition-colors disabled:opacity-40 flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {outOfStock ? 'Sold Out' : 'Move to Bag'}
                    </button>
                    <button
                      onClick={() => removeFromWishlist(item.id)}
                      className="p-2.5 border border-[#D8C3A5] text-[#6E675F] hover:text-rose-700 hover:border-rose-300"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
