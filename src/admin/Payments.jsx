import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Trash2, X, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Payments() {
  const { orders, updatePaymentStatus, deleteOrder } = useStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [previewOrder, setPreviewOrder] = useState(null);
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesSearch =
        !q ||
        order.orderReference.toLowerCase().includes(q) ||
        order.customer.fullName.toLowerCase().includes(q) ||
        order.payment.transactionRef.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || order.payment.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const handlePaymentAction = async (order, nextStatus) => {
    try {
      await updatePaymentStatus(order.id, nextStatus);
      showToast(
        `Payment for ${order.orderReference} marked as ${nextStatus}.`,
        nextStatus === 'Verified' ? 'success' : 'info'
      );
    } catch (err) {
      showToast(err.message || 'Could not update payment status.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gold-300 bg-gold-50 p-4 text-sm text-charcoal-800">
        Verify submitted UPI transaction references and payment screenshots before accepting orders. An order cannot be accepted until its payment is marked <strong>Verified</strong>.
      </div>

      <div className="grid gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft md:grid-cols-12">
        <div className="md:col-span-7">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by order reference, customer, or transaction ID..."
          />
        </div>
        <div className="md:col-span-5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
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
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Transaction Ref</th>
                <th className="px-4 py-3.5">Screenshot</th>
                <th className="px-4 py-3.5">Payment Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-100">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-ivory-50/70">
                  <td className="px-5 py-3.5 font-bold text-maroon-900">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="hover:underline"
                    >
                      {order.orderReference}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-charcoal-900">
                    {order.customer.fullName}
                  </td>
                  <td className="px-4 py-3.5 font-semibold">
                    {formatINR(order.totalAmount)}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-charcoal-700">
                    {order.payment.transactionRef}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setPreviewOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-50 px-2.5 py-1 text-xs font-semibold text-maroon-800 hover:bg-ivory-200"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={order.payment.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handlePaymentAction(order, 'Verified')}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verify</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePaymentAction(order, 'Rejected')}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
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
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-charcoal-500"
                  >
                    No payment records match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 lg:hidden">
        {filtered.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <Link
                  to={`/admin/orders/${order.id}`}
                  className="font-bold text-maroon-900 underline"
                >
                  {order.orderReference}
                </Link>
                <p className="text-sm font-medium text-charcoal-900">
                  {order.customer.fullName}
                </p>
                <p className="font-mono text-xs text-charcoal-500">
                  Ref: {order.payment.transactionRef}
                </p>
              </div>
              <span className="font-bold text-maroon-800">
                {formatINR(order.totalAmount)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ivory-200 pt-3">
              <StatusBadge status={order.payment.status} />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOrder(order)}
                  className="rounded-lg border border-ivory-300 px-2.5 py-1 text-xs font-semibold"
                >
                  Proof
                </button>
                <button
                  type="button"
                  onClick={() => handlePaymentAction(order, 'Verified')}
                  className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Verify
                </button>
                <button
                  type="button"
                  onClick={() => handlePaymentAction(order, 'Rejected')}
                  className="rounded-lg bg-red-700 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => setOrderToDelete(order)}
                  className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700"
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

      {/* Screenshot Preview Modal */}
      {previewOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/75 p-4"
          onClick={() => setPreviewOrder(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
              <div>
                <p className="font-bold text-maroon-900">
                  {previewOrder.orderReference}
                </p>
                <p className="text-xs text-charcoal-500">
                  UTR: {previewOrder.payment.transactionRef} ·{' '}
                  {formatINR(previewOrder.totalAmount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOrder(null)}
                className="rounded-lg p-1 text-charcoal-500 hover:bg-ivory-100"
                aria-label="Close payment preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 rounded-xl bg-ivory-50 p-3">
              <img
                src={previewOrder.payment.screenshotUrl}
                alt="Payment screenshot"
                className="mx-auto max-h-96 object-contain"
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  handlePaymentAction(previewOrder, 'Rejected');
                  setPreviewOrder(null);
                }}
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700"
              >
                Mark Rejected
              </button>
              <button
                type="button"
                onClick={() => {
                  handlePaymentAction(previewOrder, 'Verified');
                  setPreviewOrder(null);
                }}
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Mark Verified
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
