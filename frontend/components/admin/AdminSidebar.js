'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingCart, Users, BarChart3, MessageSquare, Settings, Warehouse } from 'lucide-react';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/inventory', label: 'Inventory', icon: Warehouse },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-neutral-200 flex-shrink-0 hidden lg:flex flex-col">
      <div className="p-6 border-b border-neutral-200">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold">Harmony</span>
          <span className="text-amber-600 font-semibold">Admin</span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ' + 
                (isActive ? 'bg-amber-50 text-amber-700' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900')}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-neutral-200">
        <Link href="/" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-neutral-600 hover:text-neutral-900">
          <Settings className="h-5 w-5" />
          Store Settings
        </Link>
      </div>
    </aside>
  );
}
