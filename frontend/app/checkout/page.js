'use client';
import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const { cartItems, cartTotal } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('esewa');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) router.push('/login?redirect=/checkout');
    fetchAddresses();
  }, [user]);

  const fetchAddresses = async () => {
    try {
      const res = await api.get('/addresses');
      setAddresses(res.data);
      if (res.data.length > 0) setSelectedAddress(res.data[0].id);
    } catch (error) {
      console.error('Failed to fetch addresses');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) return alert('Please select a delivery address');
    setLoading(true);

    try {
      const orderRes = await api.post('/orders', {
        shippingAddressId: selectedAddress,
        billingAddressId: selectedAddress,
        notes: '',
      });

      const order = orderRes.data.order;

      if (paymentMethod === 'esewa') {
        const res = await api.post('/payments/esewa/initiate', { orderId: order.id });
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = res.data.gateway_url;

        Object.keys(res.data).forEach(key => {
          if (key !== 'gateway_url') {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = res.data[key];
            form.appendChild(input);
          }
        });

        document.body.appendChild(form);
        form.submit();
      } else if (paymentMethod === 'khalti') {
        const res = await api.post('/payments/khalti/initiate', { orderId: order.id });
        window.location.href = res.data.paymentUrl;
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create order');
      setLoading(false);
    }
  };

  if (!user) return null;

  const shipping = cartTotal > 5000 ? 0 : 250;
  const tax = cartTotal * 0.13;
  const total = cartTotal + shipping + tax;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Delivery Address</h2>
            <div className="space-y-3">
              {addresses.map((addr) => (
                <label key={addr.id} className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:border-amber-500 transition-colors">
                  <input
                    type="radio"
                    name="address"
                    value={addr.id}
                    checked={selectedAddress === addr.id}
                    onChange={() => setSelectedAddress(addr.id)}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <p className="font-medium">{addr.recipient_name || user.firstName + ' ' + user.lastName}</p>
                    <p className="text-sm text-neutral-500">{addr.address_line1}, {addr.city}</p>
                    <p className="text-sm text-neutral-500">Phone: {addr.phone}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'esewa', name: 'eSewa', color: 'bg-green-600', icon: '💚' },
                { id: 'khalti', name: 'Khalti', color: 'bg-purple-600', icon: '💜' },
                { id: 'cod', name: 'Cash on Delivery', color: 'bg-neutral-600', icon: '💵' },
              ].map((method) => (
                <label
                  key={method.id}
                  className={'relative flex flex-col items-center p-6 border-2 rounded-xl cursor-pointer transition-all ' +
                    (paymentMethod === method.id ? 'border-amber-500 bg-amber-50' : 'border-neutral-200 hover:border-neutral-300')}
                >
                  <input type="radio" name="payment" value={method.id} checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} className="sr-only" />
                  <span className="text-3xl mb-2">{method.icon}</span>
                  <span className="font-semibold text-neutral-900">{method.name}</span>
                  {paymentMethod === method.id && (
                    <span className="absolute top-3 right-3 h-4 w-4 bg-amber-500 rounded-full border-2 border-white" />
                  )}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="space-y-4 mb-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="h-16 w-16 bg-neutral-100 rounded-lg flex-shrink-0 overflow-hidden relative">
                    {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm line-clamp-2">{item.name}</p>
                    <p className="text-sm text-neutral-500">Qty: {item.quantity}</p>
                    <p className="font-medium text-sm">NPR {item.price * item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-neutral-200 pt-4 space-y-2 mb-6">
              <div className="flex justify-between text-sm"><span className="text-neutral-500">Subtotal</span><span>NPR {cartTotal}</span></div>
              <div className="flex justify-between text-sm"><span className="text-neutral-500">Shipping</span><span>{shipping === 0 ? 'Free' : 'NPR ' + shipping}</span></div>
              <div className="flex justify-between text-sm"><span className="text-neutral-500">Tax (13%)</span><span>NPR {tax.toFixed(2)}</span></div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-neutral-200">
                <span>Total</span>
                <span>NPR {total.toFixed(2)}</span>
              </div>
            </div>

            <button onClick={handlePlaceOrder} disabled={loading || cartItems.length === 0} className="btn-primary w-full py-4 text-lg">
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
