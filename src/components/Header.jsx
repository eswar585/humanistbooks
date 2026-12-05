import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import OrgLogo from './OrgLogo';
import { useCart } from '../context/CartContext';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/books', label: 'Books' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-300/80 bg-ivory-50/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700 rounded-lg"
          onClick={() => setMobileOpen(false)}
        >
          <OrgLogo />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-maroon-800 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-gold-500'
                    : 'text-charcoal-600 hover:text-maroon-800'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}

          <Link
            to="/cart"
            className="inline-flex items-center gap-2 rounded-full border border-maroon-800/15 bg-white px-4 py-2 text-sm font-medium text-maroon-800 shadow-sm transition-all hover:border-maroon-800/35 hover:bg-maroon-50"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-maroon-800 px-1.5 text-xs font-semibold text-ivory-50">
              {cartCount}
            </span>
          </Link>
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/cart"
            className="relative inline-flex items-center justify-center rounded-lg border border-ivory-300 bg-white p-2 text-maroon-800"
            aria-label={`Shopping cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-maroon-800 px-1 text-[11px] font-semibold text-ivory-50">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-ivory-300 bg-white p-2 text-charcoal-700 hover:bg-ivory-100"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-ivory-300 bg-ivory-50 px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-1.5" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-maroon-800 text-ivory-50'
                      : 'text-charcoal-700 hover:bg-ivory-200/70'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-lg border border-ivory-300 bg-white px-3.5 py-2.5 text-sm font-medium text-maroon-800"
            >
              <span>Shopping Cart</span>
              <span className="rounded-full bg-maroon-800 px-2 py-0.5 text-xs text-ivory-50">
                {cartCount}
              </span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
