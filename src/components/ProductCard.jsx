import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { formatPrice } from '../utils/formatters';
import { useWishlist } from '../contexts/WishlistContext';
import LuxuryImage from './LuxuryImage';
import QuickAddModal from './QuickAddModal';

const ProductCard = ({ product }) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [modalOpen, setModalOpen] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const outOfStock = !product.available || product.stock <= 0;

  return (
    <>
      <div className="group flex flex-col">
        {/* Image Frame */}
        <div className="relative aspect-[4/5] bg-[#EAE2D7]/60 overflow-hidden mb-4">
          <Link to={`/products/${product.id}`} className="block w-full h-full">
            <LuxuryImage
              src={product.images?.[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </Link>

          {/* Minimal Editorial Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
            {outOfStock ? (
              <span className="bg-[#252321] text-white text-[10px] uppercase tracking-[0.18em] px-2.5 py-1">
                Sold Out
              </span>
            ) : product.newArrival ? (
              <span className="bg-white/95 text-[#252321] text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 border border-[#E5DDD0]">
                New
              </span>
            ) : product.bestSeller ? (
              <span className="bg-[#F8F6F1]/95 text-[#9B7F4E] text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 border border-[#D8C3A5]">
                Signature
              </span>
            ) : null}
          </div>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product);
            }}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center transition-all duration-300 border ${
              wishlisted
                ? 'bg-[#252321] text-white border-[#252321]'
                : 'bg-white/90 text-[#252321] border-[#E5DDD0] hover:bg-[#252321] hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>

          {/* Add to Cart Quick Modal Trigger (does not navigate to /products/:id) */}
          {!outOfStock && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setModalOpen(true);
              }}
              className="absolute inset-x-3 bottom-3 py-2.5 bg-white/95 hover:bg-[#252321] text-[#252321] hover:text-white border border-[#E5DDD0] text-[11px] uppercase tracking-[0.18em] flex items-center justify-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Cart
            </button>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col flex-1">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E675F] mb-1">
            {product.category}
          </span>
          <Link
            to={`/products/${product.id}`}
            className="font-serif text-lg text-[#252321] hover:text-[#9B7F4E] transition-colors leading-snug mb-1.5"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-2.5 mt-auto">
            <span className="text-sm font-medium text-[#252321]">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-[#6E675F] line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>

      <QuickAddModal
        product={product}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

export default ProductCard;
