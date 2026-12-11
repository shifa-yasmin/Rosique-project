import { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { productService, inventoryLogService } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { formatDateTime } from '../../utils/formatters';

const AdminInventoryPage = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [filter, setFilter] = useState('all');

  const loadData = async () => {
    const [prods, invLogs] = await Promise.all([
      productService.getAll(),
      inventoryLogService.getAll(),
    ]);
    setProducts(prods);
    setLogs([...invLogs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    const drafts = {};
    prods.forEach((p) => {
      drafts[p.id] = p.stock;
    });
    setStockDrafts(drafts);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateStock = async (product) => {
    const nextStock = Math.max(0, Number(stockDrafts[product.id]) || 0);
    const diff = nextStock - product.stock;
    if (diff === 0) return;

    await productService.update(product.id, {
      stock: nextStock,
      available: nextStock > 0,
    });
    await inventoryLogService.create({
      id: `inv-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      change: diff,
      newStock: nextStock,
      reason: 'Admin Manual Adjustment',
      createdAt: new Date().toISOString(),
    });
    showToast(`Stock updated for ${product.name}.`);
    loadData();
  };

  const displayed = products.filter((p) => {
    if (filter === 'low') return p.stock > 0 && p.stock <= 5;
    if (filter === 'out') return p.stock === 0;
    return true;
  });

  const lowCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#9B7F4E]">Stock Control</p>
        <h1 className="font-serif text-3xl text-[#252321]">Inventory Management</h1>
      </div>

      {/* Alert Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => setFilter('all')}
          className={`p-5 border text-left ${filter === 'all' ? 'bg-[#252321] text-white border-[#252321]' : 'bg-white border-[#E5DDD0]'}`}
        >
          <p className="text-[10px] uppercase tracking-widest opacity-70">All Creations</p>
          <p className="font-serif text-2xl mt-1">{products.length}</p>
        </button>
        <button
          onClick={() => setFilter('low')}
          className={`p-5 border text-left ${filter === 'low' ? 'bg-amber-900 text-white border-amber-900' : 'bg-white border-[#E5DDD0]'}`}
        >
          <p className="text-[10px] uppercase tracking-widest opacity-70 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Low Stock (≤ 5)
          </p>
          <p className="font-serif text-2xl mt-1">{lowCount}</p>
        </button>
        <button
          onClick={() => setFilter('out')}
          className={`p-5 border text-left ${filter === 'out' ? 'bg-rose-900 text-white border-rose-900' : 'bg-white border-[#E5DDD0]'}`}
        >
          <p className="text-[10px] uppercase tracking-widest opacity-70">Out of Stock</p>
          <p className="font-serif text-2xl mt-1">{outCount}</p>
        </button>
      </div>

      {/* Stock Table */}
      <div className="bg-white border border-[#E5DDD0] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F6F1] border-b border-[#E5DDD0] uppercase tracking-wider text-[#6E675F]">
            <tr>
              <th className="p-4">SKU</th>
              <th className="p-4">Product</th>
              <th className="p-4">Current Stock</th>
              <th className="p-4">Update Stock</th>
              <th className="p-4 text-right">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE2D7]">
            {displayed.map((p) => (
              <tr key={p.id}>
                <td className="p-4 text-[#6E675F]">{p.sku}</td>
                <td className="p-4 font-medium text-[#252321]">{p.name}</td>
                <td className="p-4">
                  <span
                    className={`px-2 py-0.5 border text-[10px] uppercase ${
                      p.stock === 0
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : p.stock <= 5
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    {p.stock} units
                  </span>
                </td>
                <td className="p-4">
                  <input
                    type="number"
                    min="0"
                    value={stockDrafts[p.id] ?? p.stock}
                    onChange={(e) =>
                      setStockDrafts({ ...stockDrafts, [p.id]: e.target.value })
                    }
                    className="w-24 px-3 py-1.5 bg-[#F8F6F1] border border-[#D8C3A5]"
                  />
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleUpdateStock(p)}
                    className="px-4 py-1.5 bg-[#252321] text-white text-[10px] uppercase tracking-wider hover:bg-[#9B7F4E]"
                  >
                    Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Inventory Movement Logs */}
      <div className="bg-white border border-[#E5DDD0] p-6">
        <h2 className="font-serif text-xl text-[#252321] mb-4">Stock Change History</h2>
        <div className="divide-y divide-[#EAE2D7] text-xs">
          {logs.slice(0, 12).map((log) => (
            <div key={log.id} className="py-3 flex flex-wrap justify-between gap-2">
              <div>
                <span className="font-medium text-[#252321]">{log.productName}</span>
                <span className="text-[#6E675F] ml-2">({log.reason})</span>
              </div>
              <div className="flex items-center gap-4">
                <span className={log.change >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                  {log.change >= 0 ? `+${log.change}` : log.change} → {log.newStock}
                </span>
                <span className="text-[#6E675F]">{formatDateTime(log.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminInventoryPage;
