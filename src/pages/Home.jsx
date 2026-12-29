import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';
import { DEFAULT_PRODUCTS } from '../data/defaultCatalog';

const HERO_SLIDES = [
  {
    id: 'book-14-pro',
    title: 'Nordfeld Book 14 Pro',
    subtitle: 'Precision-milled performance. Built to last.',
    link: '/product/nordfeld-book-14-pro',
    image: 'https://images.unsplash.com/photo-1653820278078-b48ce5bdc28f?auto=format&fit=crop&w=1800&q=85',
  },
  {
    id: 'monitor-h1-anc',
    title: 'Nordfeld Monitor H1 ANC',
    subtitle: 'Reference studio acoustics. Zero distractions.',
    link: '/product/nordfeld-monitor-h1-anc',
    image: '/images/products/monitor-h1-anc.jpg',
  },
  {
    id: 'chrono-t1-titanium',
    title: 'Nordfeld Chrono T1 Titanium',
    subtitle: 'Grade-5 titanium telemetry for every mile.',
    link: '/product/nordfeld-chrono-t1-titanium',
    image: '/images/products/chrono-t1-titanium.jpg',
  },
];

const CATEGORY_TILES = [
  {
    name: 'Laptops',
    slug: 'laptops',
    image: '/images/products/studio-16-workstation.jpg',
  },
  {
    name: 'Headphones',
    slug: 'headphones',
    image: '/images/products/monitor-h1-anc.jpg',
  },
  {
    name: 'Smartwatches',
    slug: 'smartwatches',
    image: '/images/products/chrono-t1-titanium.jpg',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    image: '/images/products/tactile-k65-mechanical.jpg',
  },
];

const FADE_UP = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.5, ease: 'easeOut' },
};

