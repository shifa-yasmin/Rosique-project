import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingBag, ShieldCheck, Truck, Sparkles, Minus, Plus } from 'lucide-react';
import { productService, reviewService } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice, formatDate } from '../utils/formatters';
import LuxuryImage from '../components/LuxuryImage';
import ProductCard from '../components/ProductCard';

const ProductDetailsPage = () => {
  const { id } = useParams();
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

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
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
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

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
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[4/5] bg-[#EAE2D7]/50 animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-[#EAE2D7]/50 w-2/3 animate-pulse" />
            <div className="h-6 bg-[#EAE2D7]/50 w-1/3 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#252321]">Creation Not Found</h1>
        <Link to="/products" className="inline-block px-6 py-3 bg-[#252321] text-white text-xs uppercase tracking-widest">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const outOfStock = !product.available || product.stock <= 0;
  const wishlisted = isInWishlist(product.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      {/* Breadcrumb */}
      <nav className="text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-8 flex items-center gap-2">
        <Link to="/" className="hover:text-[#252321]">Home</Link>
        <span>/</span>
        <Link to={`/category/${product.category}`} className="hover:text-[#252321]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#252321] truncate">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/5] bg-[#EAE2D7]/60 overflow-hidden">
            <LuxuryImage
              src={product.images?.[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-square bg-[#EAE2D7] overflow-hidden border transition-all ${
                    activeImage === idx ? 'border-[#252321]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <LuxuryImage src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#9B7F4E] mb-2">
              {product.category} • {product.subcategory}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#252321] font-normal leading-tight mb-3">
              {product.name}
            </h1>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-medium text-[#252321]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-base text-[#6E675F] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-[#6E675F] leading-relaxed border-y border-[#E5DDD0] py-5">
            {product.description}
          </p>

          {/* Specifications */}
          <div className="grid grid-cols-2 gap-y-2.5 text-xs">
            <span className="text-[#6E675F] uppercase tracking-wider">SKU</span>
            <span className="text-[#252321] font-medium">{product.sku}</span>
            <span className="text-[#6E675F] uppercase tracking-wider">Material</span>
            <span className="text-[#252321]">{product.material}</span>
            <span className="text-[#6E675F] uppercase tracking-wider">Weight</span>
            <span className="text-[#252321]">{product.weight}</span>
            <span className="text-[#6E675F] uppercase tracking-wider">Availability</span>
            <span className={outOfStock ? 'text-rose-700 font-medium' : 'text-emerald-800 font-medium'}>
              {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
            </span>
          </div>

          {/* Colour Selection */}
          {product.colourOptions?.length > 0 && (
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2.5">
                Metal Finish: <span className="text-[#252321]">{selectedColour}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colourOptions.map((col) => (
                  <button
                    key={col}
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
                Size: <span className="text-[#252321]">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizeOptions.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[44px] px-3 py-2 text-xs border transition-colors ${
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

          {/* Quantity & Actions */}
          <div className="pt-2 space-y-3">
            {!outOfStock && (
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-[#D8C3A5] bg-white">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 text-[#252321] hover:bg-[#F8F6F1]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="p-3 text-[#252321] hover:bg-[#F8F6F1]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => addToCart(product, quantity, selectedSize, selectedColour)}
                  className="flex-1 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.22em] hover:bg-[#9B7F4E] transition-colors flex items-center justify-center gap-2.5"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag
                </button>
              </div>
            )}

            <button
              onClick={() => toggleWishlist(product)}
              className="w-full py-3.5 bg-white border border-[#252321] text-[#252321] text-xs uppercase tracking-[0.2em] hover:bg-[#EAE2D7]/50 transition-colors flex items-center justify-center gap-2"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#252321]' : ''}`} />
              {wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
          </div>

          {/* Assurance */}
          <div className="bg-white border border-[#E5DDD0] p-5 space-y-3 text-xs text-[#6E675F]">
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-[#B89B68]" />
              <span>Complimentary insured shipping on orders over ₹25,000</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-[#B89B68]" />
              <span>Hallmarked 18k gold &amp; certified authenticity</span>
            </div>
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-[#B89B68]" />
              <span>Signature ROSIQUE presentation box included</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="border-t border-[#E5DDD0] pt-16 mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-2">
              Client Reflections
            </p>
            <h2 className="font-serif text-3xl text-[#252321] mb-4">Reviews ({reviews.length})</h2>
            <form onSubmit={handleReviewSubmit} className="bg-white border border-[#E5DDD0] p-6 space-y-4">
              <p className="text-xs uppercase tracking-[0.16em] text-[#252321]">Write a Review</p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className={`text-lg ${star <= reviewRating ? 'text-[#B89B68]' : 'text-[#D8C3A5]/40'}`}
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

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-[#E5DDD0] pt-16">
          <h2 className="font-serif text-3xl text-[#252321] mb-8">You May Also Cherish</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailsPage;
