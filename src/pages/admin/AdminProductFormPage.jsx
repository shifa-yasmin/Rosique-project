import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { productService, categoryService } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LuxuryImage from '../../components/LuxuryImage';

const DEMO_IMAGES = [
  '/images/rings/ring-01.jpg',
  '/images/rings/ring-02.jpg',
  '/images/rings/ring-03.jpg',
  '/images/necklaces/necklace-01.jpg',
  '/images/necklaces/necklace-02.jpg',
  '/images/earrings/earrings-01.jpg',
  '/images/earrings/earrings-02.jpg',
  '/images/bracelets/bracelet-01.jpg',
  '/images/bracelets/bracelet-02.jpg',
];

const AdminProductFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: 'Rings',
    subcategory: '',
    images: ['/images/ring-01.jpg'],
    stock: 10,
    sku: '',
    material: '18k Recycled Yellow Gold',
    jewelleryType: 'Fine Jewellery',
    weight: '4.0g',
    sizeOptionsText: '6, 7, 8',
    colourOptionsText: 'Yellow Gold, Rose Gold',
    available: true,
    featured: false,
    newArrival: true,
    bestSeller: false,
  });

  useEffect(() => {
    categoryService.getAll().then(setCategories);
    if (isEdit) {
      productService.getById(id).then((p) => {
        setForm({
          ...p,
          sizeOptionsText: (p.sizeOptions || []).join(', '),
          colourOptionsText: (p.colourOptions || []).join(', '),
        });
      });
    }
  }, [id, isEdit]);

  const toggleImage = (img) => {
    setForm((prev) => {
      const exists = prev.images.includes(img);
      const next = exists
        ? prev.images.filter((i) => i !== img)
        : [...prev.images, img];
      return { ...prev, images: next.length ? next : [img] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || Number(form.price),
        category: form.category,
        subcategory: form.subcategory.trim() || 'Fine',
        images: form.images,
        stock: Number(form.stock),
        sku: form.sku.trim() || `RSQ-${Date.now().toString().slice(-5)}`,
        material: form.material.trim(),
        jewelleryType: form.jewelleryType.trim(),
        weight: form.weight.trim(),
        sizeOptions: form.sizeOptionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        colourOptions: form.colourOptionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        available: Boolean(form.available),
        featured: Boolean(form.featured),
        newArrival: Boolean(form.newArrival),
        bestSeller: Boolean(form.bestSeller),
        rating: form.rating || 5.0,
        reviewCount: form.reviewCount || 0,
      };

      if (isEdit) {
        await productService.update(id, payload);
        showToast('Product updated successfully.');
      } else {
        await productService.create({ id: `prod-${Date.now()}`, ...payload });
        showToast('New creation added to catalog.');
      }
      navigate('/admin/products');
    } catch {
      showToast('Failed to save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#6E675F] hover:text-[#252321]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <h1 className="font-serif text-3xl text-[#252321]">
        {isEdit ? 'Edit Creation' : 'Add New Creation'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E5DDD0] p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              SKU
            </label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="RSQ-RNG-004"
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Subcategory
            </label>
            <input
              type="text"
              value={form.subcategory}
              onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
              placeholder="Solitaire / Pendants / Hoops"
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Price (₹)
            </label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Original Price (₹)
            </label>
            <input
              type="number"
              value={form.originalPrice}
              onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Stock Quantity
            </label>
            <input
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Weight
            </label>
            <input
              type="text"
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Material
            </label>
            <input
              type="text"
              value={form.material}
              onChange={(e) => setForm({ ...form, material: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
              Size Options (comma separated)
            </label>
            <input
              type="text"
              value={form.sizeOptionsText}
              onChange={(e) => setForm({ ...form, sizeOptionsText: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            required
          />
        </div>

        {/* Demo Local Image Selector */}
        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6E675F] mb-2">
            Select Product Images (Local Atelier Assets — Demo Selection Workflow)
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {DEMO_IMAGES.map((img) => {
              const selected = form.images.includes(img);
              return (
                <button
                  key={img}
                  type="button"
                  onClick={() => toggleImage(img)}
                  className={`aspect-square border-2 overflow-hidden relative ${
                    selected ? 'border-[#252321]' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <LuxuryImage src={img} alt="Asset" className="w-full h-full object-cover" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs">
          {[
            { key: 'available', label: 'Available for Sale' },
            { key: 'featured', label: 'Featured' },
            { key: 'newArrival', label: 'New Arrival' },
            { key: 'bestSeller', label: 'Best Seller' },
          ].map((chk) => (
            <label key={chk.key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form[chk.key])}
                onChange={(e) => setForm({ ...form, [chk.key]: e.target.checked })}
                className="accent-[#252321]"
              />
              {chk.label}
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E]"
        >
          {saving ? 'Saving...' : isEdit ? 'Update Creation' : 'Create Product'}
        </button>
      </form>
    </div>
  );
};

export default AdminProductFormPage;
