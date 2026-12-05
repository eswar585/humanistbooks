import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatAddress, formatDateTime, formatINR } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function OrderConfirmation() {
  const { id } = useParams();
  const { orders } = useStore();

  const order = useMemo(() => {
    const fromStore = orders.find((o) => o.id === id || o.orderReference === id);
    if (fromStore) return fromStore;
    try {
      const raw = sessionStorage.getItem('mvv_last_order');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.id === id || parsed?.orderReference === id) return parsed;
    } catch {
      return null;
    }
    return null;
  }, [orders, id]);

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-maroon-900">
          Order Reference Not Found
        </h1>
        <p className="mt-3 text-sm text-charcoal-600">
          We could not find this order confirmation in your current session.
        </p>
        <Link
          to="/books"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
        >
          <span>Browse Books</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-card sm:p-10">
        <div className="flex flex-col items-center text-center border-b border-ivory-200 pb-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <h1 className="mt-5 font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
            Order Submitted Successfully
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-charcoal-700 sm:text-base">
            Your order has been submitted successfully. Our team will verify your payment and notify you by email after reviewing your order.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2 text-sm">
              <span className="text-charcoal-500">Order Reference: </span>
              <span className="font-bold text-maroon-900">
                {order.orderReference}
              </span>
            </div>
            <StatusBadge status={order.orderStatus} />
          </div>
        </div>

        {/* Summary Details */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-ivory-200 bg-ivory-50 p-5 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              Customer Details
            </h2>
            <p className="text-base font-bold text-charcoal-900">
              {order.customer.fullName}
            </p>
            <p className="text-sm text-charcoal-600">
              Mobile: {order.customer.mobile}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-charcoal-600">
              <Mail className="h-3.5 w-3.5 text-maroon-800" />
              <span>{order.customer.email}</span>
            </p>
            <p className="text-xs text-charcoal-500 pt-1">
              Submitted on {formatDateTime(order.createdAt)}
            </p>
          </div>

          <div className="rounded-2xl border border-ivory-200 bg-ivory-50 p-5 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              Delivery Address
            </h2>
            <div className="flex items-start gap-2 text-sm text-charcoal-700">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-maroon-800" />
              <p className="leading-relaxed">{formatAddress(order.customer)}</p>
            </div>
            {order.customer.deliveryInstructions && (
              <p className="text-xs text-charcoal-500 pt-1">
                Note: {order.customer.deliveryInstructions}
              </p>
            )}
          </div>
        </div>

        {/* Ordered Books */}
        <div className="mt-8">
          <h2 className="font-serif text-2xl font-bold text-maroon-900">
            Ordered Books
          </h2>

          <div className="mt-4 divide-y divide-ivory-200 rounded-2xl border border-ivory-200">
            {order.items.map((item) => (
              <div
                key={item.bookId}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="h-14 w-10 shrink-0 rounded bg-ivory-100 object-contain p-0.5"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-charcoal-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-charcoal-500">
                      Qty: {item.quantity} × {formatINR(item.unitPrice)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-charcoal-900">
                  {formatINR(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 rounded-2xl bg-ivory-50 p-5 text-sm">
            <div className="flex justify-between text-charcoal-600">
              <span>Subtotal</span>
              <span className="font-medium text-charcoal-900">
                {formatINR(order.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-charcoal-600">
              <span>Delivery Charge</span>
              <span className="font-medium text-charcoal-900">
                {order.deliveryCharge > 0 ? formatINR(order.deliveryCharge) : 'Free'}
              </span>
            </div>
            <div className="flex justify-between border-t border-ivory-300 pt-2.5 text-base font-bold text-maroon-900">
              <span>Total Amount</span>
              <span>{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4 border-t border-ivory-200 pt-6">
          <Link
            to="/books"
            className="inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-6 py-3 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
          >
            <span>Continue Exploring Books</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center rounded-xl border border-ivory-300 bg-white px-6 py-3 text-sm font-semibold text-charcoal-800 hover:bg-ivory-100"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
