import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { paymentService } from '../../services/api';
import { formatPrice, formatDateTime, getStatusBadgeClass } from '../../utils/formatters';

const AdminPaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentService
      .getAll()
      .then((data) => setPayments([...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      const mOk = methodFilter === 'All' || p.method === methodFilter;
      const sOk = statusFilter === 'All' || p.status === statusFilter;
      return mOk && sOk;
    });
  }, [payments, methodFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Transactions</p>
        <h1 className="font-serif text-3xl text-[#252321]">Payment Management</h1>
      </div>

      <div className="bg-white border border-[#E5DDD0] p-4 flex flex-wrap gap-4">
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="px-4 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
        >
          <option value="All">All Methods</option>
          <option value="Razorpay">Razorpay (Demo)</option>
          <option value="COD">Cash on Delivery</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
        >
          <option value="All">All Statuses</option>
          <option value="Success">Success</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>
      </div>

      <div className="bg-white border border-[#E5DDD0] overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#6E675F]">Loading payment records...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F6F1] border-b border-[#E5DDD0] uppercase tracking-wider text-[#6E675F]">
              <tr>
                <th className="p-4">Transaction ID</th>
                <th className="p-4">Order ID</th>
                <th className="p-4">Method</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE2D7]">
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="p-4 font-mono text-[11px]">{p.transactionId}</td>
                  <td className="p-4">
                    {p.orderId !== 'UNPAID-ATTEMPT' ? (
                      <Link to={`/admin/orders/${p.orderId}`} className="underline text-[#252321]">
                        {p.orderId}
                      </Link>
                    ) : (
                      <span className="text-[#6E675F]">{p.orderId}</span>
                    )}
                  </td>
                  <td className="p-4">{p.method}</td>
                  <td className="p-4 font-medium">{formatPrice(p.amount)}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 border text-[10px] uppercase ${getStatusBadgeClass(p.status)}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-[#6E675F]">{formatDateTime(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminPaymentsPage;
