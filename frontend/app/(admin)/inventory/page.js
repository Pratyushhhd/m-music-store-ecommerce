'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { AlertTriangle } from 'lucide-react';

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [productsRes, logsRes] = await Promise.all([
      api.get('/products?limit=100'),
      api.get('/admin/inventory/logs?limit=50')
    ]);
    setProducts(productsRes.data.products);
    setLogs(logsRes.data);
  };

  const adjustStock = async (productId, adjustment) => {
    const reason = prompt('Reason for adjustment:');
    if (!reason) return;
    await api.post('/admin/inventory/adjust', { productId, adjustment: parseInt(adjustment), reason, notes: '' });
    fetchData();
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Inventory Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="p-4 border-b bg-neutral-50">
              <h2 className="font-semibold">Products</h2>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-neutral-500">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">SKU</th>
                  <th className="px-6 py-3">Stock</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {product.stock_quantity <= product.low_stock_threshold && (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        )}
                        {product.name}
                      </div>
                    </td>
                    <td className="px-6 py-3">{product.sku}</td>
                    <td className={'px-6 py-3 font-medium ' + (product.stock_quantity <= product.low_stock_threshold ? 'text-red-600' : '')}>
                      {product.stock_quantity}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => adjustStock(product.id, 1)} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">+1</button>
                        <button onClick={() => adjustStock(product.id, -1)} className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">-1</button>
                        <button onClick={() => {
                          const amt = prompt('Adjustment amount (+/-):');
                          if (amt) adjustStock(product.id, amt);
                        }} className="px-2 py-1 bg-neutral-100 rounded text-xs">Custom</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="card overflow-hidden">
            <div className="p-4 border-b bg-neutral-50">
              <h2 className="font-semibold">Recent Logs</h2>
            </div>
            <div className="divide-y divide-neutral-200 max-h-96 overflow-auto">
              {logs.map((log) => (
                <div key={log.id} className="p-4 text-sm">
                  <p className="font-medium">{log.product_name}</p>
                  <p className={'text-xs ' + (log.adjustment > 0 ? 'text-green-600' : 'text-red-600')}>
                    {log.adjustment > 0 ? '+' : ''}{log.adjustment} — {log.reason}
                  </p>
                  <p className="text-xs text-neutral-400">{new Date(log.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
