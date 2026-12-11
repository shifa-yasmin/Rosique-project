import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { userService, orderService } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { formatDate, formatPrice, getStatusBadgeClass } from '../../utils/formatters';

const AdminCustomerDetailsPage = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    Promise.all([userService.getById(id), orderService.getAll({ userId: id })]).then(
      ([cust, ords]) => {
        setCustomer(cust);
        setOrders(ords);
      }
    );
  }, [id]);

  const toggleStatus = async () => {
    const next = customer.status === 'inactive' ? 'active' : 'inactive';
    const updated = await userService.update(customer.id, { status: next });
    setCustomer(updated);
    showToast(`Customer account marked ${next}.`);
  };

  if (!customer) return <div className="p-10 text-xs text-[#6E675F]">Loading customer...</div>;

  return (
    <div className="max-w-5xl space-y-6">
      <Link
        to="/admin/customers"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#6E675F] hover:text-[#252321]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Customers
      </Link>

      <div className="bg-white border border-[#E5DDD0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#252321]">{customer.username}</h1>
          <p className="text-xs text-[#6E675F]">
            {customer.email} • {customer.phone || 'No phone'} • Joined {formatDate(customer.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 border text-xs uppercase ${getStatusBadgeClass(customer.status || 'active')}`}>
            {customer.status || 'active'}
          </span>
          <button
            onClick={toggleStatus}
            className="px-4 py-2 border border-[#252321] text-xs uppercase tracking-wider hover:bg-[#252321] hover:text-white"
          >
            {customer.status === 'inactive' ? 'Activate Account' : 'Deactivate Account'}
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E5DDD0] p-6">
        <h2 className="font-serif text-xl text-[#252321] mb-4">
          Purchase History ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="text-xs text-[#6E675F]">No orders placed by this customer yet.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAE2D7] uppercase text-[#6E675F]">
              <tr>
                <th className="py-2.5">Order ID</th>
                <th className="py-2.5">Date</th>
                <th className="py-2.5">Payment</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE2D7]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 font-medium">
                    <Link to={`/admin/orders/${o.id}`} className="underline">
                      {o.id}
                    </Link>
                  </td>
                  <td className="py-3 text-[#6E675F]">{formatDate(o.createdAt)}</td>
                  <td className="py-3">{o.paymentMethod}</td>
                  <td className="py-3">{o.orderStatus}</td>
                  <td className="py-3 text-right font-medium">{formatPrice(o.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminCustomerDetailsPage;
