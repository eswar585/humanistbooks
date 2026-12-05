import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
        404
      </p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-maroon-900">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-charcoal-600">
        The page you requested does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </Link>
    </div>
  );
}
