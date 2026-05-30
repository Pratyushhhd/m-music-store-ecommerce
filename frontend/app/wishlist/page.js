'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const res = await api.get('/wishlist');
      setItems(res.data);
    } catch (error) {
      console.error('Failed to fetch wishlist');
    }
    setLoading(false);
  };

  const removeItem = async (id) => {
    await api.delete('/wishlist/' + id);
    setItems(items.filter(item => item.id !== id));
  };

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-24 text-center">Loading...</div>;

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <Heart className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-4">Your Wishlist is Empty</h1>
        <Link href="/products" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item) => (
          <div key={item.id} className="card group">
            <Link href={'/product/' + item.slug}>
              <div className="aspect-square bg-neutral-100 relative overflow-hidden">
                {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" />}
              </div>
            </Link>
            <div className="p-4">
              <Link href={'/product/' + item.slug}>
                <h3 className="font-semibold mb-2 hover:text-amber-600 transition-colors">{item.name}</h3>
              </Link>
              <p className="text-lg font-bold mb-4">NPR {item.price}</p>
              <div className="flex gap-2">
                <button onClick={() => addToCart(item.product_id)} className="btn-primary flex-1 py-2 text-sm gap-2">
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </button>
                <button onClick={() => removeItem(item.id)} className="p-2 border rounded-lg hover:bg-red-50 text-red-500">
                  <Heart className="h-4 w-4 fill-current" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
