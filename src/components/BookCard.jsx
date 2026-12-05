import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';

export default function BookCard({ book }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const isAvailable = book.available && book.stock > 0;

  const handleAddToCart = () => {
    const res = addToCart(book, 1);
    showToast(res.message, res.ok ? 'success' : 'error');
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card">
      <Link
        to={`/books/${book.id}`}
        className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-ivory-100 p-5"
      >
        <img
          src={book.coverImage}
          alt={book.title}
          className="h-full w-auto max-w-full rounded-md object-contain shadow-md transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${
            isAvailable
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {isAvailable ? 'Available' : 'Out of Stock'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-600">
          {book.category}
        </p>

        <Link to={`/books/${book.id}`} className="mt-1.5 block">
          <h3 className="font-serif text-xl font-bold leading-snug text-charcoal-900 transition-colors group-hover:text-maroon-800 line-clamp-2">
            {book.title}
          </h3>
        </Link>

        <p className="mt-1 text-sm font-medium text-charcoal-500">
          by {book.author}
        </p>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-charcoal-600 line-clamp-2">
          {book.shortDescription}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-ivory-200 pt-4">
          <div>
            <span className="text-lg font-bold text-maroon-800">
              {formatINR(book.price)}
            </span>
            {isAvailable && (
              <p className="text-[11px] text-charcoal-500">{book.stock} in stock</p>
            )}
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <Link
            to={`/books/${book.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs font-semibold text-charcoal-800 transition-colors hover:border-maroon-800/30 hover:bg-ivory-200"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>View Details</span>
          </Link>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleAddToCart}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              isAvailable
                ? 'bg-maroon-800 text-ivory-50 hover:bg-maroon-700'
                : 'cursor-not-allowed bg-ivory-200 text-charcoal-500'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{isAvailable ? 'Add to Cart' : 'Unavailable'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