export default function Home() {
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [addedId, setAddedId] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    apiRequest('/products')
      .then((res) => {
        if (res?.products?.length > 0) setProducts(res.products);
      })
      .catch(() => {
        // Retain fallback catalog silently if backend is unreachable
      });
  }, []);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeSlide = HERO_SLIDES[slideIdx];
  const prevSlide = () => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  const featuredProducts = useMemo(() => {
    return products.slice(0, 6);
  }, [products]);

  const handleAddToCart = (product) => {
    addItem(product, null, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1300);
  };

  const handleBuyNow = (product) => {
    addItem(product, null, 1);
    navigate('/cart');
  };

  return (
    <div id="top" className="w-full overflow-x-hidden bg-white text-ink">
      {/* 1. FULL-BLEED EDGE-TO-EDGE FLAGSHIP SLIDESHOW HERO */}
      <section
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative h-[85vh] min-h-[600px] w-full overflow-hidden bg-[#111111]"
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={activeSlide.id}
            src={activeSlide.image}
            alt={activeSlide.title}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.8, ease: 'easeInOut' },
              scale: { duration: 5.5, ease: 'easeOut' },
            }}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 pointer-events-none" />

        {/* Subtle Desktop Left/Right Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous flagship slide"
          className="hidden sm:flex items-center justify-center absolute left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm border border-white/25 text-white hover:bg-white hover:text-[#111111] transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next flagship slide"
          className="hidden sm:flex items-center justify-center absolute right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm border border-white/25 text-white hover:bg-white hover:text-[#111111] transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Overlay: Slide Headline, Subtitle, CTAs & Progress Indicators */}
        <div className="relative z-10 h-full max-w-7xl mx-auto px-6 flex flex-col justify-end pb-14 sm:pb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 w-full">
            <div className="max-w-3xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                >
                  <h1 className="text-5xl sm:text-7xl font-bold text-white tracking-tight">
                    {activeSlide.title}
                  </h1>
                  <p className="text-lg sm:text-xl text-white/85 mt-4">
                    {activeSlide.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap items-center gap-4 mt-8">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center bg-white text-[#111111] hover:bg-[#FFE10B] transition-colors rounded-full text-base font-semibold px-8 py-4 whitespace-nowrap"
                >
                  Shop Now
                </Link>
                <Link
                  to={activeSlide.link}
                  className="inline-flex items-center justify-center border border-white/80 text-white hover:bg-white/15 transition-colors rounded-full text-base font-semibold px-8 py-4 whitespace-nowrap"
                >
                  Explore Flagship
                </Link>
              </div>
            </div>

            {/* Minimal Progress Indicator Bars */}
            <div className="flex items-center gap-2.5 pb-1 shrink-0" role="tablist" aria-label="Hero slides">
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show ${slide.title}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      active ? 'w-10 bg-white' : 'w-5 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. FULL-WIDTH CATEGORY SHOWCASE (2x2 LARGE VISUAL GRID) */}
      <section className="w-full">
        <div className="max-w-7xl mx-auto px-6 py-20 w-full">
          <motion.h2 {...FADE_UP} className="text-3xl sm:text-4xl font-bold text-ink mb-10">
            Shop by Category
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            {CATEGORY_TILES.map((cat) => (
              <motion.div key={cat.slug} {...FADE_UP} className="w-full">
                <Link
                  to={`/shop?category=${cat.slug}`}
                  className="h-[380px] w-full rounded-2xl overflow-hidden relative group block bg-[#F5F5F7]"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <h3 className="text-3xl font-bold text-white">{cat.name}</h3>
                    <span className="text-base font-medium text-white/90 mt-2 inline-block">
                      Explore &rarr;
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS (CLEAN 3-COLUMN STOREFRONT GRID) */}
      <section className="w-full">
        <div className="max-w-7xl mx-auto px-6 py-16 w-full">
          <motion.div
            {...FADE_UP}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 w-full"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-ink">Featured Hardware</h2>
            <Link
              to="/shop"
              className="text-base font-semibold text-ink hover:text-neutral-600 transition-colors whitespace-nowrap"
            >
              View All Products &rarr;
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
            {featuredProducts.map((p) => (
              <motion.div key={p.id} {...FADE_UP} className="flex flex-col h-full w-full group">
                <Link
                  to={`/product/${p.slug}`}
                  className="aspect-[4/3] w-full bg-[#F5F5F7] rounded-2xl overflow-hidden block"
                >
                  <img
                    src={p.image_url}
                    alt={p.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </Link>

                <Link
                  to={`/product/${p.slug}`}
                  className="text-lg font-bold text-ink mt-4 truncate hover:text-neutral-600 transition-colors"
                >
                  {p.name}
                </Link>

                <p className="font-mono text-lg font-semibold text-neutral-700 mt-1 tabular-nums">
                  ${Number(p.price).toFixed(2)}
                </p>

                <div className="grid grid-cols-2 gap-3 mt-auto pt-4 w-full">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(p)}
                    className="text-base font-semibold py-3 px-4 rounded-full border border-hairline text-ink hover:border-ink transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    {addedId === p.id ? (
                      <>
                        <Check className="w-4 h-4 text-moss shrink-0" /> Added
                      </>
                    ) : (
                      'Add to Cart'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBuyNow(p)}
                    className="text-base font-semibold py-3 px-4 rounded-full bg-ink text-white hover:bg-[#FFE10B] hover:text-[#141414] transition-colors whitespace-nowrap"
                  >
                    Buy Now
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FULL-WIDTH EDITORIAL BANNER (BOTTOM CTA) */}
      <section className="relative overflow-hidden w-full bg-[#0B0B0D] py-28 px-6 text-center mt-8">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 420"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover overflow-hidden opacity-35 sm:opacity-90"
        >
          <path
            d="M -60 330 C 70 330, 150 240, 130 175 C 110 110, 25 140, 55 215 C 85 290, 210 265, 310 155 C 430 25, 650 35, 785 110 C 940 195, 1020 355, 1190 315 C 1310 285, 1390 175, 1500 85"
            stroke="#FACC15"
            strokeWidth="12"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            fill="none"
            className="drop-shadow-[0_0_12px_rgba(250,204,21,0.25)]"
          />
        </svg>

        <motion.div {...FADE_UP} className="relative z-10 max-w-4xl mx-auto w-full">
          <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Engineered for everyday precision.
          </h2>
          <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto mt-4">
            Precision workstations, reference studio headphones, and titanium wearables built to perform for years.
          </p>
          <Link
            to="/shop"
            className="bg-white text-neutral-900 font-semibold px-8 py-3.5 rounded-full mt-8 inline-block hover:bg-[#FFE10B] transition-all whitespace-nowrap"
          >
            Browse Full Catalog
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
