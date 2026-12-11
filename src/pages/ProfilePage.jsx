import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, MapPin, Package, Heart, LogOut, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { addressService } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import LuxuryImage from '../components/LuxuryImage';

const AVATAR_OPTIONS = [
  '/images/hero-banner.jpg',
  '/images/ring-01.jpg',
  '/images/necklace-01.jpg',
  '/images/earrings-01.jpg',
];

const ProfilePage = () => {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    username: user?.username || '',
    phone: user?.phone || '',
    avatar: user?.avatar || '/images/hero-banner.jpg',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        username: user.username || '',
        phone: user.phone || '',
        avatar: user.avatar || '/images/hero-banner.jpg',
      });
      addressService.getAll({ userId: user.id }).then(setAddresses);
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
    } catch {
      showToast('Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pwForm.next.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await changePassword(pwForm.current, pwForm.next);
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const created = await addressService.create({
      id: `addr-${Date.now()}`,
      userId: user.id,
      fullName: user.username,
      phone: user.phone,
      ...newAddr,
      isDefault: addresses.length === 0,
    });
    setAddresses((prev) => [...prev, created]);
    setNewAddr({ label: 'Home', street: '', city: '', state: '', pincode: '', landmark: '' });
    setAddrFormOpen(false);
    showToast('Address saved.');
  };

  const handleDeleteAddress = async (id) => {
    await addressService.remove(id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.', 'info');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div className="border-b border-[#E5DDD0] pb-6 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <LuxuryImage
            src={profileForm.avatar}
            alt={user?.username}
            className="w-16 h-16 rounded-full object-cover border border-[#D8C3A5]"
          />
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">
              Client Profile
            </p>
            <h1 className="font-serif text-3xl text-[#252321]">{user?.username}</h1>
            <p className="text-xs text-[#6E675F]">{user?.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/my-orders"
            className="px-4 py-2 bg-white border border-[#D8C3A5] text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:border-[#252321]"
          >
            <Package className="w-3.5 h-3.5" /> My Orders
          </Link>
          <Link
            to="/wishlist"
            className="px-4 py-2 bg-white border border-[#D8C3A5] text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:border-[#252321]"
          >
            <Heart className="w-3.5 h-3.5" /> Wishlist
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-4 py-2 border border-rose-300 text-rose-800 text-xs uppercase tracking-wider inline-flex items-center gap-2 hover:bg-rose-50"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Edit Profile */}
        <form
          onSubmit={handleProfileSave}
          className="lg:col-span-6 bg-white border border-[#E5DDD0] p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-serif text-2xl text-[#252321] flex items-center gap-2">
            <User className="w-5 h-5 text-[#B89B68]" /> Personal Information
          </h2>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Username
            </label>
            <input
              type="text"
              value={profileForm.username}
              onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Email (Read-Only)
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-4 py-2.5 bg-[#EAE2D7]/50 border border-[#E5DDD0] text-sm text-[#6E675F]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Profile Portrait
            </label>
            <div className="flex gap-3">
              {AVATAR_OPTIONS.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setProfileForm({ ...profileForm, avatar: img })}
                  className={`w-12 h-12 rounded-full overflow-hidden border-2 ${
                    profileForm.avatar === img ? 'border-[#252321]' : 'border-transparent opacity-60'
                  }`}
                >
                  <LuxuryImage src={img} alt="Avatar option" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-7 py-3 bg-[#252321] text-white text-xs uppercase tracking-[0.2em] hover:bg-[#9B7F4E]"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordSave}
          className="lg:col-span-6 bg-white border border-[#E5DDD0] p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-serif text-2xl text-[#252321]">Security &amp; Password</h2>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Current Password
            </label>
            <input
              type="password"
              value={pwForm.current}
              onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              New Password
            </label>
            <input
              type="password"
              value={pwForm.next}
              onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#6E675F] mb-2">
              Confirm New Password
            </label>
            <input
              type="password"
              value={pwForm.confirm}
              onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
              required
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="px-7 py-3 border border-[#252321] text-[#252321] text-xs uppercase tracking-[0.2em] hover:bg-[#252321] hover:text-white transition-colors"
          >
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>

        {/* Saved Addresses */}
        <div className="lg:col-span-12 bg-white border border-[#E5DDD0] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#252321] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#B89B68]" /> Saved Addresses
            </h2>
            <button
              onClick={() => setAddrFormOpen(!addrFormOpen)}
              className="px-4 py-2 bg-[#252321] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Address
            </button>
          </div>

          {addrFormOpen && (
            <form onSubmit={handleAddAddress} className="bg-[#F8F6F1] p-5 border border-[#D8C3A5] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Label (Home / Work)"
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                className="px-3 py-2 bg-white border border-[#D8C3A5] text-xs"
                required
              />
              <input
                type="text"
                placeholder="Street Address"
                value={newAddr.street}
                onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                className="sm:col-span-2 px-3 py-2 bg-white border border-[#D8C3A5] text-xs"
                required
              />
              <input
                type="text"
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="px-3 py-2 bg-white border border-[#D8C3A5] text-xs"
                required
              />
              <input
                type="text"
                placeholder="State"
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="px-3 py-2 bg-white border border-[#D8C3A5] text-xs"
                required
              />
              <input
                type="text"
                placeholder="Pincode"
                value={newAddr.pincode}
                onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                className="px-3 py-2 bg-white border border-[#D8C3A5] text-xs"
                required
              />
              <button
                type="submit"
                className="sm:col-span-3 justify-self-start px-6 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-widest"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div key={addr.id} className="p-5 border border-[#E5DDD0] flex justify-between items-start">
                <div className="text-xs space-y-1">
                  <span className="inline-block px-2 py-0.5 bg-[#EAE2D7] text-[#252321] uppercase tracking-wider text-[10px] mb-1">
                    {addr.label}
                  </span>
                  <p className="text-sm font-medium text-[#252321]">{addr.street}</p>
                  <p className="text-[#6E675F]">
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="text-[#6E675F] hover:text-rose-700 p-1"
                  aria-label="Delete address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
