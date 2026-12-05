import React from 'react';
import { BookOpen } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * Simple text-based organisation logo initially; automatically swaps to
 * a custom image if logoUrl is configured in Website Settings.
 */
export default function OrgLogo({ light = false, compact = false }) {
  const { settings } = useStore();
  const orgName = settings?.organisationName || 'MANAVA VIKASA VEDIKA';
  const subtitle = settings?.organisationSubtitle || 'Bookstore & Publications';

  return (
    <div className="flex items-center gap-3">
      {settings?.logoUrl ? (
        <img
          src={settings.logoUrl}
          alt={orgName}
          className="h-10 w-10 rounded-lg border border-gold-300/60 bg-white object-contain p-0.5"
        />
      ) : (
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            light
              ? 'border-gold-300/60 bg-maroon-900 text-gold-300'
              : 'border-gold-400/50 bg-maroon-800 text-gold-100'
          }`}
          aria-hidden="true"
        >
          <BookOpen className="h-5 w-5" />
        </div>
      )}
      <div className="min-w-0">
        <span
          className={`block font-serif text-base font-bold tracking-wide sm:text-lg ${
            light ? 'text-ivory-50' : 'text-maroon-900'
          }`}
        >
          {orgName}
        </span>
        {!compact && (
          <span
            className={`hidden text-[11px] font-medium uppercase tracking-widest sm:block ${
              light ? 'text-gold-300' : 'text-gold-600'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
