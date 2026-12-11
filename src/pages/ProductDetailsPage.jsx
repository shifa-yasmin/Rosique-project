import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Sparkles,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { productService, reviewService } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice, formatDate } from '../utils/formatters';
import LuxuryImage from '../components/LuxuryImage';
import ProductCard from '../components/ProductCard';

const CATEGORY_GALLERY_EXTRAS = {
  Rings: ['/images/rings/ring-02.jpg', '/images/rings/ring-03.jpg', '/images/editorial-banner.jpg', '/images/brand-story.jpg'],
  Necklaces: ['/images/necklaces/necklace-02.jpg', '/images/necklaces/necklace-03.jpg', '/images/editorial-banner.jpg', '/images/hero-banner.jpg'],
  Earrings: ['/images/earrings/earrings-02.jpg', '/images/earrings/earrings-03.jpg', '/images/editorial-banner.jpg', '/images/brand-story.jpg'],
  Bracelets: ['/images/bracelets/bracelet-02.jpg', '/images/bracelets/bracelet-03.jpg', '/images/editorial-banner.jpg', '/images/brand-story.jpg'],
};

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColour, setSelectedColour] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [buyingNow, setBuyingNow] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const loadProduct = async () => {
      setLoading(true);
      try {
        const [prod, allProds, prodReviews] = await Promise.all([
          productService.getById(id),
          productService.getAll(),
          reviewService.getAll({ productId: id, status: 'approved' }),
        ]);
        setProduct(prod);
        setSelectedSize(prod.sizeOptions?.[0] || 'Standard');
        setSelectedColour(prod.colourOptions?.[0] || 'Yellow Gold');
        setActiveImage(0);
        setQuantity(1);
        setReviews(prodReviews);
        setRelated(
          allProds.filter((p) => p.category === prod.category && p.id !== prod.id).slice(0, 4)
        );
      } catch (err) {
        console.error('Failed to load product:', err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  // Build 5-image gallery per product so 4-5 clickable thumbnails are always available
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const base = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
    const extras = CATEGORY_GALLERY_EXTRAS[product.category] || [
      '/images/editorial-banner.jpg',
      '/images/brand-story.jpg',
    ];
    const combined = [...base];
    for (const img of extras) {
      if (combined.length >= 5) break;
      if (!combined.includes(img)) {
        combined.push(img);
      }
    }
    return combined.slice(0, 5);
  }, [product]);

  const handleAddToCart = async () => {
    await addToCart(product, quantity, selectedSize, selectedColour);
  };

  const handleBuyNow = async () => {
    setBuyingNow(true);
    try {
      const ok = await addToCart(product, quantity, selectedSize, selectedColour);
      if (ok) {
        navigate('/checkout');
      }
    } finally {
      setBuyingNow(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to submit a review.', 'info');
      return;
    }
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const created = await reviewService.create({
        id: `rev-${Date.now()}`,
        productId: product.id,
        userId: user.id,
        username: user.username,
        rating: reviewRating,
        comment: reviewComment.trim(),
        status: 'approved',
        createdAt: new Date().toISOString(),
      });
      setReviews((prev) => [created, ...prev]);
      setReviewComment('');
      showToast('Thank you for sharing your reflection.');
    } catch {
      showToast('Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 aspect-[4/5] bg-[#EAE2D7]/60 animate-pulse" />
          <div className="lg:col-span-5 space-y-5 pt-4">
            <div className="h-4 bg-[#EAE2D7]/60 w-1/3 animate-pulse" />
            <div className="h-10 bg-[#EAE2D7]/60 w-3/4 animate-pulse" />
            <div className="h-6 bg-[#EAE2D7]/60 w-1/4 animate-pulse" />
            <div className="h-28 bg-[#EAE2D7]/40 w-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#252321]">Creation Not Found</h1>
        <Link
          to="/products"
          className="inline-block px-7 py-3 bg-[#252321] text-white text-xs uppercase tracking-[0.2em]"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  const outOfStock = !product.available || product.stock <= 0;
  const wishlisted = isInWishlist(product.id);
  const savings =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div className="bg-[#F8F6F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
        {/* Breadcrumb */}
        <nav className="text-[11px] uppercase tracking-[0.2em] text-[#6E675F] mb-8 flex flex-wrap items-center gap-2">
          <Link to="/" className="hover:text-[#252321] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#252321] transition-colors">
            Jewellery
          </Link>
          <span>/</span>
          <Link
            to={`/category/${product.category}`}
            className="hover:text-[#252321] transition-colors"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#252321] truncate">{product.name}</span>
        </nav>

        {/* Main Editorial Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 mb-24">
          {/* Left: Large Gallery + 4-5 Clickable Thumbnails */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Clickable Thumbnails Strip */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible sm:w-20 shrink-0 pb-1 sm:pb-0">
              {galleryImages.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`w-16 sm:w-20 aspect-[4/5] bg-[#EAE2D7] overflow-hidden border transition-all duration-300 shrink-0 ${
                    activeImage === idx
                      ? 'border-[#252321] ring-1 ring-[#252321] opacity-100'
                      : 'border-[#E5DDD0] opacity-60 hover:opacity-100'
                  }`}
                >
                  <LuxuryImage
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Large Active Image Frame */}
            <div className="relative flex-1 aspect-[4/5] bg-[#EAE2D7]/60 border border-[#E5DDD0] overflow-hidden group">
              <LuxuryImage
                src={galleryImages[activeImage] || product.images?.[0]}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />

              {/* Subtle Editorial Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 pointer-events-none">
                {outOfStock ? (
                  <span className="bg-[#252321] text-white text-[10px] uppercase tracking-[0.2em] px-3 py-1">
                    Sold Out
                  </span>
                ) : product.newArrival ? (
                  <span className="bg-white/95 text-[#252321] text-[10px] uppercase tracking-[0.2em] px-3 py-1 border border-[#E5DDD0]">
                    New Arrival
                  </span>
                ) : product.bestSeller ? (
                  <span className="bg-[#F8F6F1]/95 text-[#9B7F4E] text-[10px] uppercase tracking-[0.2em] px-3 py-1 border border-[#D8C3A5]">
                    Signature Piece
                  </span>
                ) : null}
              </div>

              {/* Gallery Prev / Next Controls */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImage((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/85 hover:bg-[#252321] text-[#252321] hover:text-white border border-[#E5DDD0] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImage((prev) => (prev + 1) % galleryImages.length)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/85 hover:bg-[#252321] text-[#252321] hover:text-white border border-[#E5DDD0] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-4 right-4 bg-white/90 border border-[#E5DDD0] px-2.5 py-1 text-[10px] tracking-[0.2em] text-[#252321]">
                    0{activeImage + 1} / 0{galleryImages.length}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right: Editorial Details & Purchase Controls */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">
                  {product.category} {product.subcategory ? `• ${product.subcategory}` : ''}
                </p>
                {product.rating && (
                  <span className="text-xs text-[#6E675F] flex items-center gap-1">
                    <span className="text-[#B89B68]">★</span> {product.rating} (
                    {reviews.length || product.reviewCount || 0})
                  </span>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-[#252321] font-normal leading-[1.12] mb-4">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-medium text-[#252321]">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="text-base text-[#6E675F] line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.18em] px-2 py-0.5 bg-[#EAE2D7] text-[#9B7F4E]">
                      Save {savings}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-[#6E675F] mt-1">
                Inclusive of all taxes • Complimentary insured shipping
              </p>
            </div>

            <p className="text-sm text-[#6E675F] leading-relaxed border-y border-[#E5DDD0] py-5">
              {product.description}
            </p>

            {/* Colour / Finish Selection */}
            {product.colourOptions?.length > 0 && (
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2.5">
                  Metal Finish: <span className="text-[#252321] font-medium">{selectedColour}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colourOptions.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setSelectedColour(col)}
                      className={`px-4 py-2 text-xs border transition-colors ${
                        selectedColour === col
                          ? 'border-[#252321] bg-[#252321] text-white'
                          : 'border-[#D8C3A5] bg-white text-[#252321] hover:border-[#252321]'
                      }`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizeOptions?.length > 0 && (
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2.5">
                  Size: <span className="text-[#252321] font-medium">{selectedSize}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizeOptions.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[46px] px-3.5 py-2 text-xs border transition-colors ${
                        selectedSize === sz
                          ? 'border-[#252321] bg-[#252321] text-white'
                          : 'border-[#D8C3A5] bg-white text-[#252321] hover:border-[#252321]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Primary Purchase Actions */}
            <div className="space-y-3 pt-1">
              {!outOfStock ? (
                <>
                  <div className="flex items-stretch gap-3">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-[#D8C3A5] bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-3.5 py-3.5 text-[#252321] hover:bg-[#F8F6F1] transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span
                        data-testid="quantity-value"
                        className="w-10 text-center text-sm font-medium text-[#252321]"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                        className="px-3.5 py-3.5 text-[#252321] hover:bg-[#F8F6F1] transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="flex-1 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors flex items-center justify-center gap-2.5"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Cart
                    </button>
                  </div>

                  {/* Buy Now + Wishlist Row */}
                  <div className="flex gap-3">
                    <button
                      type="button"
                      disabled={buyingNow}
                      onClick={handleBuyNow}
                      className="flex-1 py-3.5 bg-[#B89B68] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      <Zap className="w-4 h-4" />
                      {buyingNow ? 'Preparing Checkout...' : 'Buy Now'}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                      className={`px-5 py-3.5 border text-xs uppercase tracking-[0.18em] transition-colors flex items-center justify-center gap-2 ${
                        wishlisted
                          ? 'bg-[#252321] text-white border-[#252321]'
                          : 'bg-white text-[#252321] border-[#252321] hover:bg-[#EAE2D7]/50'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                      <span className="hidden sm:inline">
                        {wishlisted ? 'Wishlisted' : 'Wishlist'}
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 bg-rose-50 border border-rose-200 text-xs text-rose-800 text-center uppercase tracking-widest">
                    Currently Out of Stock
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    className="w-full py-3.5 bg-white border border-[#252321] text-[#252321] text-xs uppercase tracking-[0.2em] hover:bg-[#EAE2D7]/50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#252321]' : ''}`} />
                    {wishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
                  </button>
                </div>
              )}
            </div>

            {/* Specifications */}
            <div className="bg-white border border-[#E5DDD0] p-5 space-y-3">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#9B7F4E]">
                Atelier Specifications
              </p>
              <div className="grid grid-cols-2 gap-y-2 text-xs">
                <span className="text-[#6E675F]">SKU</span>
                <span className="text-[#252321] font-medium">{product.sku}</span>
                <span className="text-[#6E675F]">Material</span>
                <span className="text-[#252321]">{product.material}</span>
                <span className="text-[#6E675F]">Weight</span>
                <span className="text-[#252321]">{product.weight}</span>
                <span className="text-[#6E675F]">Availability</span>
                <span className={outOfStock ? 'text-rose-700 font-medium' : 'text-emerald-800 font-medium'}>
                  {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} left)`}
                </span>
              </div>
            </div>

            {/* Maison Assurances */}
            <div className="border-t border-[#E5DDD0] pt-4 space-y-2.5 text-xs text-[#6E675F]">
              <div className="flex items-center gap-3">
                <Truck className="w-4 h-4 text-[#B89B68] shrink-0" />
                <span>Complimentary insured express shipping over ₹25,000</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-[#B89B68] shrink-0" />
                <span>Hallmarked 18k recycled gold &amp; certified authenticity</span>
              </div>
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-[#B89B68] shrink-0" />
                <span>Delivered in signature ROSIQUE velvet presentation box</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <section className="border-t border-[#E5DDD0] pt-16 mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-2">
                Client Reflections
              </p>
              <h2 className="font-serif text-3xl text-[#252321] mb-4">
                Reviews ({reviews.length})
              </h2>
              <form
                onSubmit={handleReviewSubmit}
                className="bg-white border border-[#E5DDD0] p-6 space-y-4"
              >
                <p className="text-xs uppercase tracking-[0.16em] text-[#252321]">Write a Review</p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`text-lg ${
                        star <= reviewRating ? 'text-[#B89B68]' : 'text-[#D8C3A5]/40'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your impression of this piece..."
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm focus:outline-none"
                  required
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-[0.18em] hover:bg-[#9B7F4E] transition-colors"
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-[#6E675F] py-6">
                  No reviews yet for this piece. Be the first to share your thoughts.
                </p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="bg-white border border-[#E5DDD0] p-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm text-[#252321]">{rev.username}</span>
                      <span className="text-[11px] text-[#6E675F]">{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="text-xs text-[#B89B68] mb-2">{'★'.repeat(rev.rating)}</div>
                    <p className="text-sm text-[#6E675F] leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products Section */}
        {related.length > 0 && (
          <section className="border-t border-[#E5DDD0] pt-16">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-2">
                  Curated Pairing
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] font-normal">
                  Related Creations
                </h2>
              </div>
              <Link
                to={`/category/${product.category}`}
                className="text-xs uppercase tracking-[0.18em] text-[#252321] border-b border-[#252321] pb-1 hover:text-[#9B7F4E]"
              >
                View All {product.category}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailsPage;
