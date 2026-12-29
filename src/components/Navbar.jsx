import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingCart, User, Shield, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomeActive = location.pathname === '/';
  const isShopActive = location.pathname === '/shop' || location.pathname === '/catalog';
  const isOrdersActive = location.pathname === '/orders';

  const navItems = [
    { label: 'Home', to: '/', active: isHomeActive },
    { label: 'Shop', to: '/shop', active: isShopActive },
    { label: 'My Orders', to: '/orders', active: isOrdersActive },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-hairline">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left Brand Mark */}
        <Link
          to="/"
          aria-label="Home"
          onClick={() => setMobileOpen(false)}
          className="flex items-center group shrink-0 focus:outline-none"
        >
          <img
            src="/images/logo.png"
            alt="Nordfeld logo"
            className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-8 h-full">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`relative h-full inline-flex items-center text-sm whitespace-nowrap transition-colors focus:outline-none focus-visible:text-ink ${
                item.active ? 'text-ink font-semibold' : 'text-slate hover:text-ink font-medium'
              }`}
            >
              {item.label}
              {item.active && (
                <motion.span
                  layoutId="navbar-active-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-ink rounded-full pointer-events-none"
                />
              )}
            </Link>
          ))}

          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-ink text-white hover:bg-neutral-800 transition-colors whitespace-nowrap"
            >
              <Shield className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('shop-search-input');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el.focus();
              } else {
                navigate('/shop');
              }
            }}
            aria-label="Search products"
            className="p-2 rounded-full text-ink hover:bg-alabaster transition-colors focus:outline-none"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative p-2 rounded-full text-ink hover:bg-alabaster transition-colors focus:outline-none"
          >
            <ShoppingCart className="w-[18px] h-[18px]" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFE10B] text-[#141414] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-1.5 pl-1">
              <Link
                to={isAdmin ? '/admin' : '/orders'}
                title={user.full_name}
                className="w-8 h-8 rounded-full bg-ink text-white text-xs font-semibold flex items-center justify-center hover:bg-neutral-800 transition-colors"
              >
                {(user.full_name || 'U').charAt(0).toUpperCase()}
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
                aria-label="Sign out"
                className="p-1.5 rounded-full text-slate hover:text-ink hover:bg-alabaster transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-hairline bg-white text-ink hover:border-ink transition-colors whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5" />
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-full text-ink hover:bg-alabaster transition-colors focus:outline-none"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="md:hidden border-t border-hairline bg-white overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm transition-colors ${
                    item.active ? 'bg-alabaster text-ink font-semibold' : 'text-slate hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-ink bg-alabaster flex items-center gap-2"
                >
                  <Shield className="w-4 h-4" /> Admin Portal
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
