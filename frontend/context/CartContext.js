'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from './AuthContext';

const CartContext = createContext({});

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const { user } = useAuth();

  const fetchCart = async () => {
    if (!user) {
      const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartItems(localCart);
      calculateTotal(localCart);
      return;
    }
    try {
      const res = await api.get('/cart');
      setCartItems(res.data.items);
      setCartTotal(res.data.total);
    } catch (error) {
      console.error('Failed to fetch cart');
    }
  };

  const calculateTotal = (items) => {
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setCartTotal(parseFloat(total.toFixed(2)));
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      return;
    }
    await api.post('/cart', { productId, quantity });
    await fetchCart();
  };

  const removeFromCart = async (itemId) => {
    await api.delete('/cart/' + itemId);
    await fetchCart();
  };

  const updateQuantity = async (itemId, quantity) => {
    await api.put('/cart/' + itemId, { quantity });
    await fetchCart();
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, cartTotal, cartCount, addToCart, removeFromCart, updateQuantity, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
