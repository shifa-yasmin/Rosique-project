import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

const AdminSettingsPage = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [username, setUsername] = useState(user?.username || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ username, phone });
    } catch {
      showToast('Failed to update settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Configuration</p>
        <h1 className="font-serif text-3xl text-[#252321]">Atelier Settings</h1>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#E5DDD0] p-6 space-y-5">
        <h2 className="font-serif text-xl text-[#252321]">Administrator Profile</h2>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#6E675F] mb-1.5">
            Display Name
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#6E675F] mb-1.5">
            Concierge Phone
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F8F6F1] border border-[#D8C3A5] text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-[0.18em] hover:bg-[#9B7F4E]"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      <div className="bg-white border border-[#E5DDD0] p-6 space-y-2 text-xs text-[#6E675F]">
        <h3 className="font-serif text-lg text-[#252321]">Environment &amp; Integration Notes</h3>
        <p>• Data Store: Local JSON Server on port 5000 (`frontend/db.json`)</p>
        <p>• Razorpay Mode: Test / Demo simulation (`src/services/razorpayService.js`)</p>
        <p>• Free Shipping Threshold: ₹25,000</p>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
