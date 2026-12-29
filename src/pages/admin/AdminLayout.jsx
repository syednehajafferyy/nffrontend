import React from 'react';
import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Box, ShoppingCart, Upload, Cpu, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/admin/products', label: 'Catalog & Stock', icon: Box },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/bulk-upload', label: 'Bulk Upload', icon: Upload },
  { to: '/admin/ai-pricing', label: 'AI Pricing', icon: Cpu },
  { to: '/admin/notifications', label: 'Email Logs', icon: Mail },
];

export default function AdminLayout() {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-sm text-slate">
        Verifying administrator access...
      </div>
    );
  }
  if (!user || !isAdmin) {
    return <Navigate to="/auth?redirect=/admin" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <div className="bg-white border border-hairline rounded-2xl p-4 lg:sticky lg:top-24">
            <div className="border-b border-hairline pb-3.5 mb-3 px-2">
              <p className="text-xs font-semibold text-signal uppercase tracking-wider">Admin</p>
              <p className="text-sm font-bold text-ink truncate mt-0.5">{user.full_name}</p>
            </div>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => {
                const active = exact ? location.pathname === to : location.pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                      active ? 'bg-ink text-white' : 'text-slate hover:bg-alabaster hover:text-ink'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="lg:col-span-9 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
