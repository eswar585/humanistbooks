import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  XCircle,
  ZoomIn,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatAddress, formatDateTime, formatINR } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import EmailPreviewPanel from '../components/EmailPreviews';

export default function OrderDetails() {
  const { id } = useParams();
  const { orders, updatePaymentStatus, acceptOrder, rejectOrder } = useStore();
  const { showToast } = useToast();

  const order = useMemo(
    () => orders.find((o) => o.id === id || o.orderReference === id) || null,
    [orders, id]
  );

  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionError, setRejectionError] = useState('');
  const [zoomScreenshot, setZoomScreenshot] = useState(false);

  if (!order) {
    return (
      <div className="rounded-2xl border border-ivory-300 bg-white p-10 text-center">
        <h2 className="font-serif text-2xl font-bold text-maroon-900">
          Order Not Found
        </h2>
        <Link
          to="/admin/orders"
          className="mt-5 inline-flex rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50"
        >
          Back to Manage Orders
        </Link>
      </div>
    );
  }

  const isPaymentVerified = order.payment.status === 'Verified';

  const handleVerifyPayment = async (status) => {
    try {
      await updatePaymentStatus(order.id, status);
      showToast(
        `Payment for ${order.orderReference} marked as ${status}.`,
        status === 'Verified' ? 'success' : 'info'
      );
    } catch (err) {
      showToast(err.message || 'Could not update payment status.', 'error');
    }
  };

  const handleConfirmAccept = async () => {
    try {
      await acceptOrder(order.id);
      showToast(
        `Order ${order.orderReference} has been Accepted.`,
        'success'
      );
      setAcceptModalOpen(false);
    } catch (err) {
      showToast(err.message, 'error');
      setAcceptModalOpen(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectionReason.trim()) {
      setRejectionError('Please enter a clear reason for rejecting this order.');
      return;
    }
    try {
      await rejectOrder(order.id, rejectionReason);
      showToast(`Order ${order.orderReference} has been Rejected.`, 'info');
      setRejectModalOpen(false);
      setRejectionReason('');
      setRejectionError('');
    } catch (err) {
      setRejectionError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-600 hover:text-maroon-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Manage Orders</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-charcoal-500">
            Order Status:
          </span>
          <StatusBadge status={order.orderStatus} />
          <span className="ml-2 text-xs font-medium text-charcoal-500">
            Payment:
          </span>
          <StatusBadge status={order.payment.status} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left Column: Customer + Books */}
        <div className="xl:col-span-7 space-y-6">
          {/* Customer & Address */}
          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ivory-200 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                  Order Reference
                </p>
                <h2 className="font-serif text-2xl font-bold text-maroon-900">
                  {order.orderReference}
                </h2>
              </div>
              <span className="text-xs text-charcoal-500">
                Submitted: {formatDateTime(order.createdAt)}
              </span>
            </div>

            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Customer Details
                </h3>
                <p className="text-base font-bold text-charcoal-900">
                  {order.customer.fullName}
                </p>
                <p className="flex items-center gap-2 text-sm text-charcoal-700">
                  <Phone className="h-4 w-4 text-maroon-800" />
                  <span>{order.customer.mobile}</span>
                </p>
                <p className="flex items-center gap-2 text-sm text-charcoal-700 break-all">
                  <Mail className="h-4 w-4 shrink-0 text-maroon-800" />
                  <span>{order.customer.email}</span>
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Complete Delivery Address
                </h3>
                <div className="flex items-start gap-2 text-sm text-charcoal-700">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-maroon-800" />
                  <p className="leading-relaxed">
                    {formatAddress(order.customer)}
                  </p>
                </div>
                {order.customer.deliveryInstructions && (
                  <p className="rounded-lg bg-ivory-50 p-2.5 text-xs text-charcoal-600">
                    <strong>Instructions:</strong>{' '}
                    {order.customer.deliveryInstructions}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Ordered Books */}
          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft">
            <h3 className="font-serif text-2xl font-bold text-maroon-900">
              Ordered Books
            </h3>

            <div className="mt-4 divide-y divide-ivory-200">
              {order.items.map((item) => (
                <div
                  key={item.bookId}
                  className="flex items-center justify-between gap-4 py-3.5"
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
                        {formatINR(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-charcoal-900">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 rounded-xl bg-ivory-50 p-4 text-sm">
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
        </div>

        {/* Right Column: Payment Proof + Accept / Reject */}
        <div className="xl:col-span-5 space-y-6">
          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-5">
            <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-maroon-800" />
                <h3 className="font-serif text-2xl font-bold text-maroon-900">
                  Payment Verification
                </h3>
              </div>
              <StatusBadge status={order.payment.status} />
            </div>

            <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 text-sm space-y-1">
              <p className="text-xs text-charcoal-500">Transaction Reference / UTR</p>
              <p className="font-mono text-base font-bold text-charcoal-900">
                {order.payment.transactionRef}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500 mb-2">
                Payment Screenshot Preview
              </p>
              <div
                onClick={() => setZoomScreenshot(true)}
                className="group relative cursor-pointer overflow-hidden rounded-xl border border-ivory-300 bg-ivory-50 p-3"
              >
                <img
                  src={order.payment.screenshotUrl}
                  alt="Customer payment screenshot"
                  className="mx-auto max-h-64 rounded object-contain"
                />
                <div className="mt-2 flex items-center justify-center gap-1.5 text-xs font-medium text-maroon-800">
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>Click to enlarge screenshot</span>
                </div>
              </div>
            </div>

            {/* Payment Verification Controls */}
            <div className="border-t border-ivory-200 pt-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                Step 1: Verify Payment Proof
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleVerifyPayment('Verified')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                    order.payment.status === 'Verified'
                      ? 'bg-emerald-700 text-white'
                      : 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Mark Verified</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleVerifyPayment('Rejected')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                    order.payment.status === 'Rejected'
                      ? 'bg-red-700 text-white'
                      : 'border border-red-300 bg-red-50 text-red-800 hover:bg-red-100'
                  }`}
                >
                  <XCircle className="h-4 w-4" />
                  <span>Mark Rejected</span>
                </button>
              </div>
            </div>

            {/* Order Accept / Reject Actions */}
            <div className="border-t border-ivory-200 pt-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                Step 2: Order Decision
              </p>

              {!isPaymentVerified && order.orderStatus !== 'Accepted' && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    An order cannot be accepted until its payment is marked <strong>Verified</strong>.
                  </span>
                </div>
              )}

              {order.orderStatus === 'Rejected' && order.rejectionReason && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  <strong>Rejection Reason:</strong> {order.rejectionReason}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!isPaymentVerified || order.orderStatus === 'Accepted'}
                  onClick={() => setAcceptModalOpen(true)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                    isPaymentVerified && order.orderStatus !== 'Accepted'
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'cursor-not-allowed bg-ivory-200 text-charcoal-500'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Accept Order</span>
                </button>

                <button
                  type="button"
                  disabled={order.orderStatus === 'Rejected'}
                  onClick={() => {
                    setRejectionReason(order.rejectionReason || '');
                    setRejectionError('');
                    setRejectModalOpen(true);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                    order.orderStatus !== 'Rejected'
                      ? 'bg-red-700 text-white hover:bg-red-800'
                      : 'cursor-not-allowed bg-ivory-200 text-charcoal-500'
                  }`}
                >
                  <XCircle className="h-4 w-4" />
                  <span>Reject Order</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email Preview Templates */}
      <EmailPreviewPanel order={order} />

      {/* Accept Confirmation Dialog */}
      <ConfirmDialog
        open={acceptModalOpen}
        title="Confirm Accept Order"
        message={`Before accepting ${order.orderReference}, please confirm that you have verified the actual UPI payment of ${formatINR(order.totalAmount)} (Ref: ${order.payment.transactionRef}) in the organisation bank account.`}
        confirmLabel="Yes, Accept Order"
        variant="primary"
        onConfirm={handleConfirmAccept}
        onCancel={() => setAcceptModalOpen(false)}
      />

      {/* Reject Reason Dialog */}
      <ConfirmDialog
        open={rejectModalOpen}
        title="Reject Order"
        message={`Provide a clear reason for rejecting order ${order.orderReference}. This reason will appear in the customer rejection email template.`}
        confirmLabel="Reject Order"
        variant="danger"
        onConfirm={handleConfirmReject}
        onCancel={() => setRejectModalOpen(false)}
      >
        <div>
          <label
            htmlFor="rejection-reason"
            className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700"
          >
            Rejection Reason <span className="text-red-600">*</span>
          </label>
          <textarea
            id="rejection-reason"
            rows={3}
            value={rejectionReason}
            onChange={(e) => {
              setRejectionReason(e.target.value);
              if (rejectionError) setRejectionError('');
            }}
            placeholder="e.g. Payment screenshot is unclear or UTR does not match bank statement."
            className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
          />
          {rejectionError && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {rejectionError}
            </p>
          )}
        </div>
      </ConfirmDialog>

      {/* Enlarged Screenshot Lightbox */}
      {zoomScreenshot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/80 p-4"
          onClick={() => setZoomScreenshot(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-lg rounded-2xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomScreenshot(false)}
              className="absolute right-3 top-3 rounded-full bg-ivory-100 p-1.5 text-charcoal-800 hover:bg-ivory-200"
              aria-label="Close image preview"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={order.payment.screenshotUrl}
              alt="Enlarged payment proof"
              className="max-h-[80vh] w-full rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
