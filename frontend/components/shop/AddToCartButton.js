'use client';
import { useCart } from '@/context/CartContext';
import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';

export default function AddToCartButton({ productId, disabled }) {
  const { addToCart } = useCart();
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    await addToCart(productId, 1);
    setLoading(false);
  };

  return (
    <button 
      onClick={handleClick}
      disabled={disabled || loading}
      className="btn-primary flex-1 gap-2"
    >
      <ShoppingCart className="h-5 w-5" />
      {loading ? 'Adding...' : 'Add to Cart'}
    </button>
  );
}
