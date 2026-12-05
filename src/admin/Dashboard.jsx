import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  BookX,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDate, formatINR } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const { books, orders } = useStore();

  const stats = useMemo(() => {
    const totalBooks = books.length;
    const availableBooks = books.filter((b) => b.available && b.stock > 0).length;
    const unavailableBooks = totalBooks - availableBooks;

    const totalOrders = orders.length;
    const pendingOrders = orders.filter(
      (o) => o.orderStatus === 'Pending Verification'
    ).length;
    const acceptedOrders = orders.filter(
      (o) => o.orderStatus === 'Accepted'
    ).length;
    const rejectedOrders = orders.filter(
      (o) => o.orderStatus === 'Rejected'
    ).length;

    const verifiedSales = orders
      .filter((o) => o.orderStatus === 'Accepted')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    return {
      totalBooks,
      availableBooks,
      unavailableBooks,
      totalOrders,
      pendingOrders,
      acceptedOrders,
      rejectedOrders,
      verifiedSales,
    };
  }, [books, orders]);

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  const recentBooks = useMemo(
    () =>
      [...books]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    [books]
  );

  const statCards = [
    {
      label: 'Total Books',
      value: stats.totalBooks,
      icon: BookOpen,
      tone: 'bg-maroon-50 text-maroon-800',
    },
    {
      label: 'Available Books',
      value: stats.availableBooks,
      icon: BookCheck,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Unavailable Books',
      value: stats.unavailableBooks,
      icon: BookX,
      tone: 'bg-red-50 text-red-700',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: ClipboardList,
      tone: 'bg-ivory-200 text-charcoal-800',
    },
    {
      label: 'Pending Verification',
      value: stats.pendingOrders,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Accepted Orders',
      value: stats.acceptedOrders,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Rejected Orders',
      value: stats.rejectedOrders,
      icon: XCircle,
      tone: 'bg-red-50 text-red-700',
    },
    {
      label: 'Verified Sales',
      value: formatINR(stats.verifiedSales),
      icon: IndianRupee,
      tone: 'bg-gold-50 text-gold-600',
    },
  ];

  const orderRatio = (count) => {
    if (stats.totalOrders === 0) return 0;
    return Math.round((count / stats.totalOrders) * 100);
  };

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  {card.label}
                </p>
                <p className="mt-2 font-serif text-3xl font-bold text-charcoal-900">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.tone}`}
              >
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Order Status Overview Chart */}
      <section className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-bold text-maroon-900">
              Order Status Overview
            </h2>
            <p className="text-xs text-charcoal-500">
              Distribution across the three order review stages
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-800 hover:underline"
          >
            <span>Manage All Orders</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            {
              label: 'Pending Verification',
              count: stats.pendingOrders,
              barColor: 'bg-amber-500',
              bgColor: 'bg-amber-50',
            },
            {
              label: 'Accepted',
              count: stats.acceptedOrders,
              barColor: 'bg-emerald-600',
              bgColor: 'bg-emerald-50',
            },
            {
              label: 'Rejected',
              count: stats.rejectedOrders,
              barColor: 'bg-red-600',
              bgColor: 'bg-red-50',
            },
          ].map((item) => {
            const pct = orderRatio(item.count);
            return (
              <div
                key={item.label}
                className="rounded-xl border border-ivory-200 bg-ivory-50 p-4"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-charcoal-800">
                    {item.label}
                  </span>
                  <span className="font-bold text-charcoal-900">
                    {item.count} ({pct}%)
                  </span>
                </div>
                <div className={`mt-3 h-2.5 w-full overflow-hidden rounded-full ${item.bgColor}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Orders + Recently Added Books */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Orders */}
        <section className="min-w-0 xl:col-span-7 rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between border-b border-ivory-200 pb-4">
            <h2 className="font-serif text-2xl font-bold text-maroon-900">
              Recent Orders
            </h2>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-maroon-800 hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="mt-4 hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ivory-200 text-xs uppercase tracking-wider text-charcoal-500">
                  <th className="py-2.5 pr-3">Reference</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-ivory-50">
                    <td className="py-3 pr-3 font-semibold text-maroon-900">
                      {order.orderReference}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-charcoal-900">
                        {order.customer.fullName}
                      </p>
                      <p className="text-xs text-charcoal-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </td>
                    <td className="py-3 px-3 font-semibold">
                      {formatINR(order.totalAmount)}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="text-xs font-semibold text-maroon-800 hover:underline"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="mt-4 space-y-3 sm:hidden">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                to={`/admin/orders/${order.id}`}
                className="block rounded-xl border border-ivory-200 bg-ivory-50 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-maroon-900">
                    {order.orderReference}
                  </span>
                  <StatusBadge status={order.orderStatus} />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-charcoal-600">
                  <span>{order.customer.fullName}</span>
                  <span className="font-semibold text-charcoal-900">
                    {formatINR(order.totalAmount)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Recently Added Books */}
        <section className="min-w-0 xl:col-span-5 rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between border-b border-ivory-200 pb-4">
            <h2 className="font-serif text-2xl font-bold text-maroon-900">
              Recently Added Books
            </h2>
            <Link
              to="/admin/books"
              className="text-xs font-semibold text-maroon-800 hover:underline"
            >
              Manage Books
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-ivory-100">
            {recentBooks.map((book) => (
              <li key={book.id} className="flex items-center gap-3.5 py-3">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="h-14 w-10 shrink-0 rounded bg-ivory-100 object-contain p-0.5"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-charcoal-900">
                    {book.title}
                  </p>
                  <p className="truncate text-xs text-charcoal-500">
                    {book.author} · {formatINR(book.price)}
                  </p>
                </div>
                <StatusBadge
                  status={book.published ? 'Published' : 'Unpublished'}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
