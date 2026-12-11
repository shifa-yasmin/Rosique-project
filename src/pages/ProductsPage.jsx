import { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { productService, categoryService } from '../services/api';
import ProductCard from '../components/ProductCard';

const ProductsPage = () => {
  const { category: routeCategory } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(routeCategory || 'All');
  const [specialFilter, setSpecialFilter] = useState(searchParams.get('filter') || 'all');
  const [maxPrice, setMaxPrice] = useState(250000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(routeCategory || 'All');
  }, [routeCategory]);

  useEffect(() => {
    const q = searchParams.get('search') || '';
    const f = searchParams.get('filter') || 'all';
    setSearchTerm(q);
    setSpecialFilter(f);
  }, [searchParams]);

  useEffect(() => {
    Promise.all([productService.getAll(), categoryService.getAll()])
      .then(([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'All') {
      list = list.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (specialFilter === 'new') {
      list = list.filter((p) => p.newArrival);
    } else if (specialFilter === 'bestseller') {
      list = list.filter((p) => p.bestSeller);
    } else if (specialFilter === 'featured') {
      list = list.filter((p) => p.featured);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.available && p.stock > 0);
    }

    list = list.filter((p) => p.price <= maxPrice);

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        list.sort((a, b) => Number(b.newArrival) - Number(a.newArrival));
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [products, selectedCategory, specialFilter, inStockOnly, maxPrice, searchTerm, sortBy]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory(routeCategory || 'All');
    setSpecialFilter('all');
    setMaxPrice(250000);
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
      {/* Editorial Header */}
      <div className="border-b border-[#E5DDD0] pb-8 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-2">
            ROSIQUE Fine Jewellery
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252321] font-normal">
            {selectedCategory === 'All' ? 'All Creations' : selectedCategory}
          </h1>
        </div>
        <p className="text-xs uppercase tracking-[0.18em] text-[#6E675F]">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
        </p>
      </div>

      {/* Search & Controls Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6E675F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, diamond, 18k gold..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#D8C3A5] text-sm focus:outline-none focus:border-[#252321]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#D8C3A5] text-xs uppercase tracking-[0.16em] text-[#252321] hover:border-[#252321]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 bg-white border border-[#D8C3A5] text-xs uppercase tracking-[0.14em] text-[#252321] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen && (
        <div className="bg-white border border-[#E5DDD0] p-6 mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-[#6E675F] mb-2">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-[#6E675F] mb-2">
              Collection Edit
            </label>
            <select
              value={specialFilter}
              onChange={(e) => setSpecialFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
            >
              <option value="all">All Pieces</option>
              <option value="featured">Featured Pieces</option>
              <option value="new">New Arrivals</option>
              <option value="bestseller">Best Sellers</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-[#6E675F] mb-2">
              Max Price: ₹{maxPrice.toLocaleString('en-IN')}
            </label>
            <input
              type="range"
              min="25000"
              max="250000"
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#252321]"
            />
          </div>

          <div className="flex flex-col justify-between">
            <label className="flex items-center gap-2.5 text-xs text-[#252321] cursor-pointer mt-2">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#252321]"
              />
              In Stock Only
            </label>
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#9B7F4E] hover:text-[#252321] mt-3"
            >
              <X className="w-3.5 h-3.5" /> Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="aspect-[4/5] bg-[#EAE2D7]/50 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E5DDD0] py-20 text-center space-y-4">
          <p className="font-serif text-2xl text-[#252321]">No matching creations found</p>
          <p className="text-xs text-[#6E675F]">
            Try adjusting your category, price range, or search terms.
          </p>
          <button
            onClick={resetFilters}
            className="px-6 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-[0.18em]"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-12">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
