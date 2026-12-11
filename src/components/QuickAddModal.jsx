import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../utils/formatters';
import LuxuryImage from './LuxuryImage';

const QuickAddModal = ({ product, isOpen, onClose }) => {
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColour, setSelectedColour] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (product && isOpen) {
      setSelectedSize(product.sizeOptions?.[0] || 'Standard');
      setSelectedColour(product.colourOptions?.[0] || '');
      setQuantity(1);
    }
  }, [product, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const outOfStock = !product.available || product.stock <= 0;
  const totalPrice = (Number(product.price) || 0) * quantity;

  const handleConfirmAdd = async () => {
    if (outOfStock || submitting) return;
    setSubmitting(true);
    try {
      const ok = await addToCart(product, quantity, selectedSize, selectedColour);
      if (ok) {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[90] bg-[#252321]/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative bg-[#F8F6F1] border border-[#D8C3A5] max-w-3xl w-full shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product popup"
          className="absolute top-4 right-4 z-10 w-9 h-9 bg-white/90 hover:bg-[#252321] text-[#252321] hover:text-white border border-[#E5DDD0] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Large Product Image */}
          <div className="md:col-span-6 bg-[#EAE2D7]/60 aspect-[4/5] md:aspect-auto md:min-h-[460px]">
            <LuxuryImage
              src={product.images?.[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right: Product Details & Configuration */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-1.5">
                  {product.category}
                  {product.subcategory ? ` • ${product.subcategory}` : ''}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#252321] font-normal leading-snug pr-8">
                  {product.name}
                </h2>
              </div>

              {/* Price & Original Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-xl font-medium text-[#252321]">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm text-[#6E675F] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#6E675F] leading-relaxed border-y border-[#E5DDD0] py-3.5 line-clamp-3">
                {product.description}
              </p>

              {/* Metal / Colour Selection */}
              {product.colourOptions?.length > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E675F] mb-2">
                    Metal / Colour:{' '}
                    <span className="text-[#252321] font-medium">{selectedColour}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colourOptions.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setSelectedColour(col)}
                        className={`px-3 py-1.5 text-xs border transition-colors ${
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
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E675F] mb-2">
                    Size: <span className="text-[#252321] font-medium">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizeOptions.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-[40px] px-3 py-1.5 text-xs border transition-colors ${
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
            </div>

            {/* Quantity, Total & Confirm */}
            <div className="space-y-4 pt-2 border-t border-[#E5DDD0]">
              <div className="flex items-center justify-between gap-4">
                {/* Quantity Selector */}
                <div className="flex items-center border border-[#D8C3A5] bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-[#252321] hover:bg-[#F8F6F1] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-medium text-[#252321]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                    aria-label="Increase quantity"
                    className="p-2.5 text-[#252321] hover:bg-[#F8F6F1] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Total Price */}
                <div className="text-right">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#6E675F]">
                    Total
                  </span>
                  <span className="font-serif text-xl text-[#252321]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={outOfStock || submitting}
                onClick={handleConfirmAdd}
                className="w-full py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                {outOfStock
                  ? 'Sold Out'
                  : submitting
                  ? 'Adding to Cart...'
                  : 'Confirm Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default QuickAddModal;
