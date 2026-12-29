import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Star, TrendingDown, TrendingUp } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category') || 'all';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'featured';
  const inStock = searchParams.get('inStock') === 'true';

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    apiRequest('/categories').then((r) => setCategories(r.categories || [])).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (search) params.set('search', search);
    if (sort) params.set('sort', sort);
    if (inStock) params.set('inStock', 'true');

    apiRequest(`/products?${params.toString()}`)
      .then((res) => setProducts(res.products || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category, search, sort, inStock]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'all' || val === 'false') next.delete(key);
    else next.set(key, val);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-hairline pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-slate">NORDFELD CATALOG</p>
          <h1 className="text-3xl font-semibold tracking-tight mt-1">
            {category === 'all' ? 'All Instruments' : categories.find((c) => c.slug === category)?.name || category}
          </h1>
        </div>
        <p className="font-mono text-xs text-slate tabular-nums">
          SHOWING {products.length} {products.length === 1 ? 'UNIT' : 'UNITS'}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-hairline p-4 mb-8 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => updateParam('category', 'all')}
            className={`px-3 py-1.5 text-xs font-mono uppercase border transition-colors ${
              category === 'all' ? 'bg-ink text-white border-ink' : 'bg-white text-slate border-hairline hover:border-ink'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => updateParam('category', c.slug)}
              className={`px-3 py-1.5 text-xs font-mono uppercase border transition-colors ${
                category === c.slug ? 'bg-ink text-white border-ink' : 'bg-white text-slate border-hairline hover:border-ink'
              }`}
            >
              {c.name} ({c.product_count})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-slate absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search SKU or model..."
              className="input-field pl-9 py-1.5 text-xs"
            />
          </form>

          <label className="inline-flex items-center gap-2 text-xs font-mono text-slate cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
              className="accent-ink"
            />
            IN STOCK ONLY
          </label>

          <div className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate" />
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-white border border-hairline px-2.5 py-1.5 text-xs font-mono focus:outline-none focus:border-ink"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Rating: Highest</option>
              <option value="newest">Newest Releases</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white border border-hairline h-96 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-hairline p-16 text-center">
          <p className="font-mono text-sm text-slate">No instruments match your active filter criteria.</p>
          <button
            onClick={() => {
              setSearchInput('');
              setSearchParams({});
            }}
            className="btn-secondary mt-4"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-hairline bg-white">
          {products.map((p) => {
            const prev = p.previous_price ? Number(p.previous_price) : null;
            const curr = Number(p.price);
            const delta = prev && Math.abs(curr - prev) > 0.01 ? curr - prev : 0;

            return (
              <Link
                key={p.id}
                to={`/product/${p.slug}`}
                className="group border-r border-b border-hairline p-6 flex flex-col justify-between hover:bg-alabaster/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-slate mb-3">
                    <span>{p.sku}</span>
                    <span className="inline-flex items-center gap-1 text-ink">
                      <Star className="w-3 h-3 fill-ink" /> {Number(p.rating).toFixed(1)} ({p.review_count})
                    </span>
                  </div>

                  <div className="aspect-[16/11] bg-alabaster border border-hairline overflow-hidden mb-4">
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>

                  <p className="font-mono text-[11px] uppercase text-slate">{p.category_name}</p>
                  <h2 className="text-lg font-semibold text-ink mt-0.5 group-hover:text-signal transition-colors">
                    {p.name}
                  </h2>
                  <p className="text-sm text-slate mt-1.5 line-clamp-2">{p.short_description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-hairline flex items-end justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-lg font-semibold tabular-nums">
                        ${curr.toFixed(2)}
                      </span>
                      {delta !== 0 && (
                        <span
                          className={`inline-flex items-center gap-0.5 font-mono text-[11px] ${
                            delta < 0 ? 'text-moss' : 'text-signal'
                          }`}
                        >
                          {delta < 0 ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                          {delta > 0 ? '+' : ''}
                          {delta.toFixed(0)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[11px] uppercase px-2 py-0.5 border ${
                      p.stock_quantity > 10
                        ? 'border-moss/30 text-moss bg-moss/5'
                        : p.stock_quantity > 0
                        ? 'border-amber/30 text-amber bg-amber/5'
                        : 'border-signal/30 text-signal bg-signal/5'
                    }`}
                  >
                    {p.stock_quantity > 10 ? 'IN STOCK' : p.stock_quantity > 0 ? `ONLY ${p.stock_quantity} LEFT` : 'OUT OF STOCK'}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
