import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';

const STATUSES = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

const STATUS_BADGE = {
  Pending: 'bg-amber/10 text-amber',
  Confirmed: 'bg-ink text-white',
  Packed: 'bg-ink text-white',
  Shipped: 'bg-ink text-white',
  Delivered: 'bg-moss/10 text-moss',
  Cancelled: 'bg-signal/10 text-signal',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [toast, setToast] = useState('');

  const load = () => {
    apiRequest('/admin/orders').then((r) => setOrders(r.orders || [])).catch(console.error);
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status: newStatus },
      });
      setToast(`Status updated to ${newStatus}. Customer notification and email queued.`);
      setTimeout(() => setToast(''), 4000);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate">Fulfillment Pipeline</p>
        <h1 className="text-2xl font-bold tracking-tight mt-1">Customer Orders</h1>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-moss/10 border border-moss/30 text-moss text-sm font-medium">
          {toast}
        </div>
      )}

      <div className="bg-white border border-hairline rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-alabaster border-b border-hairline font-mono text-xs uppercase text-slate">
                <th className="py-3.5 px-4">Order</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4 text-right">Total</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-sm">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-sm text-slate">
                    No customer orders recorded yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="align-top">
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-mono text-xs font-bold text-ink">{o.order_number}</div>
                      <div className="font-mono text-xs text-slate mt-0.5">
                        {new Date(o.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-ink">{o.shipping_name}</div>
                      <div className="font-mono text-xs text-slate">{o.shipping_email}</div>
                    </td>
                    <td className="py-4 px-4 min-w-[220px]">
                      <div className="space-y-1 text-xs">
                        {o.items.map((it) => (
                          <div key={it.id} className="flex justify-between gap-3 font-mono text-slate">
                            <span className="truncate">
                              {it.sku} &times;{it.quantity}
                            </span>
                            <span className="tabular-nums shrink-0">
                              ${Number(it.line_total).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                      ${Number(o.grand_total).toFixed(2)}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          STATUS_BADGE[o.status] || 'bg-alabaster text-ink'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        className="h-9 bg-alabaster border border-hairline rounded-xl px-3 font-mono text-xs text-ink focus:outline-none focus:border-ink"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
