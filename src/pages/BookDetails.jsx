import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';
import BookCard from '../components/BookCard';

export default function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { publishedBooks } = useStore();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const book = useMemo(
    () => publishedBooks.find((b) => b.id === id) || null,
    [publishedBooks, id]
  );

  const [quantity, setQuantity] = useState(1);

  const relatedBooks = useMemo(() => {
    if (!book) return [];
    const sameCategory = publishedBooks.filter(
      (b) => b.id !== book.id && b.category === book.category
    );
    const others = publishedBooks.filter(
      (b) => b.id !== book.id && b.category !== book.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [publishedBooks, book]);

  if (!book) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-maroon-900">
          Book Not Found
        </h1>
        <p className="mt-3 text-sm text-charcoal-600">
          The requested book could not be found or is currently unpublished.
        </p>
        <Link
          to="/books"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Books</span>
        </Link>
      </div>
    );
  }

  const isAvailable = book.available && book.stock > 0;
  const maxQty = Math.max(1, book.stock);

  const handleQtyChange = (next) => {
    if (!isAvailable) return;
    const clamped = Math.max(1, Math.min(maxQty, next));
    setQuantity(clamped);
  };

  const handleAddToCart = () => {
    const res = addToCart(book, quantity);
    showToast(res.message, res.ok ? 'success' : 'error');
  };

  const handleOrderNow = () => {
    const res = addToCart(book, quantity);
    if (!res.ok) {
      showToast(res.message, 'error');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/books"
        className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-600 transition-colors hover:text-maroon-800"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Book Catalogue</span>
      </Link>

      <div className="mt-6 grid gap-10 rounded-3xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-10 lg:grid-cols-12">
        {/* Large Cover */}
        <div className="lg:col-span-5">
          <div className="flex aspect-[3/4] items-center justify-center rounded-2xl border border-ivory-200 bg-ivory-100 p-8">
            <img
              src={book.coverImage}
              alt={book.title}
              className="h-full max-h-[440px] w-auto rounded-lg object-contain shadow-lg"
            />
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-gold-300 bg-gold-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-600">
              {book.category}
            </span>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                isAvailable
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {isAvailable
                ? `Available (${book.stock} in stock)`
                : 'Out of Stock'}
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-maroon-900 sm:text-4xl">
            {book.title}
          </h1>

          <p className="mt-2 text-base font-medium text-charcoal-600">
            By <span className="text-charcoal-900">{book.author}</span>
          </p>

          <div className="mt-5 flex items-baseline gap-3 border-y border-ivory-200 py-4">
            <span className="text-3xl font-bold text-maroon-800">
              {formatINR(book.price)}
            </span>
            <span className="text-xs text-charcoal-500">
              Inclusive of publication handling
            </span>
          </div>

          <div className="mt-5 space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-charcoal-700">
              About This Book
            </h2>
            <p className="text-base leading-relaxed text-charcoal-700">
              {book.description}
            </p>
          </div>

          {/* Metadata */}
          <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-ivory-50 p-4 text-sm sm:grid-cols-3">
            <div>
              <span className="block text-xs text-charcoal-500">Language</span>
              <span className="font-semibold text-charcoal-800">
                {book.language || 'English'}
              </span>
            </div>
            <div>
              <span className="block text-xs text-charcoal-500">Pages</span>
              <span className="font-semibold text-charcoal-800">
                {book.pages || '—'}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="block text-xs text-charcoal-500">ISBN</span>
              <span className="font-semibold text-charcoal-800">
                {book.isbn || 'N/A'}
              </span>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-8 space-y-4">
            {isAvailable ? (
              <>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-sm font-semibold text-charcoal-700">
                    Quantity:
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-ivory-300 bg-ivory-50">
                    <button
                      type="button"
                      onClick={() => handleQtyChange(quantity - 1)}
                      disabled={quantity <= 1}
                      className="p-2.5 text-charcoal-700 hover:bg-ivory-200 disabled:opacity-40 rounded-l-xl"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[44px] text-center text-sm font-semibold text-charcoal-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQtyChange(quantity + 1)}
                      disabled={quantity >= maxQty}
                      className="p-2.5 text-charcoal-700 hover:bg-ivory-200 disabled:opacity-40 rounded-r-xl"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-xs text-charcoal-500">
                    Max {book.stock} available
                  </span>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-maroon-800 bg-white px-6 py-3.5 text-sm font-semibold text-maroon-800 transition-colors hover:bg-maroon-50"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOrderNow}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-maroon-800 px-6 py-3.5 text-sm font-semibold text-ivory-50 shadow-soft transition-colors hover:bg-maroon-700"
                  >
                    <Zap className="h-4 w-4" />
                    <span>Order Now</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                This edition is currently out of stock and cannot be ordered right now.
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 text-xs text-charcoal-500">
              <CheckCircle2 className="h-4 w-4 text-maroon-800" />
              <span>
                Orders are verified by our team after UPI payment submission.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Books */}
      {relatedBooks.length > 0 && (
        <section className="mt-16">
          <div className="flex items-center gap-2 border-b border-ivory-300 pb-4">
            <BookOpen className="h-5 w-5 text-maroon-800" />
            <h2 className="font-serif text-2xl font-bold text-maroon-900 sm:text-3xl">
              Related Books
            </h2>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedBooks.map((rel) => (
              <BookCard key={rel.id} book={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
