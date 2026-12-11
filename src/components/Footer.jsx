import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail, MapPin, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#252321] text-[#EAE2D7] pt-16 pb-10 border-t border-[#3B3733]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-14 border-b border-[#3B3733]">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="font-serif text-3xl tracking-[0.25em] text-white uppercase">
              ROSIQUE
            </Link>
            <p className="text-xs leading-relaxed text-[#D8C3A5]/80 max-w-xs">
              Modern heirloom fine jewellery sculpted in recycled 18k gold and ethically sourced
              diamonds. Crafted with quiet elegance for moments that endure.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                className="text-[#D8C3A5] hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                aria-label="Facebook"
                className="text-[#D8C3A5] hover:text-white transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <Link
                to="/contact"
                aria-label="Email"
                className="text-[#D8C3A5] hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Maison */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B89B68] mb-5">
              The Maison
            </h4>
            <ul className="space-y-3 text-xs text-[#EAE2D7]/80">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About ROSIQUE
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-white transition-colors">
                  Fine Collections
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-white transition-colors">
                  All Creations
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Private Appointments
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B89B68] mb-5">
              Client Care
            </h4>
            <ul className="space-y-3 text-xs text-[#EAE2D7]/80">
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Customer Support
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="hover:text-white transition-colors">
                  Shipping Information & Tracking
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  30-Day Return Policy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Privacy Policy & Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B89B68] mb-5">
              Atelier Concierge
            </h4>
            <ul className="space-y-3 text-xs text-[#EAE2D7]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B89B68] shrink-0 mt-0.5" />
                <span>14 Kala Ghoda Heritage Lane, Fort, Mumbai 400001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B89B68] shrink-0" />
                <span>+91 22 4890 2100</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B89B68] shrink-0" />
                <span>concierge@rosique.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#D8C3A5]/60 tracking-wider">
          <p>© {new Date().getFullYear()} ROSIQUE Fine Jewellery. All rights reserved.</p>
          <p>Crafted in 18k Recycled Gold • Ethically Sourced Diamonds</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
