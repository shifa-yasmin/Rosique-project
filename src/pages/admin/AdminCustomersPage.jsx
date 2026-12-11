import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import { userService, orderService } from '../../services/api';
import { formatDate, formatPrice, getStatusBadgeClass } from '../../utils/formatters';

const AdminCustomersPage = () => {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([userService.getAll(), orderService.getAll()])
      .then(([usrs, ords]) => {
        setUsers(usrs.filter((u) => u.role !== 'admin'));
        setOrders(ords);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Clientele</p>
        <h1 className="font-serif text-3xl text-[#252321]">Customers ({users.length})</h1>
      </div>

      <div className="bg-white border border-[#E5DDD0] p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#6E675F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name or email..."
            className="w-full pl-9 pr-4 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5DDD0] overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#6E675F]">Loading customers...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F6F1] border-b border-[#E5DDD0] uppercase tracking-wider text-[#6E675F]">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Joined</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Total Spend</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE2D7]">
              {filtered.map((u) => {
                const custOrders = orders.filter((o) => o.userId === u.id);
                const spend = custOrders
                  .filter((o) => o.orderStatus !== 'Cancelled')
                  .reduce((s, o) => s + o.totalAmount, 0);
                return (
                  <tr key={u.id} className="hover:bg-[#F8F6F1]/50">
                    <td className="p-4">
                      <p className="font-medium text-[#252321]">{u.username}</p>
                      <p className="text-[10px] text-[#6E675F]">{u.email}</p>
                    </td>
                    <td className="p-4 text-[#6E675F]">{u.phone || '—'}</td>
                    <td className="p-4 text-[#6E675F]">{formatDate(u.createdAt)}</td>
                    <td className="p-4">{custOrders.length}</td>
                    <td className="p-4 font-medium">{formatPrice(spend)}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 border text-[10px] uppercase ${getStatusBadgeClass(u.status || 'active')}`}>
                        {u.status || 'active'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        to={`/admin/customers/${u.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D8C3A5] hover:bg-[#252321] hover:text-white"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminCustomersPage;
