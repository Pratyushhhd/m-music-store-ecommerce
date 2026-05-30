'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { ShoppingCart, Heart, User, Menu, X, Search } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-neutral-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-neutral-900 tracking-tight">Harmony</span>
            <span className="text-amber-600 font-semibold">Store</span>
          </Link>

          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search instruments, brands..."
                className="w-full pl-10 pr-4 py-2 rounded-full border border-neutral-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 bg-neutral-50"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-neutral-400" />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/wishlist" className="text-neutral-600 hover:text-amber-600 transition-colors">
              <Heart className="h-6 w-6" />
            </Link>
            <Link href="/cart" className="relative text-neutral-600 hover:text-amber-600 transition-colors">
              <ShoppingCart className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                  {cartCount}
                </span>
              )}
            </Link>
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/account" className="flex items-center gap-2 text-neutral-700 hover:text-amber-600">
                  <User className="h-5 w-5" />
                  <span className="text-sm font-medium">{user.firstName}</span>
                </Link>
                {user.role === 'admin' && (
                  <Link href="/admin/dashboard" className="text-sm font-medium text-amber-600 hover:text-amber-700">
                    Admin
                  </Link>
                )}
                <button onClick={logout} className="text-sm text-neutral-500 hover:text-neutral-900">Logout</button>
              </div>
            ) : (
              <Link href="/login" className="btn-primary py-2 px-4 text-sm">Sign In</Link>
            )}
          </div>

          <button 
            className="md:hidden p-2 text-neutral-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-4">
          <input type="text" placeholder="Search..." className="w-full px-4 py-2 rounded-lg border border-neutral-300" />
          <Link href="/products" className="block text-neutral-700 font-medium">All Products</Link>
          <Link href="/cart" className="block text-neutral-700 font-medium">Cart ({cartCount})</Link>
          <Link href="/wishlist" className="block text-neutral-700 font-medium">Wishlist</Link>
          {user ? (
            <>
              <Link href="/account" className="block text-neutral-700 font-medium">My Account</Link>
              <button onClick={logout} className="block text-red-600 font-medium">Logout</button>
            </>
          ) : (
            <Link href="/login" className="block text-amber-600 font-medium">Sign In</Link>
          )}
        </div>
      )}
    </nav>
  );
}
