import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { couponService } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { formatPrice } from '../../utils/formatters';

const AdminCouponsPage = () => {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    type: 'percentage',
    value: '',
    minOrderAmount: '',
    expiryDate: '2027-12-31',
  });

  const loadCoupons = () => couponService.getAll().then(setCoupons);

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.value) return;
    await couponService.create({
      id: `cpn-${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value),
      minOrderAmount: Number(form.minOrderAmount) || 0,
      expiryDate: form.expiryDate,
      active: true,
    });
    showToast('Privilege coupon created.');
    setForm({ code: '', type: 'percentage', value: '', minOrderAmount: '', expiryDate: '2027-12-31' });
    loadCoupons();
  };

  const toggleActive = async (c) => {
    await couponService.update(c.id, { active: !c.active });
    showToast(`Coupon ${c.code} ${c.active ? 'deactivated' : 'activated'}.`);
    loadCoupons();
  };

  const deleteCoupon = async (id) => {
    await couponService.remove(id);
    showToast('Coupon deleted.', 'info');
    loadCoupons();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Promotions</p>
        <h1 className="font-serif text-3xl text-[#252321]">Coupon Management</h1>
      </div>

      <form onSubmit={handleCreate} className="bg-white border border-[#E5DDD0] p-6 grid grid-cols-1 sm:grid-cols-5 gap-4 items-end">
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
            Code
          </label>
          <input
            type="text"
            placeholder="ROSIQUE15"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="w-full px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs uppercase"
            required
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
            Type
          </label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (₹)</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
            Discount Value
          </label>
          <input
            type="number"
            placeholder="10"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
            className="w-full px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
            required
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
            Min Order (₹)
          </label>
          <input
            type="number"
            placeholder="25000"
            value={form.minOrderAmount}
            onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
            className="w-full px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Create
        </button>
      </form>

      <div className="bg-white border border-[#E5DDD0] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F6F1] border-b border-[#E5DDD0] uppercase tracking-wider text-[#6E675F]">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Min Order</th>
              <th className="p-4">Expiry</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE2D7]">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="p-4 font-medium tracking-widest">{c.code}</td>
                <td className="p-4">
                  {c.type === 'percentage' ? `${c.value}% Off` : `${formatPrice(c.value)} Off`}
                </td>
                <td className="p-4">{formatPrice(c.minOrderAmount)}</td>
                <td className="p-4 text-[#6E675F]">{c.expiryDate}</td>
                <td className="p-4">
                  <button
                    onClick={() => toggleActive(c)}
                    className={`px-2.5 py-0.5 border text-[10px] uppercase ${
                      c.active
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {c.active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => deleteCoupon(c.id)}
                    className="p-1.5 border border-rose-200 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCouponsPage;
