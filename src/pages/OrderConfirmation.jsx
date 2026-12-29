import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function OrderConfirmation() {
  const { state } = useLocation();
  const order = state?.order;
  const items = state?.items || [];

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-slate">No recent order found in this session.</p>
        <Link to="/orders" className="btn-primary mt-5">
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-14 w-full">
      <div className="bg-white border border-hairline rounded-2xl p-8">
        <div className="flex items-center gap-2.5 text-moss mb-4">
          <CheckCircle2 className="w-6 h-6" />
          <span className="text-sm font-semibold">Order Confirmed</span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight">Thank you, {order.shipping_name}.</h1>
        <p className="text-sm text-slate mt-2 leading-relaxed">
          Order <span className="font-mono text-ink font-semibold">{order.order_number}</span> has been recorded. A receipt has been queued for{' '}
          <span className="font-mono text-ink">{order.shipping_email}</span> and logged to your account.
        </p>

        <div className="border-t border-b border-hairline my-6 divide-y divide-hairline">
          {items.map((it, idx) => (
            <div key={idx} className="py-3.5 flex justify-between gap-4 text-sm">
              <div>
                <span className="font-mono text-xs text-slate mr-2">{it.sku}</span>
                <span className="font-medium text-ink">{it.product_name}</span>
                {it.variant_name && <span className="text-xs text-slate ml-2">({it.variant_name})</span>}
                <span className="font-mono text-xs text-slate ml-2">&times;{it.quantity}</span>
              </div>
              <span className="font-mono tabular-nums shrink-0">${Number(it.line_total).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate mb-2">
              Shipping Destination
            </p>
            <p>{order.shipping_address}</p>
            <p>
              {order.shipping_city}, {order.shipping_postal_code}
            </p>
            <p>{order.shipping_country}</p>
          </div>
          <div className="font-mono space-y-2 tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate">Subtotal</span>
              <span>${Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate">Shipping</span>
              <span>
                {Number(order.shipping_fee) === 0 ? 'FREE' : `$${Number(order.shipping_fee).toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate">Tax</span>
              <span>${Number(order.tax_amount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2.5 border-t border-hairline">
              <span>Grand Total</span>
              <span>${Number(order.grand_total).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/orders" className="btn-primary">
            Track Order <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/shop" className="btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
