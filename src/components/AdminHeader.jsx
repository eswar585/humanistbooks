import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Menu } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import VisitStatsBar from './VisitStatsBar';

export default function AdminHeader({ onOpenSidebar, title }) {
  const { adminProfile } = useStore();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ivory-300 bg-white px-4 py-3.5 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-ivory-300 bg-ivory-50 p-2 text-charcoal-700 hover:bg-ivory-200 lg:hidden"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-serif text-xl font-bold text-maroon-900 sm:text-2xl">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden xl:block">
          <VisitStatsBar />
        </div>
        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold text-charcoal-700 hover:border-maroon-700 hover:text-maroon-800"
        >
          <span>View Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <Link
          to="/admin/profile"
          className="hidden items-center gap-2 rounded-lg border border-ivory-200 bg-ivory-50 px-3 py-1.5 sm:flex hover:bg-ivory-100"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-maroon-800 text-xs font-bold text-ivory-50">
            {adminProfile.name?.charAt(0) || 'A'}
          </div>
          <div className="text-left">
            <p className="text-xs font-semibold text-charcoal-900 leading-none">
              {adminProfile.name}
            </p>
            <p className="mt-0.5 text-[10px] text-charcoal-500 leading-none">
              {adminProfile.email}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
