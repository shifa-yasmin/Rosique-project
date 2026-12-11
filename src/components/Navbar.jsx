import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, Menu, X, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Rings', to: '/category/Rings' },
  { label: 'Necklaces', to: '/category/Necklaces' },
  { label: 'Earrings', to: '/category/Earrings' },
  { label: 'Bracelets', to: '/category/Bracelets' },
  { label: 'Collections', to: '/collections' },
  { label: 'About', to: '/about' },
];

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#F8F6F1]/95 backdrop-blur-md border-b border-[#E5DDD0]">
      {/* Announcement Bar */}
      <div className="bg-[#252321] text-[#F8F6F1] text-[10px] sm:text-[11px] tracking-[0.22em] uppercase py-2 px-4 text-center">
        <span>Complimentary Insured Delivery Over ₹25,000</span>
        <span className="hidden sm:inline mx-3 text-[#B89B68]">•</span>
        <span className="hidden sm:inline">Atelier Privilege: Code ROSIQUE10 for 10% Off</span>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-18 flex items-center justify-between gap-4">
        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-1.5 text-[#252321] hover:text-[#9B7F4E] transition-colors"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Brand Logo */}
        <Link
          to="/"
          className="font-serif text-2xl sm:text-3xl tracking-[0.25em] text-[#252321] font-medium uppercase"
        >
          ROSIQUE
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.18em] transition-colors py-1 border-b ${
                  isActive
                    ? 'text-[#252321] border-[#B89B68]'
                    : 'text-[#6E675F] border-transparent hover:text-[#252321]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Icons */}
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-1.5 text-[#252321] hover:text-[#9B7F4E] transition-colors"
            aria-label="Search jewellery"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <Link
            to="/wishlist"
            className="relative p-1.5 text-[#252321] hover:text-[#9B7F4E] transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#B89B68] text-white text-[10px] flex items-center justify-center font-medium">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative p-1.5 text-[#252321] hover:text-[#9B7F4E] transition-colors"
            aria-label="Shopping bag"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#252321] text-white text-[10px] flex items-center justify-center font-medium">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Profile / Auth Menu */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="p-1.5 text-[#252321] hover:text-[#9B7F4E] transition-colors flex items-center gap-1.5"
              aria-label="Account"
            >
              <User className="w-[18px] h-[18px]" />
              {isAuthenticated && (
                <span className="hidden xl:inline text-[11px] uppercase tracking-[0.14em] text-[#6E675F]">
                  {user?.username?.split(' ')[0]}
                </span>
              )}
            </button>

            {profileMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setProfileMenuOpen(false)}
                />
                <div className="absolute right-0 mt-3 w-56 bg-white border border-[#E5DDD0] shadow-xl z-50 py-2">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-[#EAE2D7]">
                        <p className="font-serif text-base text-[#252321] truncate">
                          {user.username}
                        </p>
                        <p className="text-[11px] text-[#6E675F] truncate">{user.email}</p>
                      </div>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#9B7F4E] hover:bg-[#F8F6F1]"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Admin Dashboard
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#252321] hover:bg-[#F8F6F1]"
                      >
                        My Profile
                      </Link>
                      <Link
                        to="/my-orders"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#252321] hover:bg-[#F8F6F1]"
                      >
                        My Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#252321] hover:bg-[#F8F6F1]"
                      >
                        Wishlist
                      </Link>
                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-rose-700 hover:bg-rose-50 border-t border-[#EAE2D7] mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[#252321] hover:bg-[#F8F6F1]"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[#9B7F4E] hover:bg-[#F8F6F1]"
                      >
                        Create Account
                      </Link>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E5DDD0] bg-white px-4 py-4">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center gap-3">
            <Search className="w-4 h-4 text-[#6E675F]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search solitaire rings, pearl necklaces, 18k gold hoops..."
              className="flex-1 bg-transparent text-sm text-[#252321] placeholder-[#6E675F] focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="px-5 py-2 bg-[#252321] text-white text-[11px] uppercase tracking-[0.18em] hover:bg-[#9B7F4E] transition-colors"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1.5 text-[#6E675F] hover:text-[#252321]"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5DDD0] bg-[#F8F6F1] px-6 py-6 space-y-4">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block text-xs uppercase tracking-[0.2em] text-[#252321] py-2 border-b border-[#EAE2D7]"
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="text-xs uppercase tracking-[0.2em] text-[#6E675F] py-1"
            >
              Contact Concierge
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-xs uppercase tracking-[0.2em] text-[#9B7F4E] py-1"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
