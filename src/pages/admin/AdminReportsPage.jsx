import { useState, useEffect, useMemo } from 'react';
import { orderService, productService, userService } from '../../services/api';
import { formatPrice } from '../../utils/formatters';

const AdminReportsPage = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [fromDate, setFromDate] = useState('2026-01-01');
  const [toDate, setToDate] = useState('2026-12-31');

  useEffect(() => {
    Promise.all([orderService.getAll(), productService.getAll(), userService.getAll()]).then(
      ([ords, prods, usrs]) => {
        setOrders(ords);
        setProducts(prods);
        setUsers(usrs.filter((u) => u.role === 'user'));
      }
    );
  }, []);

  const report = useMemo(() => {
    const start = new Date(fromDate);
    const end = new Date(toDate);
    end.setHours(23, 59, 59, 999);

    const rangeOrders = orders.filter((o) => {
      const d = new Date(o.createdAt);
      return d >= start && d <= end;
    });
    const valid = rangeOrders.filter((o) => o.orderStatus !== 'Cancelled');
    const revenue = valid.reduce((s, o) => s + o.totalAmount, 0);
    const avgOrder = valid.length ? Math.round(revenue / valid.length) : 0;
    const codCount = valid.filter((o) => o.paymentMethod === 'COD').length;
    const rzpCount = valid.filter((o) => o.paymentMethod === 'Razorpay').length;

    return {
      totalOrders: rangeOrders.length,
      validOrders: valid.length,
      cancelled: rangeOrders.length - valid.length,
      revenue,
      avgOrder,
      codCount,
      rzpCount,
    };
  }, [orders, fromDate, toDate]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Intelligence</p>
        <h1 className="font-serif text-3xl text-[#252321]">Atelier Reports</h1>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white border border-[#E5DDD0] p-5 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[#6E675F] mb-1">
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="px-3 py-2 bg-[#F8F6F1] border border-[#D8C3A5] text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E5DDD0] p-6">
          <p className="text-[10px] uppercase tracking-widest text-[#6E675F]">Period Revenue</p>
          <p className="font-serif text-3xl text-[#252321] mt-2">{formatPrice(report.revenue)}</p>
        </div>
        <div className="bg-white border border-[#E5DDD0] p-6">
          <p className="text-[10px] uppercase tracking-widest text-[#6E675F]">Orders in Range</p>
          <p className="font-serif text-3xl text-[#252321] mt-2">{report.totalOrders}</p>
          <p className="text-[11px] text-[#6E675F] mt-1">{report.cancelled} cancelled</p>
        </div>
        <div className="bg-white border border-[#E5DDD0] p-6">
          <p className="text-[10px] uppercase tracking-widest text-[#6E675F]">Avg Order Value</p>
          <p className="font-serif text-3xl text-[#252321] mt-2">{formatPrice(report.avgOrder)}</p>
        </div>
        <div className="bg-white border border-[#E5DDD0] p-6">
          <p className="text-[10px] uppercase tracking-widest text-[#6E675F]">Payment Split</p>
          <p className="font-serif text-xl text-[#252321] mt-2">
            Razorpay: {report.rzpCount} • COD: {report.codCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5DDD0] p-6">
          <h2 className="font-serif text-xl text-[#252321] mb-3">Catalog Report</h2>
          <p className="text-xs text-[#6E675F]">Total Creations: {products.length}</p>
          <p className="text-xs text-[#6E675F] mt-1">
            Total Inventory Units: {products.reduce((s, p) => s + p.stock, 0)}
          </p>
        </div>
        <div className="bg-white border border-[#E5DDD0] p-6">
          <h2 className="font-serif text-xl text-[#252321] mb-3">Customer Report</h2>
          <p className="text-xs text-[#6E675F]">Registered Customers: {users.length}</p>
          <p className="text-xs text-[#6E675F] mt-1">
            Active Accounts: {users.filter((u) => u.status !== 'inactive').length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminReportsPage;
