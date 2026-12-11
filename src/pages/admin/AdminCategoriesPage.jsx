import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { categoryService, productService } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LuxuryImage from '../../components/LuxuryImage';

const CAT_IMAGES = [
  '/images/rings/ring-01.jpg',
  '/images/necklaces/necklace-01.jpg',
  '/images/earrings/earrings-01.jpg',
  '/images/bracelets/bracelet-01.jpg',
  '/images/editorial-banner.jpg',
];

const AdminCategoriesPage = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', image: CAT_IMAGES[0] });

  const loadData = async () => {
    const [cats, prods] = await Promise.all([
      categoryService.getAll(),
      productService.getAll(),
    ]);
    setCategories(cats);
    setProducts(prods);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      await categoryService.update(editingId, {
        name: form.name.trim(),
        slug: form.name.trim().toLowerCase().replace(/\s+/g, '-'),
        description: form.description.trim(),
        image: form.image,
      });
      showToast('Category updated.');
    } else {
      await categoryService.create({
        id: `cat-${Date.now()}`,
        name: form.name.trim(),
        slug: form.name.trim().toLowerCase().replace(/\s+/g, '-'),
        description: form.description.trim(),
        image: form.image,
      });
      showToast('Category created.');
    }
    setEditingId(null);
    setForm({ name: '', description: '', image: CAT_IMAGES[0] });
    loadData();
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, description: cat.description || '', image: cat.image });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    await categoryService.remove(id);
    showToast('Category deleted.', 'info');
    loadData();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Collections</p>
        <h1 className="font-serif text-3xl text-[#252321]">Category Management</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E5DDD0] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#252321]">
          {editingId ? 'Edit Category' : 'Add New Category'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Category Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            required
          />
          <select
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
          >
            {CAT_IMAGES.map((img) => (
              <option key={img} value={img}>
                {img}
              </option>
            ))}
          </select>
        </div>
        <input
          type="text"
          placeholder="Short editorial description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
        />
        <div className="flex gap-3">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-[0.18em] inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            {editingId ? 'Update Category' : 'Add Category'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ name: '', description: '', image: CAT_IMAGES[0] });
              }}
              className="px-5 py-2.5 border border-[#D8C3A5] text-xs uppercase"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.name).length;
          return (
            <div key={cat.id} className="bg-white border border-[#E5DDD0] p-5 flex gap-5">
              <LuxuryImage
                src={cat.image}
                alt={cat.name}
                className="w-24 h-28 object-cover bg-[#EAE2D7] shrink-0"
              />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-2xl text-[#252321]">{cat.name}</h3>
                  <p className="text-[11px] uppercase tracking-wider text-[#9B7F4E] mb-1">
                    {count} product(s)
                  </p>
                  <p className="text-xs text-[#6E675F]">{cat.description}</p>
                </div>
                <div className="flex gap-2 pt-3">
                  <button
                    onClick={() => handleEdit(cat)}
                    className="px-3 py-1.5 border border-[#D8C3A5] text-xs inline-flex items-center gap-1 hover:bg-[#F8F6F1]"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="px-3 py-1.5 border border-rose-200 text-rose-700 text-xs inline-flex items-center gap-1 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
