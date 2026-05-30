'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const res = await api.get('/admin/orders');
    setOrders(res.data);
  };

  const updateStatus = async (id, status) => {
    await api.put('/admin/orders/' + id + '/status', { status });
    fetchOrders();
  };

  const statusColors = {
    pending: 'bg-amber-100 text-amber-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Orders</h1>
      <div className="card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-6 py-3">Order #</th>
              <th className="px-6 py-3">Customer</th>
              <th className="px-6 py-3">Total</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Payment</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="px-6 py-4 font-medium">{order.order_number}</td>
                <td className="px-6 py-4">{order.first_name} {order.last_name}</td>
                <td className="px-6 py-4">NPR {order.total_amount}</td>
                <td className="px-6 py-4">
                  <span className={'px-2 py-1 rounded-full text-xs font-medium ' + (statusColors[order.status] || 'bg-neutral-100')}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 capitalize">{order.payment_status}</td>
                <td className="px-6 py-4">
                  <select 
                    value={order.status} 
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="text-sm border rounded px-2 py-1"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
