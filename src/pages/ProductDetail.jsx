import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingBag, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';
import PriceSparkline from '../components/PriceSparkline';
import { DEFAULT_PRODUCTS } from '../data/defaultCatalog';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [data, setData] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/products/${slug}`)
      .then((res) => {
        setData(res);
        setSelectedVariant(res.variants?.[0] || null);
      })
      .catch(() => {
        const fallback = DEFAULT_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
        if (fallback) {
          setData({
            product: fallback,
            variants: [],
            priceHistory: [
              { old_price: fallback.previous_price || fallback.price + 20, new_price: fallback.previous_price || fallback.price + 20 },
              { old_price: fallback.previous_price || fallback.price + 20, new_price: fallback.price },
            ],
          });
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-slate">Loading product details...</div>;
  }
  if (!data?.product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <p className="text-sm text-signal font-semibold">Product not found.</p>
        <Link to="/shop" className="btn-secondary mt-4">Return to Shop</Link>
      </div>
    );
  }

  const { product, variants, priceHistory } = data;
  const activePrice = Number(product.price) + Number(selectedVariant?.price_delta || 0);
  const availableStock = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity;

  const stockBadge =
    availableStock <= 0
      ? { label: 'Out of Stock', cls: 'bg-signal/10 text-signal' }
      : availableStock <= 10
        ? { label: `Low Stock (${availableStock} left)`, cls: 'bg-amber/10 text-amber' }
        : { label: 'In Stock', cls: 'bg-moss/10 text-moss' };

  const handleSelectVariant = (v) => {
    setSelectedVariant(v);
    setQty((prev) => Math.max(1, Math.min(prev, Math.max(1, v.stock_quantity))));
  };

  const handleAddToCart = () => {
    addItem(product, selectedVariant, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate hover:text-ink mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white border border-hairline rounded-2xl p-6 lg:p-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-[4/3] bg-alabaster rounded-2xl overflow-hidden">
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover object-center" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">
              Technical Specifications
            </h3>
            <div className="border-t border-hairline">
              {Object.entries(product.specs || {}).map(([key, val]) => (
                <div key={key} className="grid grid-cols-3 gap-4 py-3 border-b border-hairline text-sm">
                  <span className="font-mono text-xs text-slate uppercase">{key}</span>
                  <span className="col-span-2 font-medium text-ink">{String(val)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate">
              <span className="px-3 py-1 rounded-full bg-alabaster font-semibold text-ink">
                {product.category_name || 'Electronics'}
              </span>
              <span className="inline-flex items-center gap-1 text-ink font-semibold tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {Number(product.rating || 4.8).toFixed(1)}
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-ink">{product.name}</h1>
            <p className="text-sm text-slate leading-relaxed">{product.description || product.short_description}</p>

            <div className="flex items-baseline justify-between gap-4 border-y border-hairline py-4">
              <div>
                <span className="font-mono text-3xl font-bold tabular-nums">${activePrice.toFixed(2)}</span>
                {product.competitor_price && (
                  <p className="font-mono text-xs text-slate mt-1 tabular-nums">
                    Market benchmark: ${Number(product.competitor_price).toFixed(2)}
                  </p>
                )}
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${stockBadge.cls}`}>
                {stockBadge.label}
              </span>
            </div>

            {variants && variants.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate mb-2">
                  Configuration
                </label>
                <div className="space-y-2">
                  {variants.map((v) => {
                    const active = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleSelectVariant(v)}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm flex items-center justify-between transition-colors ${
                          active ? 'border-ink bg-alabaster font-semibold' : 'border-hairline hover:border-slate'
                        }`}
                      >
                        <span>{v.variant_name}</span>
                        <span className="font-mono text-xs text-slate tabular-nums">
                          {Number(v.price_delta) > 0 ? `+$${Number(v.price_delta).toFixed(0)}` : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
              <div className="flex items-center justify-between sm:justify-start border border-hairline rounded-full bg-white px-2 h-11 shrink-0">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-sm font-semibold"
                >
                  -
                </button>
                <span className="px-3 py-2 font-mono text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(availableStock || 1, q + 1))}
                  className="px-3 py-2 text-sm font-semibold"
                >
                  +
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 flex-1">
                <button
                  type="button"
                  disabled={availableStock <= 0}
                  onClick={handleAddToCart}
                  className="btn-secondary w-full"
                >
                  {added ? <><Check className="w-4 h-4 text-moss" /> Added</> : <><ShoppingBag className="w-4 h-4" /> Add to Cart</>}
                </button>

                <button
                  type="button"
                  disabled={availableStock <= 0}
                  onClick={() => {
                    addItem(product, selectedVariant, qty);
                    navigate('/cart');
                  }}
                  className="btn-primary w-full"
                >
                  Buy Now
                </button>
              </div>
            </div>

            <PriceSparkline history={priceHistory} currentPrice={product.price} />
          </div>
        </div>
      </div>
    </div>
  );
}
