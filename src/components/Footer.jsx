import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-hairline mt-16">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row justify-between gap-10">
        <div className="flex flex-wrap gap-14 sm:gap-20">
          <div>
            <h4 className="text-sm font-semibold text-ink mb-3.5">About</h4>
            <ul className="space-y-2.5 text-sm text-slate">
              <li>
                <Link to="/shop" className="hover:text-ink transition-colors">
                  Shop
                </Link>
              </li>
              <li>
                <Link to="/shop?category=laptops" className="hover:text-ink transition-colors">
                  Workstations
                </Link>
              </li>
              <li>
                <Link to="/shop?category=headphones" className="hover:text-ink transition-colors">
                  Studio Audio
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-ink transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-ink mb-3.5">Support</h4>
            <ul className="space-y-2.5 text-sm text-slate">
              <li>
                <Link to="/orders" className="hover:text-ink transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-ink transition-colors">
                  Shipping & Bag
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-ink transition-colors">
                  Account
                </Link>
              </li>
              <li>
                <Link to="/shop#newsletter" className="hover:text-ink transition-colors">
                  Newsletter
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:items-end justify-end">
          <p className="text-sm font-medium text-slate mb-3">Social Media</p>
          <div className="flex items-center gap-2.5">
            {[
              { label: 'X', href: 'https://x.com' },
              { label: 'f', href: 'https://facebook.com' },
              { label: 'in', href: 'https://linkedin.com' },
              { label: 'IG', href: 'https://instagram.com' },
            ].map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-8 h-8 rounded-full bg-ink text-white text-xs font-semibold flex items-center justify-center hover:bg-neutral-700 transition-colors"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-hairline">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-center text-xs text-slate gap-2">
          <span>Copyright &copy; {new Date().getFullYear()} Nordfeld Electronics. All Rights Reserved.</span>
          <div className="flex items-center gap-5">
            <a href="#top" className="hover:text-ink transition-colors">
              Terms of Service
            </a>
            <a href="#top" className="hover:text-ink transition-colors">
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
