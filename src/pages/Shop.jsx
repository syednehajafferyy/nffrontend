import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Laptop,
  Headphones,
  Watch,
  Cpu,
  LayoutGrid,
  Sparkles,
  Award,
  Tag,
  ArrowLeft,
  ArrowRight,
  Check,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } from '../data/defaultCatalog';

const CATEGORY_ICONS = {
  laptops: Laptop,
  headphones: Headphones,
  smartwatches: Watch,
  accessories: Cpu,
};

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Rating: Highest' },
  { value: 'newest', label: 'Newest' },
];

const PAGE_SIZE = 9;

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [allCount, setAllCount] = useState(DEFAULT_PRODUCTS.length);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [activeFilter, setActiveFilter] = useState('all'); // all | new | best | discount
  const [page, setPage] = useState(1);
  const [addedId, setAddedId] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  const recScrollRef = useRef(null);

  const activeCategory = searchParams.get('category') || 'all';
  const activeSearch = searchParams.get('search') || '';
  const activeSort = searchParams.get('sort') || 'featured';
  const inStockOnly = searchParams.get('inStock') === 'true';

  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  useEffect(() => {
    apiRequest('/categories')
      .then((cRes) => {
        if (cRes?.categories?.length > 0) {
          setCategories(cRes.categories);
          const total = cRes.categories.reduce((acc, c) => acc + Number(c.product_count || 0), 0);
          if (total > 0) setAllCount(total);
        }
      })
      .catch(() => {
        // Keep fallback categories seamlessly
      });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (activeCategory && activeCategory !== 'all') params.set('category', activeCategory);
    if (activeSearch.trim()) params.set('search', activeSearch.trim());
    if (inStockOnly) params.set('inStock', 'true');
    if (activeSort && activeSort !== 'featured') params.set('sort', activeSort);

    const qs = params.toString();
    apiRequest(`/products${qs ? `?${qs}` : ''}`)
      .then((pRes) => {
        if (pRes?.products) setProducts(pRes.products);
      })
      .catch(() => {
        // Keep fallback catalog if backend is offline
        setProducts(DEFAULT_PRODUCTS);
      });
  }, [activeCategory, activeSearch, inStockOnly, activeSort]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activeCategory && activeCategory !== 'all') {
      list = list.filter((p) => (p.category_slug || '').toLowerCase() === activeCategory.toLowerCase());
    }

    if (activeSearch.trim()) {
      const q = activeSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q) ||
          (p.category_name || '').toLowerCase().includes(q) ||
          (p.short_description || '').toLowerCase().includes(q)
      );
    }

    if (inStockOnly) {
      list = list.filter((p) => Number(p.stock_quantity) > 0);
    }

    if (activeFilter === 'best') {
      list = list.filter((p) => Number(p.rating) >= 4.85);
    } else if (activeFilter === 'discount') {
      list = list.filter(
        (p) =>
          (p.previous_price && Number(p.previous_price) > Number(p.price)) ||
          (p.competitor_price && Number(p.competitor_price) > Number(p.price))
      );
    } else if (activeFilter === 'new') {
      list = list.slice().reverse();
    }

    if (activeSort === 'price_asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (activeSort === 'price_desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (activeSort === 'rating_desc') {
      list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }

    return list;
  }, [products, activeCategory, activeSearch, inStockOnly, activeFilter, activeSort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const recommendations = useMemo(() => {
    return products.slice(0, 6);
  }, [products]);

  const updateQuery = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'featured' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
    setPage(1);
  };

  const setCategory = (slug) => updateQuery('category', slug);

  const handleSearch = (e) => {
    e.preventDefault();
    updateQuery('search', searchInput.trim());
  };

  const handleAddToCart = (product) => {
    addItem(product, null, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  const handleBuyNow = (product) => {
    addItem(product, null, 1);
    navigate('/cart');
  };

  const scrollRecs = (dir) => {
    if (!recScrollRef.current) return;
    recScrollRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSent(true);
    setNewsletterEmail('');
    setTimeout(() => setNewsletterSent(false), 3500);
  };

  const renderProductCard = (p, isCarousel = false) => (
    <div
      key={p.id}
      className={`group flex flex-col h-full ${isCarousel ? 'min-w-[268px] sm:min-w-[288px] snap-start' : ''}`}
    >
      {/* Soft Light-Gray Rounded Studio Tile + Subtle Top-Right Category Badge */}
      <Link
        to={`/product/${p.slug}`}
        className="relative aspect-[4/3] bg-alabaster rounded-2xl overflow-hidden mb-3.5 block"
      >
        <span className="absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-sm text-[11px] font-medium text-ink px-2.5 py-0.5 rounded-full shadow-sm">
          {p.category_name || 'Electronics'}
        </span>
        <img
          src={p.image_url}
          alt={p.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
        />
      </Link>

      {/* Product Title */}
      <Link
        to={`/product/${p.slug}`}
        className="text-sm font-semibold text-ink truncate hover:text-slate transition-colors"
      >
        {p.name}
      </Link>

      {/* Price */}
      <div className="mt-1.5 mb-3.5">
        <span className="font-mono text-[15px] font-bold text-ink tabular-nums">
          ${Number(p.price).toFixed(2)}
        </span>
      </div>

      {/* Dual Pill Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5 mt-auto">
        <button
          type="button"
          disabled={Number(p.stock_quantity) <= 0}
          onClick={() => handleAddToCart(p)}
          className="py-2.5 px-3 rounded-full border border-hairline text-xs font-semibold text-ink hover:border-ink transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {addedId === p.id ? (
            <>
              <Check className="w-3.5 h-3.5 text-moss shrink-0" /> Added
            </>
          ) : Number(p.stock_quantity) <= 0 ? (
            'Out of Stock'
          ) : (
            'Add to Cart'
          )}
        </button>
        <button
          type="button"
          disabled={Number(p.stock_quantity) <= 0}
          onClick={() => handleBuyNow(p)}
          className="py-2.5 px-3 rounded-full bg-ink text-white text-xs font-semibold hover:bg-[#FFE10B] hover:text-[#141414] transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Buy Now
        </button>
      </div>
    </div>
  );

  return (
    <div id="top" className="w-full overflow-x-hidden bg-white">
      {/* HERO BANNER WITH ARCHITECTURAL INTERIOR + CENTERED "Shop" DISPLAY TYPOGRAPHY */}
      <section className="relative h-[260px] sm:h-[320px] md:h-[360px] w-full overflow-hidden bg-neutral-100">
        <img
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=80"
          alt="Nordfeld minimalist architectural interior"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/10 to-black/35" />
        <div className="absolute inset-0 flex items-end justify-center pb-10 sm:pb-12 pointer-events-none select-none">
          <h1 className="text-[96px] sm:text-[150px] md:text-[200px] font-extrabold tracking-tight text-white/95 leading-[0.78]">
            Shop
          </h1>
        </div>
      </section>

      {/* OVERLAPPING ROUNDED WHITE SHOP CONTAINER */}
      <section className="relative z-10 -mt-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-t-[32px] px-6 sm:px-10 pt-10 pb-8">
          {/* Top Bar: "Give All You Need" + Search, In-Stock & Sort Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-hairline">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Give All You Need
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <form
                onSubmit={handleSearch}
                className="flex items-center w-full sm:w-[320px] bg-white border border-hairline rounded-full p-1 pl-4 focus-within:border-ink transition-colors"
              >
                <Search className="w-4 h-4 text-slate shrink-0 mr-2" />
                <input
                  id="shop-search-input"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search products..."
                  className="min-w-0 flex-1 pr-2 bg-transparent text-sm text-ink placeholder:text-slate/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-ink text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-neutral-800 transition-colors shrink-0 whitespace-nowrap"
                >
                  Search
                </button>
              </form>

              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-hairline bg-white text-xs font-semibold text-ink cursor-pointer select-none hover:border-ink transition-colors whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => updateQuery('inStock', e.target.checked ? 'true' : 'false')}
                  className="accent-ink w-3.5 h-3.5 rounded"
                />
                In Stock Only
              </label>

              <select
                aria-label="Sort products"
                value={activeSort}
                onChange={(e) => updateQuery('sort', e.target.value)}
                className="h-10 px-4 rounded-full border border-hairline bg-white text-xs font-semibold text-ink focus:outline-none focus:border-ink transition-colors"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2-Column Body: Minimal Category Sidebar + Airy 3-Column Product Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8">
            {/* LEFT CATEGORY SIDEBAR */}
            <aside className="lg:col-span-3 space-y-7">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 mb-3.5">Category</h3>

                {/* All Product Pill with Red Count Badge */}
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                    activeCategory === 'all'
                      ? 'bg-[#F5F5F7] text-neutral-900 font-semibold'
                      : 'text-neutral-500 hover:bg-[#F5F5F7]/70 hover:text-neutral-900 font-medium'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <LayoutGrid className="w-4 h-4 text-neutral-700" />
                    All Product
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-signal text-white text-[11px] font-bold tabular-nums">
                    {allCount}
                  </span>
                </button>

                {/* Indented Category List */}
                <div className="ml-4 mt-2.5 pl-4 border-l border-neutral-200/80 space-y-1">
                  {categories.map((cat) => {
                    const Icon = CATEGORY_ICONS[cat.slug] || Cpu;
                    const active = activeCategory === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.slug)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
                          active
                            ? 'bg-[#141414] text-white font-semibold'
                            : 'text-neutral-500 hover:text-neutral-900 hover:bg-[#F5F5F7]/80 font-medium'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Icon className="w-3.5 h-3.5 opacity-80" />
                          For {cat.name}
                        </span>
                        <span className="font-mono text-[10px] opacity-65 tabular-nums">
                          {cat.product_count ?? ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filter Toggles */}
              <div className="pt-6 border-t border-neutral-200/70 space-y-1.5">
                {[
                  { key: 'new', label: 'New Arrival', icon: Sparkles },
                  { key: 'best', label: 'Best Seller', icon: Award },
                  { key: 'discount', label: 'On Discount', icon: Tag },
                ].map(({ key, label, icon: Icon }) => {
                  const active = activeFilter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setActiveFilter(active ? 'all' : key);
                        setPage(1);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-colors ${
                        active
                          ? 'bg-[#141414] text-white font-semibold'
                          : 'text-neutral-500 hover:bg-[#F5F5F7] hover:text-neutral-900 font-medium'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon className="w-4 h-4 opacity-80" />
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* RIGHT 3-COLUMN PRODUCT GRID */}
            <div className="lg:col-span-9">
              {paginatedProducts.length === 0 ? (
                <div className="bg-[#F5F5F7] rounded-2xl p-12 text-center">
                  <p className="text-sm text-neutral-500">No electronics match your current search or filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setActiveFilter('all');
                      setSearchParams({});
                    }}
                    className="mt-4 px-5 py-2 rounded-full bg-white border border-neutral-200 text-xs font-semibold text-neutral-900 hover:border-neutral-900 transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-10">
                  {paginatedProducts.map((p) => renderProductCard(p, false))}
                </div>
              )}

              {/* PAGINATION BAR */}
              <div className="mt-12 pt-6 border-t border-neutral-200/70 flex items-center justify-between text-xs font-medium text-neutral-500">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1.5 hover:text-neutral-900 disabled:opacity-35 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Previous
                </button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`w-7 h-7 rounded-full text-xs font-semibold transition-colors ${
                        num === currentPage
                          ? 'bg-[#141414] text-white'
                          : 'text-neutral-500 hover:bg-[#F5F5F7] hover:text-neutral-900'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1.5 hover:text-neutral-900 disabled:opacity-35 transition-colors"
                >
                  Next <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXPLORE OUR RECOMMENDATIONS CAROUSEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="px-2 sm:px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
              Explore our recommendations
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollRecs(-1)}
                aria-label="Scroll left"
                className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-900 hover:border-neutral-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRecs(1)}
                aria-label="Scroll right"
                className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-900 hover:border-neutral-900 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={recScrollRef}
            className="flex gap-7 overflow-x-auto pb-4 snap-x snap-mandatory"
          >
            {recommendations.map((p) => renderProductCard(p, true))}
          </div>
        </div>
      </section>

      {/* DARK CHARCOAL NEWSLETTER CTA CARD */}
      <section id="newsletter" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-ink text-white rounded-[28px] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Ready to Get
              <br />
              Our New Stuff?
            </h2>

            <form
              onSubmit={handleNewsletter}
              className="flex items-center max-w-md bg-white rounded-full p-1 pl-4"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Your Email"
                className="w-full bg-transparent text-sm text-ink placeholder:text-slate focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#FFE10B] text-[#141414] text-xs font-semibold px-6 py-2.5 rounded-full hover:bg-[#F2D400] transition-colors shrink-0 whitespace-nowrap"
              >
                {newsletterSent ? 'Sent!' : 'Send'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 lg:text-right space-y-2">
            <p className="text-sm font-semibold text-white">Nordfeld for Work and Studio</p>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm lg:ml-auto">
              Precision laptops, reference ANC headphones, and titanium wearables engineered for lasting performance.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
