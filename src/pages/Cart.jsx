import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';

export default function Cart() {
  const {
    items,
    subtotal,
    deliveryCharge,
    totalAmount,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const { showToast } = useToast();

  const handleUpdateQty = (bookId, nextQty) => {
    const res = updateQuantity(bookId, nextQty);
    if (res && !res.ok && res.message) {
      showToast(res.message, 'error');
    }
  };

  const handleRemove = (book) => {
    removeFromCart(book.id);
    showToast(`Removed "${book.title}" from cart.`, 'info');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-ivory-300 pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Your Selection
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
          Shopping Cart
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-ivory-300 bg-white px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory-100 text-maroon-800">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-bold text-charcoal-900">
            Your cart is currently empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-charcoal-600">
            Explore our collection of books and add titles you would like to order from MANAVA VIKASA VEDIKA.
          </p>
          <Link
            to="/books"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-6 py-3 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
          >
            <span>Browse Books</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  to={`/books/${item.id}`}
                  className="flex h-28 w-20 shrink-0 items-center justify-center rounded-lg bg-ivory-100 p-2"
                >
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="h-full w-auto object-contain"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/books/${item.id}`}
                    className="font-serif text-xl font-bold text-charcoal-900 hover:text-maroon-800"
                  >
                    {item.title}
                  </Link>
                  <p className="text-sm text-charcoal-500">by {item.author}</p>
                  <p className="mt-1 text-sm font-semibold text-maroon-800">
                    {formatINR(item.price)} <span className="font-normal text-charcoal-500">per copy</span>
                  </p>
                  <p className="mt-0.5 text-xs text-charcoal-500">
                    Available stock: {item.stock}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center rounded-xl border border-ivory-300 bg-ivory-50">
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                      className="p-2 text-charcoal-700 hover:bg-ivory-200 rounded-l-xl"
                      aria-label={`Decrease quantity for ${item.title}`}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[36px] text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="p-2 text-charcoal-700 hover:bg-ivory-200 disabled:opacity-40 rounded-r-xl"
                      aria-label={`Increase quantity for ${item.title}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-charcoal-900">
                      {formatINR(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      className="rounded-lg p-1.5 text-charcoal-500 transition-colors hover:bg-red-50 hover:text-red-700"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-2">
              <Link
                to="/books"
                className="inline-flex items-center gap-2 text-sm font-semibold text-maroon-800 hover:text-maroon-600"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft">
              <h2 className="font-serif text-2xl font-bold text-maroon-900">
                Order Summary
              </h2>

              <div className="mt-5 space-y-3 border-b border-ivory-200 pb-4 text-sm">
                <div className="flex justify-between text-charcoal-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-charcoal-900">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-charcoal-600">
                  <span>Delivery Charge</span>
                  <span className="font-semibold text-charcoal-900">
                    {deliveryCharge > 0 ? formatINR(deliveryCharge) : 'Free'}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-base font-semibold text-charcoal-900">
                  Total Amount
                </span>
                <span className="text-2xl font-bold text-maroon-800">
                  {formatINR(totalAmount)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-maroon-800 px-5 py-3.5 text-sm font-semibold text-ivory-50 shadow-soft transition-colors hover:bg-maroon-700"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/books"
                className="mt-3 flex w-full items-center justify-center rounded-xl border border-ivory-300 bg-ivory-50 px-5 py-2.5 text-sm font-medium text-charcoal-700 hover:bg-ivory-200"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
