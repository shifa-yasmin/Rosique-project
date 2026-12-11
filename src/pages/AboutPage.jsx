import { Link } from 'react-router-dom';
import LuxuryImage from '../components/LuxuryImage';

const AboutPage = () => {
  return (
    <div className="bg-[#F8F6F1]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        <div className="max-w-3xl mb-14">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9B7F4E] mb-3">
            Our Heritage &amp; Philosophy
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#252321] font-normal leading-tight mb-6">
            Modern Heirlooms Sculpted in 18k Recycled Gold.
          </h1>
          <p className="text-base text-[#6E675F] leading-relaxed">
            Founded with a devotion to architectural minimalism and enduring craftsmanship, ROSIQUE
            creates fine jewellery meant to be lived in—pieces that carry memory, warmth, and
            understated brilliance across generations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div className="aspect-[4/3] bg-[#EAE2D7] overflow-hidden">
            <LuxuryImage
              src="/images/brand-story.jpg"
              alt="ROSIQUE Atelier"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-6">
            <h2 className="font-serif text-3xl text-[#252321]">Ethical Provenance</h2>
            <p className="text-sm text-[#6E675F] leading-relaxed">
              Every diamond set in a ROSIQUE creation is Kimberley Process certified and individually
              graded for cut, clarity, and natural fire. Our 18k yellow, rose, and champagne golds
              are refined exclusively from 100% recycled precious metals.
            </p>
            <h2 className="font-serif text-3xl text-[#252321] pt-2">Returns &amp; Care</h2>
            <p className="text-sm text-[#6E675F] leading-relaxed">
              We offer a complimentary 30-day return window on unworn pieces, insured express
              shipping across India, and lifetime complimentary ultrasonic cleaning at our Mumbai
              atelier.
            </p>
            <Link
              to="/products"
              className="inline-block px-8 py-3.5 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E] transition-colors"
            >
              Explore All Creations
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
