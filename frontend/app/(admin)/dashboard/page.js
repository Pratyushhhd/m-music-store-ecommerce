'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Package, Users, DollarSign, ShoppingBag, TrendingUp, AlertTriangle } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const res = await api.get('/admin/dashboard');
    setStats(res.data);
  };

  if (!stats) return <div>Loading...</div>;

  const statCards = [
    { label: 'Total Revenue', value: 'NPR ' + stats.total_revenue, icon: DollarSign, color: 'bg-green-100 text-green-600' },
    { label: 'Total Orders', value: stats.total_orders, icon: ShoppingBag, color: 'bg-amber-100 text-amber-600' },
    { label: 'Total Customers', value: stats.total_customers, icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Products', value: stats.total_products, icon: Package, color: 'bg-purple-100 text-purple-600' },
    { label: "Today's Orders", value: stats.today_orders, icon: TrendingUp, color: 'bg-teal-100 text-teal-600' },
    { label: 'Low Stock Items', value: stats.low_stock_count, icon: AlertTriangle, color: 'bg-red-100 text-red-600' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-neutral-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat, idx) => (
          <div key={idx} className="card p-6 flex items-center gap-4">
            <div className={'p-3 rounded-lg ' + stat.color}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-neutral-500">{stat.label}</p>
              <p className="text-2xl font-bold text-neutral-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="p-6 border-b border-neutral-200">
          <h2 className="text-lg font-semibold">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 text-neutral-500">
              <tr>
                <th className="px-6 py-3 font-medium">Order ID</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Total</th>
                <th className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              <tr><td colSpan={5} className="px-6 py-8 text-center text-neutral-400">Load orders from API</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
