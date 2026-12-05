import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search books by title or author...',
  className = '',
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-10 text-sm text-charcoal-800 placeholder:text-charcoal-500/70 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-charcoal-500 hover:bg-ivory-200 hover:text-charcoal-800"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
