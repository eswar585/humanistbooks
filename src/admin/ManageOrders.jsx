import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatINR } from '../utils/formatters';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ManageOrders() {
  const { orders, deleteOrder } = useStore();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [orderToDelete, setOrderToDelete] = useState(null);

  const handleConfirmDelete = async () => {
    if (!orderToDelete) return;
    try {
      await deleteOrder(orderToDelete.id);
      showToast(`Order ${orderToDelete.orderReference} deleted.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete order.', 'error');
    } finally {
      setOrderToDelete(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesSearch =
        !q ||
        order.orderReference.toLowerCase().includes(q) ||
        order.customer.fullName.toLowerCase().includes(q) ||
        order.customer.mobile.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || order.orderStatus === statusFilter;
      const matchesPayment =
        paymentFilter === 'All' || order.payment.status === paymentFilter;
      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft md:grid-cols-12">
        <div className="md:col-span-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search order ref, name, or mobile..."
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
          >
            <option value="All">All Order Statuses</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <div className="md:col-span-4">
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
          >
            <option value="All">All Payment Statuses</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-soft lg:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ivory-200 bg-ivory-50 text-xs uppercase tracking-wider text-charcoal-500">
              <tr>
                <th className="px-5 py-3.5">Order Reference</th>
                <th className="px-4 py-3.5">Customer Name</th>
                <th className="px-4 py-3.5">Mobile Number</th>
                <th className="px-4 py-3.5">Order Date</th>
                <th className="px-4 py-3.5">Total Amount</th>
                <th className="px-4 py-3.5">Payment Status</th>
                <th className="px-4 py-3.5">Order Status</th>
                <th className="px-5 py-3.5 text-right">View Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-100">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-ivory-50/70">
                  <td className="px-5 py-3.5 font-bold text-maroon-900">
                    {order.orderReference}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-charcoal-900">
                    {order.customer.fullName}
                  </td>
                  <td className="px-4 py-3.5 text-charcoal-600">
                    {order.customer.mobile}
                  </td>
                  <td className="px-4 py-3.5 text-charcoal-600">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-charcoal-900">
                    {formatINR(order.totalAmount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={order.payment.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={order.orderStatus} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-maroon-200 bg-maroon-50 px-3 py-1.5 text-xs font-semibold text-maroon-800 hover:bg-maroon-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setOrderToDelete(order)}
                        title="Delete order"
                        className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-sm text-charcoal-500"
                  >
                    No orders match your current search or filter selection.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-3 lg:hidden">
        {filteredOrders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-maroon-900">{order.orderReference}</p>
                <p className="text-sm font-medium text-charcoal-900">
                  {order.customer.fullName}
                </p>
                <p className="text-xs text-charcoal-500">
                  {order.customer.mobile} · {formatDate(order.createdAt)}
                </p>
              </div>
              <span className="text-base font-bold text-maroon-800">
                {formatINR(order.totalAmount)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ivory-200 pt-3">
              <div className="flex flex-wrap gap-1.5">
                <StatusBadge status={`Pay: ${order.payment.status}`.replace('Pay: ', '')} />
                <StatusBadge status={order.orderStatus} />
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/admin/orders/${order.id}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-maroon-800 px-3 py-1.5 text-xs font-semibold text-ivory-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Details</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setOrderToDelete(order)}
                  className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(orderToDelete)}
        title="Delete Order?"
        message={`Are you sure you want to permanently delete order ${orderToDelete?.orderReference} and its payment screenshot?`}
        confirmLabel="Delete Order"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setOrderToDelete(null)}
      />
    </div>
  );
}
