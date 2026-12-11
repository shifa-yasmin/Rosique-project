import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Star, Sparkles } from 'lucide-react';
import { productService, categoryService } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { formatPrice } from '../../utils/formatters';
import LuxuryImage from '../../components/LuxuryImage';

const AdminProductsPage = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [prods, cats] = await Promise.all([
        productService.getAll(),
        categoryService.getAll(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = categoryFilter === 'All' || p.category === categoryFilter;
      const matchSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, categoryFilter, search]);

  const handleToggleFlag = async (product, field) => {
    const updated = await productService.update(product.id, { [field]: !product[field] });
    setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
    showToast(`Updated ${product.name}.`);
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    await productService.remove(product.id);
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    showToast(`${product.name} deleted.`, 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Catalog</p>
          <h1 className="font-serif text-3xl text-[#252321]">Products ({products.length})</h1>
        </div>
        <Link
          to="/admin/products/add"
          className="px-5 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-[0.18em] hover:bg-[#9B7F4E] inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5DDD0] p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6E675F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full pl-9 pr-4 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5DDD0] overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#6E675F]">Loading products...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F6F1] border-b border-[#E5DDD0] uppercase tracking-wider text-[#6E675F]">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4">Highlights</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE2D7]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8F6F1]/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <LuxuryImage
                        src={p.images?.[0]}
                        alt={p.name}
                        className="w-11 h-12 object-cover bg-[#EAE2D7] shrink-0"
                      />
                      <div>
                        <p className="font-medium text-[#252321]">{p.name}</p>
                        <p className="text-[10px] text-[#6E675F]">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">{p.category}</td>
                  <td className="p-4 font-medium">{formatPrice(p.price)}</td>
                  <td className="p-4">{p.stock}</td>
                  <td className="p-4">
                    <button
                      onClick={() => handleToggleFlag(p, 'available')}
                      className={`px-2.5 py-0.5 border text-[10px] uppercase ${
                        p.available
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {p.available ? 'Available' : 'Hidden'}
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleFlag(p, 'featured')}
                        title="Toggle Featured"
                        className={`p-1 border ${
                          p.featured ? 'border-[#B89B68] text-[#B89B68]' : 'border-[#E5DDD0] text-[#6E675F]'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleToggleFlag(p, 'newArrival')}
                        title="Toggle New Arrival"
                        className={`p-1 border ${
                          p.newArrival ? 'border-[#252321] text-[#252321]' : 'border-[#E5DDD0] text-[#6E675F]'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to={`/admin/products/edit/${p.id}`}
                        className="p-1.5 border border-[#D8C3A5] text-[#252321] hover:bg-[#252321] hover:text-white"
                        title="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(p)}
                        className="p-1.5 border border-rose-200 text-rose-700 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminProductsPage;
