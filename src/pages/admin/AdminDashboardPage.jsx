import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Gem,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  orderService,
  productService,
  userService,
  categoryService,
} from '../../services/api';
import { formatPrice, ORDER_STATUSES } from '../../utils/formatters';

const AdminDashboardPage = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      orderService.getAll(),
      productService.getAll(),
      userService.getAll(),
      categoryService.getAll(),
    ])
      .then(([ords, prods, usrs, cats]) => {
        setOrders(ords);
        setProducts(prods);
        setUsers(usrs);
        setCategories(cats);
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
    const pendingOrders = orders.filter((o) => o.orderStatus === 'Pending').length;
    const deliveredOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;
    const customers = users.filter((u) => u.role === 'user').length;
    const lowStockProducts = products.filter((p) => p.stock <= 5);

    // Monthly revenue aggregation from actual orders
    const monthMap = new Map();
    validOrders.forEach((o) => {
      const d = new Date(o.createdAt);
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      monthMap.set(label, (monthMap.get(label) || 0) + (Number(o.totalAmount) || 0));
    });
    const monthlyRevenue = Array.from(monthMap.entries()).map(([month, amount]) => ({
      month,
      amount,
    }));

    // Order status distribution
    const statusCounts = ORDER_STATUSES.map((st) => ({
      status: st,
      count: orders.filter((o) => o.orderStatus === st).length,
    }));

    // Best-selling products from actual order items
    const prodSales = new Map();
    validOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const prev = prodSales.get(item.name) || { qty: 0, revenue: 0 };
        prodSales.set(item.name, {
          qty: prev.qty + item.quantity,
          revenue: prev.revenue + item.price * item.quantity,
        });
      });
    });
    const topProducts = Array.from(prodSales.entries())
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Category performance
    const catStats = categories.map((c) => {
      const catProds = products.filter((p) => p.category === c.name);
      const catProductIds = new Set(catProds.map((p) => p.id));
      let revenue = 0;
      validOrders.forEach((o) => {
        (o.items || []).forEach((item) => {
          if (catProductIds.has(item.productId)) {
            revenue += item.price * item.quantity;
          }
        });
      });
      return { name: c.name, count: catProds.length, revenue };
    });

    return {
      totalRevenue,
      totalOrders: orders.length,
      customers,
      totalProducts: products.length,
      pendingOrders,
      deliveredOrders,
      lowStockProducts,
      monthlyRevenue,
      statusCounts,
      topProducts,
      catStats,
    };
  }, [orders, products, users, categories]);

  if (loading) {
    return (
      <div className="py-20 text-center text-xs uppercase tracking-widest text-[#6E675F]">
        Loading Atelier Analytics...
      </div>
    );
  }

  const maxMonthly = Math.max(...stats.monthlyRevenue.map((m) => m.amount), 1);
  const maxCatRev = Math.max(...stats.catStats.map((c) => c.revenue), 1);

  const metricCards = [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: IndianRupee },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
    { label: 'Customers', value: stats.customers, icon: Users },
    { label: 'Products', value: stats.totalProducts, icon: Gem },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock },
    { label: 'Delivered Orders', value: stats.deliveredOrders, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">
            Live db.json Analytics
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#252321]">Atelier Overview</h1>
        </div>
        <Link
          to="/admin/products/add"
          className="px-5 py-2.5 bg-[#252321] text-white text-xs uppercase tracking-[0.18em] hover:bg-[#9B7F4E] transition-colors self-start"
        >
          + Add Creation
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white border border-[#E5DDD0] p-5">
              <div className="flex items-center justify-between text-[#9B7F4E] mb-3">
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E675F]">
                  {card.label}
                </span>
                <Icon className="w-4 h-4" />
              </div>
              <p className="font-serif text-2xl text-[#252321]">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="lg:col-span-7 bg-white border border-[#E5DDD0] p-6">
          <h2 className="font-serif text-xl text-[#252321] mb-1">Monthly Revenue</h2>
          <p className="text-xs text-[#6E675F] mb-6">Computed from non-cancelled orders</p>
          {stats.monthlyRevenue.length === 0 ? (
            <p className="text-xs text-[#6E675F] py-10 text-center">No revenue data yet.</p>
          ) : (
            <div className="flex items-end gap-4 h-48 pt-4 border-b border-[#EAE2D7]">
              {stats.monthlyRevenue.map((m) => {
                const pct = Math.max(12, Math.round((m.amount / maxMonthly) * 100));
                return (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[10px] text-[#6E675F]">{formatPrice(m.amount)}</span>
                    <div
                      style={{ height: `${pct}%` }}
                      className="w-full max-w-[48px] bg-[#B89B68] hover:bg-[#252321] transition-colors"
                    />
                    <span className="text-[10px] uppercase tracking-wider text-[#252321] pb-1">
                      {m.month}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Order Statistics */}
        <div className="lg:col-span-5 bg-white border border-[#E5DDD0] p-6">
          <h2 className="font-serif text-xl text-[#252321] mb-1">Order Statistics</h2>
          <p className="text-xs text-[#6E675F] mb-5">Breakdown by current status</p>
          <div className="space-y-3">
            {stats.statusCounts.map((s) => {
              const pct = stats.totalOrders > 0 ? Math.round((s.count / stats.totalOrders) * 100) : 0;
              return (
                <div key={s.status} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#252321]">{s.status}</span>
                    <span className="text-[#6E675F]">
                      {s.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#F8F6F1] overflow-hidden">
                    <div style={{ width: `${pct}%` }} className="h-full bg-[#252321]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Performance */}
        <div className="lg:col-span-6 bg-white border border-[#E5DDD0] p-6">
          <h2 className="font-serif text-xl text-[#252321] mb-4">Category Performance</h2>
          <div className="space-y-4">
            {stats.catStats.map((c) => {
              const pct = Math.round((c.revenue / maxCatRev) * 100);
              return (
                <div key={c.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#252321]">
                      {c.name} ({c.count} items)
                    </span>
                    <span className="text-[#9B7F4E]">{formatPrice(c.revenue)}</span>
                  </div>
                  <div className="h-2 bg-[#EAE2D7]">
                    <div style={{ width: `${pct}%` }} className="h-full bg-[#B89B68]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Best-Selling Products */}
        <div className="lg:col-span-6 bg-white border border-[#E5DDD0] p-6">
          <h2 className="font-serif text-xl text-[#252321] mb-4">Best-Selling Creations</h2>
          {stats.topProducts.length === 0 ? (
            <p className="text-xs text-[#6E675F]">No sales recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#EAE2D7]">
              {stats.topProducts.map((tp) => (
                <div key={tp.name} className="py-3 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-medium text-[#252321]">{tp.name}</p>
                    <p className="text-[#6E675F]">{tp.qty} unit(s) sold</p>
                  </div>
                  <span className="font-serif text-base text-[#252321]">
                    {formatPrice(tp.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Low Stock Alert Table */}
      <div className="bg-white border border-[#E5DDD0] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-[#252321] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            Low-Stock Alerts ({stats.lowStockProducts.length})
          </h2>
          <Link
            to="/admin/inventory"
            className="text-xs uppercase tracking-wider text-[#9B7F4E] hover:underline"
          >
            Manage Inventory
          </Link>
        </div>
        {stats.lowStockProducts.length === 0 ? (
          <p className="text-xs text-[#6E675F]">All products are well stocked.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAE2D7] text-[#6E675F] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5">SKU</th>
                  <th className="py-2.5">Creation</th>
                  <th className="py-2.5">Category</th>
                  <th className="py-2.5">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE2D7]">
                {stats.lowStockProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 text-[#6E675F]">{p.sku}</td>
                    <td className="py-3 font-medium text-[#252321]">{p.name}</td>
                    <td className="py-3">{p.category}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 border text-[10px] uppercase ${
                          p.stock === 0
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
