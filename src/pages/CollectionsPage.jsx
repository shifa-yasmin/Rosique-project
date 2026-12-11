import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { categoryService, productService } from '../services/api';
import LuxuryImage from '../components/LuxuryImage';

const CollectionsPage = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([categoryService.getAll(), productService.getAll()])
      .then(([cats, prods]) => {
        setCategories(cats);
        setProducts(prods);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
      <div className="max-w-2xl mb-16">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-3">
          Fine Jewellery Houses
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#252321] font-normal mb-5">
          ROSIQUE Collections
        </h1>
        <p className="text-sm sm:text-base text-[#6E675F] leading-relaxed">
          Explore our signature silhouettes—each piece forged in 18k recycled gold and set with
          certified conflict-free diamonds and luminous pearls.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-96 bg-[#EAE2D7]/50 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.name}`}
                className="group bg-white border border-[#E5DDD0] overflow-hidden flex flex-col sm:flex-row"
              >
                <div className="sm:w-1/2 aspect-square sm:aspect-auto bg-[#EAE2D7] overflow-hidden">
                  <LuxuryImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="sm:w-1/2 p-8 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#9B7F4E]">
                      {count} Creations
                    </span>
                    <h2 className="font-serif text-3xl text-[#252321] mt-2 mb-3">{cat.name}</h2>
                    <p className="text-xs sm:text-sm text-[#6E675F] leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                  <div className="pt-6 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#252321] group-hover:text-[#9B7F4E]">
                    Explore {cat.name}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CollectionsPage;
