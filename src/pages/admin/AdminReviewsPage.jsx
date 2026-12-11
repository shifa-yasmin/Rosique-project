import { useState, useEffect } from 'react';
import { Check, EyeOff, Trash2 } from 'lucide-react';
import { reviewService, productService } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';

const AdminReviewsPage = () => {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);

  const loadData = async () => {
    const [revs, prods] = await Promise.all([reviewService.getAll(), productService.getAll()]);
    setReviews([...revs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    setProducts(prods);
  };

  useEffect(() => {
    loadData();
  }, []);

  const getProductName = (id) => products.find((p) => p.id === id)?.name || id;

  const updateStatus = async (id, status) => {
    await reviewService.update(id, { status });
    showToast(`Review marked ${status}.`);
    loadData();
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Delete this review permanently?')) return;
    await reviewService.remove(id);
    showToast('Review deleted.', 'info');
    loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Moderation</p>
        <h1 className="font-serif text-3xl text-[#252321]">Client Reviews ({reviews.length})</h1>
      </div>

      <div className="space-y-4">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="bg-white border border-[#E5DDD0] p-5 flex flex-col sm:flex-row justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium text-sm text-[#252321]">{r.username}</span>
                <span className="text-xs text-[#B89B68]">{'★'.repeat(r.rating)}</span>
                <span className={`px-2 py-0.5 border text-[10px] uppercase ${getStatusBadgeClass(r.status)}`}>
                  {r.status}
                </span>
              </div>
              <p className="text-[11px] text-[#9B7F4E]">{getProductName(r.productId)}</p>
              <p className="text-xs text-[#6E675F]">{r.comment}</p>
              <p className="text-[10px] text-[#6E675F]">{formatDate(r.createdAt)}</p>
            </div>

            <div className="flex items-start gap-2 shrink-0">
              <button
                onClick={() => updateStatus(r.id, 'approved')}
                className="px-3 py-1.5 border border-emerald-200 text-emerald-800 text-xs inline-flex items-center gap-1 hover:bg-emerald-50"
              >
                <Check className="w-3.5 h-3.5" /> Approve
              </button>
              <button
                onClick={() => updateStatus(r.id, 'hidden')}
                className="px-3 py-1.5 border border-[#D8C3A5] text-[#6E675F] text-xs inline-flex items-center gap-1 hover:bg-[#F8F6F1]"
              >
                <EyeOff className="w-3.5 h-3.5" /> Hide
              </button>
              <button
                onClick={() => deleteReview(r.id)}
                className="p-1.5 border border-rose-200 text-rose-700 hover:bg-rose-50"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminReviewsPage;
