import React, { useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { apiRequest } from '../api/client';

const STAGES = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    Promise.all([apiRequest('/orders/mine'), apiRequest('/notifications')])
      .then(([oRes, nRes]) => {
        setOrders(oRes.orders || []);
        setNotifications(nRes.notifications || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const markRead = async (id) => {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="border-b border-hairline pb-5 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Orders & Notifications</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Orders Lifecycle */}
        <div className="lg:col-span-8 space-y-6">
          <h2 className="text-sm font-semibold text-slate uppercase tracking-wider">
            Order History ({orders.length})
          </h2>
          {loading ? (
            <div className="bg-white border border-hairline rounded-2xl p-8 text-sm text-slate">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-hairline rounded-2xl p-8 text-sm text-slate">
              You have not placed any orders yet.
            </div>
          ) : (
            orders.map((order) => {
              const stageIdx = STAGES.indexOf(order.status);
              const isCancelled = order.status === 'Cancelled';
              return (
                <div key={order.id} className="bg-white border border-hairline rounded-2xl p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
                    <div>
                      <span className="font-mono text-sm font-semibold text-ink">
                        {order.order_number}
                      </span>
                      <span className="font-mono text-xs text-slate ml-3">
                        {new Date(order.created_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          isCancelled ? 'bg-signal text-white' : 'bg-ink text-white'
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums">
                        ${Number(order.grand_total).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Chronological Lifecycle Stepper */}
                  {!isCancelled && (
                    <div className="grid grid-cols-5 gap-2">
                      {STAGES.map((st, idx) => {
                        const completed = idx <= stageIdx;
                        return (
                          <div key={st} className="space-y-1.5 min-w-0">
                            <div
                              className={`h-1.5 rounded-full ${
                                completed ? 'bg-ink' : 'bg-hairline'
                              }`}
                            />
                            <p
                              className={`text-[11px] truncate ${
                                completed ? 'text-ink font-semibold' : 'text-slate'
                              }`}
                            >
                              {st}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {order.tracking_estimate && (
                    <p className="text-xs text-slate bg-alabaster px-4 py-2.5 rounded-xl border border-hairline">
                      {order.tracking_estimate}
                    </p>
                  )}

                  <div className="divide-y divide-hairline border-t border-hairline">
                    {order.items.map((it) => (
                      <div key={it.id} className="py-2.5 flex justify-between gap-4 text-sm">
                        <div className="min-w-0">
                          <span className="font-mono text-xs text-slate mr-2">{it.sku}</span>
                          <span className="font-medium text-ink">{it.product_name}</span>
                          <span className="font-mono text-xs text-slate ml-2">&times;{it.quantity}</span>
                        </div>
                        <span className="font-mono text-sm tabular-nums shrink-0">
                          ${Number(it.line_total).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* In-App Notification Feed */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-ink" />
            <h2 className="text-sm font-semibold text-slate uppercase tracking-wider">
              Order Updates
            </h2>
          </div>

          <div className="bg-white border border-hairline rounded-2xl divide-y divide-hairline overflow-hidden">
            {notifications.length === 0 ? (
              <div className="p-6 text-sm text-slate">No notifications yet.</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 space-y-1.5 ${n.is_read ? 'opacity-70' : 'bg-alabaster/60'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded-full border border-hairline bg-white text-slate">
                      {n.channel}
                    </span>
                    {!n.is_read && (
                      <button
                        type="button"
                        onClick={() => markRead(n.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-signal transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" /> Mark Read
                      </button>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-ink">{n.title}</p>
                  <p className="text-xs text-slate leading-relaxed">{n.message}</p>
                  <p className="font-mono text-xs text-slate">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
