import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/admin/dashboard')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-sm text-slate py-8">Loading store overview...</div>;
  if (!data) return <div className="text-sm text-signal py-8">Failed to load dashboard.</div>;

  return (
    <div className="space-y-8">
      <div className="border-b border-hairline pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate">Store Operations</p>
        <h1 className="text-2xl font-bold tracking-tight mt-1">Overview</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-hairline rounded-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">Gross Revenue</p>
          <p className="font-mono text-2xl font-bold mt-2 tabular-nums text-ink">
            ${Number(data.revenue).toFixed(2)}
          </p>
        </div>
        <div className="p-5 bg-white border border-hairline rounded-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">Active Orders</p>
          <p className="font-mono text-2xl font-bold mt-2 tabular-nums text-ink">
            {data.totalOrders}
          </p>
        </div>
        <div className="p-5 bg-white border border-hairline rounded-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">Active SKUs</p>
          <p className="font-mono text-2xl font-bold mt-2 tabular-nums text-ink">
            {data.activeProducts}
          </p>
        </div>
        <div className="p-5 bg-white border border-hairline rounded-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">Pending Price Reviews</p>
          <p className="font-mono text-2xl font-bold mt-2 tabular-nums text-signal">
            {data.pendingAiReviews}
          </p>
        </div>
      </div>

      {/* Low Stock Watchlist */}
      <div className="bg-white border border-hairline rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-hairline bg-alabaster flex justify-between items-center gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate">
            Low Inventory Watchlist (&le;10 units)
          </span>
          <Link to="/admin/products" className="text-xs font-semibold text-ink hover:text-signal transition-colors whitespace-nowrap">
            Manage Catalog &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-hairline font-mono text-xs uppercase text-slate">
                <th className="py-3 px-5">SKU</th>
                <th className="py-3 px-5">Product</th>
                <th className="py-3 px-5 text-right">Price</th>
                <th className="py-3 px-5 text-right">Remaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-sm">
              {data.lowStockProducts.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-sm text-slate">
                    All active SKUs have healthy stock levels.
                  </td>
                </tr>
              ) : (
                data.lowStockProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3.5 px-5 font-mono text-xs text-slate whitespace-nowrap">{p.sku}</td>
                    <td className="py-3.5 px-5 font-semibold text-ink">{p.name}</td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums whitespace-nowrap">
                      ${Number(p.price).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full font-mono text-xs font-semibold bg-signal/10 text-signal tabular-nums">
                        {p.stock_quantity} left
                      </span>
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
