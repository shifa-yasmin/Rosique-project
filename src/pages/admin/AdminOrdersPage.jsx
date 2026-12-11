import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import { orderService } from '../../services/api';
import { formatPrice, formatDate, ORDER_STATUSES, getStatusBadgeClass } from '../../utils/formatters';

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getAll()
      .then((data) => setOrders([...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'All' || o.orderStatus === statusFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName?.toLowerCase().includes(q) ||
        o.customerEmail?.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [orders, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Fulfillment</p>
        <h1 className="font-serif text-3xl text-[#252321]">Orders ({orders.length})</h1>
      </div>

      <div className="bg-white border border-[#E5DDD0] p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6E675F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, customer name, or email..."
            className="w-full pl-9 pr-4 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
        >
          <option value="All">All Statuses</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#E5DDD0] overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#6E675F]">Loading orders...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F6F1] border-b border-[#E5DDD0] uppercase tracking-wider text-[#6E675F]">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE2D7]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#F8F6F1]/50">
                  <td className="p-4 font-medium text-[#252321]">{o.id}</td>
                  <td className="p-4">
                    <p className="text-[#252321]">{o.customerName}</p>
                    <p className="text-[10px] text-[#6E675F]">{o.customerEmail}</p>
                  </td>
                  <td className="p-4 text-[#6E675F]">{formatDate(o.createdAt)}</td>
                  <td className="p-4">
                    <span>{o.paymentMethod}</span>
                    <span className="block text-[10px] text-[#6E675F]">{o.paymentStatus}</span>
                  </td>
                  <td className="p-4 font-medium">{formatPrice(o.totalAmount)}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 border text-[10px] uppercase ${getStatusBadgeClass(o.orderStatus)}`}>
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Link
                      to={`/admin/orders/${o.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D8C3A5] hover:bg-[#252321] hover:text-white transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminOrdersPage;
