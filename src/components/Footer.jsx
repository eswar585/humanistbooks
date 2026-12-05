import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import OrgLogo from './OrgLogo';
import VisitStatsBar from './VisitStatsBar';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const { settings } = useStore();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-maroon-900/10 bg-maroon-900 text-ivory-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2 space-y-4">
            <OrgLogo light />
            <p className="max-w-md text-sm leading-relaxed text-ivory-200/90">
              {settings.aboutContent}
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-gold-300">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-ivory-200 transition-colors hover:text-gold-300">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/books" className="text-ivory-200 transition-colors hover:text-gold-300">
                  Browse Books
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-ivory-200 transition-colors hover:text-gold-300">
                  About Organisation
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-ivory-200 transition-colors hover:text-gold-300">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-ivory-200 transition-colors hover:text-gold-300">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-gold-300">
              Contact Information
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory-200/90">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>{settings.contactEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>{settings.contactPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>{settings.contactAddress}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ivory-100/15 pt-6 text-xs text-ivory-200/80 sm:flex-row">
          <p>
            © {year} {settings.organisationName}. All rights reserved.
          </p>
          <VisitStatsBar dark />
          <div className="flex items-center gap-4">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/30 px-3 py-1 text-gold-300 transition-colors hover:bg-maroon-800"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
