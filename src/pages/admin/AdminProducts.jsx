import React, { useEffect, useState } from 'react';
import { Plus, Archive, RefreshCw } from 'lucide-react';
import { apiRequest } from '../../api/client';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    sku: '',
    name: '',
    category_id: '',
    price: '',
    cost_price: '',
    min_margin: '25',
    max_cap: '',
    competitor_price: '',
    stock_quantity: '20',
    short_description: '',
    image_url: '',
  });

  const load = () => {
    Promise.all([apiRequest('/admin/products'), apiRequest('/admin/categories')])
      .then(([pRes, cRes]) => {
        setProducts(pRes.products || []);
        setCategories(cRes.categories || []);
        if (!form.category_id && cRes.categories?.[0]) {
          setForm((f) => ({ ...f, category_id: cRes.categories[0].id }));
        }
      })
      .catch(console.error);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/admin/products', { method: 'POST', body: form });
      setShowCreate(false);
      setForm({
        ...form,
        sku: '',
        name: '',
        price: '',
        cost_price: '',
        max_cap: '',
        competitor_price: '',
        short_description: '',
        image_url: '',
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleArchive = async (p) => {
    if (!p.is_archived) {
      await apiRequest(`/admin/products/${p.id}`, { method: 'DELETE' });
    } else {
      await apiRequest(`/admin/products/${p.id}`, { method: 'PUT', body: { is_archived: false } });
    }
    load();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">Catalog Administration</p>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Products & Guardrails</h1>
        </div>
        <button type="button" onClick={() => setShowCreate((v) => !v)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Product
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white border border-hairline rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-bold text-ink">Create Catalog Unit</h2>
          {error && (
            <div className="p-3.5 rounded-xl border border-signal text-signal text-xs font-mono bg-signal/5">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              required
              placeholder="SKU (e.g. NF-LP-1900)"
              className="input-field font-mono"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
            <input
              required
              placeholder="Product Name"
              className="input-field sm:col-span-2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <select
              required
              className="input-field"
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              required
              type="number"
              step="0.01"
              placeholder="Price ($)"
              className="input-field font-mono tabular-nums"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <input
              required
              type="number"
              step="0.01"
              placeholder="Cost Price ($)"
              className="input-field font-mono tabular-nums"
              value={form.cost_price}
              onChange={(e) => setForm({ ...form, cost_price: e.target.value })}
            />
            <input
              required
              type="number"
              step="0.01"
              placeholder="Min Margin ($)"
              className="input-field font-mono tabular-nums"
              value={form.min_margin}
              onChange={(e) => setForm({ ...form, min_margin: e.target.value })}
            />
            <input
              required
              type="number"
              step="0.01"
              placeholder="Max Cap ($)"
              className="input-field font-mono tabular-nums"
              value={form.max_cap}
              onChange={(e) => setForm({ ...form, max_cap: e.target.value })}
            />
            <input
              required
              type="number"
              placeholder="Stock Quantity"
              className="input-field font-mono tabular-nums"
              value={form.stock_quantity}
              onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
            />
            <input
              placeholder="Image URL (optional)"
              className="input-field sm:col-span-3"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            />
            <input
              placeholder="Short description"
              className="input-field sm:col-span-3"
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-primary">
              Save Product
            </button>
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-hairline rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-alabaster border-b border-hairline font-mono text-xs uppercase text-slate">
                <th className="py-3.5 px-4">SKU / Name</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4 text-right">Price</th>
                <th className="py-3.5 px-4 text-right">Floor / Cap</th>
                <th className="py-3.5 px-4 text-right">Stock</th>
                <th className="py-3.5 px-4 text-right">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-sm">
              {products.map((p) => (
                <tr key={p.id} className={p.is_archived ? 'opacity-55 bg-alabaster/40' : ''}>
                  <td className="py-3.5 px-4">
                    <div className="font-mono text-xs text-slate">{p.sku}</div>
                    <div className="font-semibold text-ink">{p.name}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-slate whitespace-nowrap">
                    {p.category_name}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                    ${Number(p.price).toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs text-slate tabular-nums whitespace-nowrap">
                    ${(Number(p.cost_price) + Number(p.min_margin)).toFixed(0)} &ndash; $
                    {Number(p.max_cap).toFixed(0)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {p.stock_quantity}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        p.is_archived
                          ? 'bg-alabaster text-slate'
                          : 'bg-moss/10 text-moss'
                      }`}
                    >
                      {p.is_archived ? 'Archived' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleArchive(p)}
                      className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold px-3 py-1.5 border border-hairline hover:border-ink transition-colors"
                    >
                      {p.is_archived ? (
                        <>
                          <RefreshCw className="w-3 h-3" /> Restore
                        </>
                      ) : (
                        <>
                          <Archive className="w-3 h-3" /> Archive
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
