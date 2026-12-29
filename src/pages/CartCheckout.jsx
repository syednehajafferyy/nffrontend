import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShieldCheck, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

export default function CartCheckout() {
  const { items, updateQty, removeItem, clearCart, estimatedSubtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    postal_code: '',
    country: 'United States',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setShipping((prev) => ({
      ...prev,
      name: prev.name || user.full_name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || user.phone || '',
    }));
  }, [user]);

  const estShipping = estimatedSubtotal >= 250 || estimatedSubtotal === 0 ? 0 : 15;
  const estTax = Number((estimatedSubtotal * 0.08).toFixed(2));
  const estGrand = Number((estimatedSubtotal + estShipping + estTax).toFixed(2));

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth?redirect=/cart');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      // Only send product_id, variant_id, quantity — totals are strictly calculated on backend
      const payload = {
        items: items.map((i) => ({
          product_id: i.product_id,
          variant_id: i.variant_id,
          quantity: i.quantity,
        })),
        shipping,
      };
      const res = await apiRequest('/orders', { method: 'POST', body: payload });
      clearCart();
      navigate('/order-confirmation', { state: { order: res.order, items: res.items } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-sm font-medium text-slate">Your shopping bag is empty</p>
        <h1 className="text-3xl font-bold tracking-tight mt-2 mb-6">No hardware selected yet.</h1>
        <Link to="/shop" className="btn-primary">
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="border-b border-hairline pb-5 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Bag & Shipping Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Line Items + Shipping Form */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white border border-hairline rounded-2xl overflow-hidden">
            <div className="px-6 py-3.5 border-b border-hairline bg-alabaster text-xs font-semibold uppercase tracking-wider text-slate flex justify-between">
              <span>Line Items</span>
              <span className="hidden sm:inline">Quantity / Total</span>
            </div>
            {items.map((item) => (
              <div
                key={item.key}
                className="p-5 border-b border-hairline last:border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="w-20 aspect-[4/3] rounded-xl bg-alabaster overflow-hidden shrink-0">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-slate">{item.sku}</p>
                    <Link
                      to={`/product/${item.slug}`}
                      className="font-semibold text-sm text-ink hover:text-slate transition-colors block truncate"
                    >
                      {item.name}
                    </Link>
                    {item.variant_name && <p className="text-xs text-slate">{item.variant_name}</p>}
                    <p className="font-mono text-xs text-slate mt-1 tabular-nums">
                      ${item.unit_price.toFixed(2)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="flex items-center border border-hairline rounded-full bg-white">
                    <button
                      type="button"
                      onClick={() => updateQty(item.key, item.quantity - 1)}
                      className="px-3 py-1.5 font-mono text-xs hover:bg-alabaster rounded-l-full transition-colors"
                    >
                      -
                    </button>
                    <span className="px-3 py-1.5 font-mono text-xs tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.key, item.quantity + 1)}
                      className="px-3 py-1.5 font-mono text-xs hover:bg-alabaster rounded-r-full transition-colors"
                    >
                      +
                    </button>
                  </div>

                  <div className="w-24 text-right font-mono text-sm font-semibold tabular-nums">
                    ${(item.unit_price * item.quantity).toFixed(2)}
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.key)}
                    className="p-2 rounded-full text-slate hover:text-signal hover:bg-alabaster transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Shipping Form */}
          <form
            id="checkout-form"
            onSubmit={handleCheckout}
            className="bg-white border border-hairline rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <h2 className="text-lg font-bold text-ink">Shipping Details</h2>
            {!user && (
              <div className="p-3.5 bg-alabaster border border-hairline rounded-xl text-sm text-ink">
                You will be prompted to sign in before finalizing your order.{' '}
                <Link to="/auth?redirect=/cart" className="underline font-semibold text-signal">
                  Sign in now
                </Link>
              </div>
            )}
            {error && (
              <div className="p-3.5 rounded-xl border border-signal bg-signal/5 text-xs text-signal font-mono">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate mb-1.5">Full Name *</label>
                <input
                  required
                  className="input-field"
                  value={shipping.name}
                  onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate mb-1.5">
                  Email (for order receipt) *
                </label>
                <input
                  required
                  type="email"
                  className="input-field"
                  value={shipping.email}
                  onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate mb-1.5">
                  Phone (for delivery updates)
                </label>
                <input
                  className="input-field"
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate mb-1.5">Country *</label>
                <input
                  required
                  className="input-field"
                  value={shipping.country}
                  onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate mb-1.5">
                  Street Address *
                </label>
                <input
                  required
                  className="input-field"
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate mb-1.5">City *</label>
                <input
                  required
                  className="input-field"
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate mb-1.5">Postal Code *</label>
                <input
                  required
                  className="input-field"
                  value={shipping.postal_code}
                  onChange={(e) => setShipping({ ...shipping, postal_code: e.target.value })}
                />
              </div>
            </div>
          </form>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-hairline rounded-2xl p-6 sticky top-24 space-y-5">
            <h2 className="text-lg font-bold text-ink">Order Summary</h2>
            <div className="space-y-3 text-sm border-y border-hairline py-4 font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate">Estimated Subtotal</span>
                <span>${estimatedSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate">Shipping</span>
                <span>{estShipping === 0 ? 'FREE' : `$${estShipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate">Estimated Tax (8%)</span>
                <span>${estTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-hairline text-base font-bold">
                <span>Total</span>
                <span className="text-ink">${estGrand.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-slate leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-moss shrink-0 mt-0.5" />
              <span>
                Final pricing, tax, and shipping are verified and calculated on the server at checkout.
              </span>
            </div>

            <button type="submit" form="checkout-form" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Placing Order...' : user ? 'Place Order' : 'Sign In to Checkout'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
