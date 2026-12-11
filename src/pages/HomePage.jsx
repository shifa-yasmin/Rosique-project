import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, Gem, Award } from 'lucide-react';
import { productService, categoryService, reviewService, newsletterService } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import ProductCard from '../components/ProductCard';
import LuxuryImage from '../components/LuxuryImage';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prods, cats, revs] = await Promise.all([
          productService.getAll(),
          categoryService.getAll(),
          reviewService.getAll({ status: 'approved' }),
        ]);
        setProducts(prods);
        setCategories(cats);
        setReviews(revs);
      } catch (err) {
        console.error('Error loading homepage data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.newArrival).slice(0, 4);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    const email = newsletterEmail.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubmittingNews(true);
    try {
      const existing = await newsletterService.getAll({ email });
      if (existing.length > 0) {
        showToast('You are already subscribed to the ROSIQUE Private List.', 'info');
      } else {
        await newsletterService.create({
          id: `sub-${Date.now()}`,
          email,
          subscribedAt: new Date().toISOString(),
        });
        showToast('Welcome to the ROSIQUE Private List.');
        setNewsletterEmail('');
      }
    } catch {
      showToast('Unable to subscribe right now. Please try again.', 'error');
    } finally {
      setSubmittingNews(false);
    }
  };

  return (
    <div className="bg-[#F8F6F1]">
      {/* 1. ÉRICE-Inspired Editorial Hero Section */}
      <section className="relative min-h-[82vh] lg:min-h-[88vh] flex items-center overflow-hidden bg-[#EAE2D7]">
        <LuxuryImage
          src="/images/hero-banner.jpg"
          alt="ROSIQUE Fine Gold & Diamond Jewellery"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F8F6F1]/95 via-[#F8F6F1]/70 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 w-full py-20">
          <div className="max-w-xl animate-fade-in-up">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#9B7F4E] mb-4">
              Maison de Haute Joaillerie
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#252321] font-normal leading-[1.06] tracking-tight mb-6">
              Sculpted in Light. <br />
              <span className="italic font-normal text-[#9B7F4E]">Crafted for Eternity.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#6E675F] leading-relaxed mb-9 max-w-md">
              Discover architectural 18k recycled gold and ethically sourced diamonds—designed with
              quiet Parisian restraint to become your modern heirlooms.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="px-8 py-4 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors inline-flex items-center gap-3"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/collections"
                className="px-8 py-4 bg-white/80 backdrop-blur-sm border border-[#252321]/30 text-[#252321] text-xs uppercase tracking-[0.2em] hover:bg-[#252321] hover:text-white transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Maison Pillars */}
      <section className="border-b border-[#E5DDD0] bg-white/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { icon: Gem, label: 'GIA Certified Diamonds' },
            { icon: Sparkles, label: '18k Recycled Solid Gold' },
            { icon: ShieldCheck, label: 'Insured Complimentary Delivery' },
            { icon: Award, label: 'Lifetime Atelier Care' },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.label} className="flex items-center justify-center gap-2.5 text-[#6E675F]">
                <Icon className="w-4 h-4 text-[#B89B68] shrink-0" />
                <span className="text-[11px] uppercase tracking-[0.16em]">{pillar.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Featured Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-2">
              Curated Categories
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#252321] font-normal">
              Featured Collections
            </h2>
          </div>
          <Link
            to="/collections"
            className="text-xs uppercase tracking-[0.2em] text-[#252321] hover:text-[#9B7F4E] border-b border-[#252321] pb-1 self-start md:self-auto transition-colors"
          >
            View All Collections
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.name}`}
              className="group relative aspect-[3/4] overflow-hidden bg-[#EAE2D7]"
            >
              <LuxuryImage
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#252321]/75 via-[#252321]/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <h3 className="font-serif text-2xl tracking-wide mb-1">{cat.name}</h3>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#D8C3A5] flex items-center gap-2">
                  Discover <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Best Sellers */}
      <section className="bg-white py-20 lg:py-28 border-y border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-2">
                Most Coveted
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#252321] font-normal">
                Signature Best Sellers
              </h2>
            </div>
            <Link
              to="/products?filter=bestseller"
              className="text-xs uppercase tracking-[0.2em] text-[#252321] hover:text-[#9B7F4E] border-b border-[#252321] pb-1 self-start md:self-auto"
            >
              Shop Best Sellers
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-[4/5] bg-[#EAE2D7]/50 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Brand Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[4/5] bg-[#EAE2D7] overflow-hidden">
              <LuxuryImage
                src="/images/brand-story.jpg"
                alt="ROSIQUE Master Goldsmith Atelier"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E]">
              The ROSIQUE Atelier
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#252321] font-normal leading-tight">
              Quiet Luxury, Born from Master Craftsmanship.
            </h2>
            <p className="text-sm sm:text-base text-[#6E675F] leading-relaxed">
              Every ROSIQUE creation begins at our heritage workbench, where master goldsmiths shape
              recycled 18-karat gold by hand. We pair architectural silhouettes with conflict-free,
              hand-selected diamonds and lustrous South Sea pearls.
            </p>
            <p className="text-sm sm:text-base text-[#6E675F] leading-relaxed">
              Designed to transcend passing trends, our pieces celebrate intimacy, permanence, and
              the understated poetry of light against skin.
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-3 px-8 py-3.5 border border-[#252321] text-xs uppercase tracking-[0.2em] text-[#252321] hover:bg-[#252321] hover:text-white transition-colors"
              >
                Read Our Story
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Promotional Editorial Banner */}
      <section className="relative py-28 lg:py-36 overflow-hidden bg-[#252321]">
        <LuxuryImage
          src="/images/editorial-banner.jpg"
          alt="The Solitaire & Pearl Edit"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#D8C3A5] mb-4">
            Limited Atelier Privilege
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal mb-5">
            The Solitaire &amp; Pearl Edit
          </h2>
          <p className="text-sm sm:text-base text-[#EAE2D7] max-w-xl mx-auto mb-8 leading-relaxed">
            Enjoy 10% off your first fine jewellery acquisition with code{' '}
            <span className="text-white font-medium tracking-widest border-b border-[#B89B68]">
              ROSIQUE10
            </span>{' '}
            and complimentary insured express delivery.
          </p>
          <Link
            to="/products"
            className="inline-block px-9 py-4 bg-[#F8F6F1] text-[#252321] text-xs uppercase tracking-[0.22em] hover:bg-[#D8C3A5] transition-colors"
          >
            Acquire Now
          </Link>
        </div>
      </section>

      {/* 6. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-2">
              Just Arrived
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#252321] font-normal">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/products?filter=new"
            className="text-xs uppercase tracking-[0.2em] text-[#252321] hover:text-[#9B7F4E] border-b border-[#252321] pb-1 self-start md:self-auto"
          >
            Explore New In
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. Shop by Category Strip */}
      <section className="bg-[#EAE2D7]/55 py-16 border-y border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-10">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-2">
              Browse By Silhouette
            </p>
            <h2 className="font-serif text-3xl text-[#252321] font-normal">Shop by Category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category === cat.name).length;
              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.name}`}
                  className="bg-white border border-[#E5DDD0] p-6 text-center hover:border-[#B89B68] transition-colors group"
                >
                  <h3 className="font-serif text-2xl text-[#252321] group-hover:text-[#9B7F4E] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mt-1">
                    {count} {count === 1 ? 'Creation' : 'Creations'}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Client Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="text-center max-w-xl mx-auto mb-14">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E] mb-2">
            Client Reflections
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] font-normal">
            Cherished by Collectors
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.slice(0, 3).map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-[#E5DDD0] p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-1 text-[#B89B68] mb-4 text-xs tracking-widest">
                  {'★'.repeat(rev.rating)}
                </div>
                <p className="font-serif text-xl italic text-[#252321] leading-relaxed mb-6">
                  “{rev.comment}”
                </p>
              </div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#6E675F]">
                — {rev.username}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Newsletter Subscription */}
      <section className="bg-white border-t border-[#E5DDD0] py-20">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-3">
            The Private List
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#252321] font-normal mb-4">
            Receive Private Atelier Invitations
          </h2>
          <p className="text-sm text-[#6E675F] mb-8">
            Be the first to preview limited high-jewellery releases, private trunk shows, and
            bespoke commissions.
          </p>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-5 py-3.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm text-[#252321] focus:outline-none focus:border-[#252321]"
              required
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors disabled:opacity-60"
            >
              {submittingNews ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
