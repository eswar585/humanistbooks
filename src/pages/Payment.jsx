import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  ImagePlus,
  Info,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR, readFileAsDataUrl } from '../utils/formatters';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export default function Payment() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { items, subtotal, deliveryCharge, totalAmount, checkoutDetails, clearCart } =
    useCart();
  const { settings, submitOrder } = useStore();
  const { showToast } = useToast();

  const [transactionRef, setTransactionRef] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [errors, setErrors] = useState({});
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0 || !checkoutDetails) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-maroon-900">
          Checkout Details Required
        </h1>
        <p className="mt-3 text-sm text-charcoal-600">
          Please add books to your cart and complete your delivery details before proceeding to payment.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/books"
            className="rounded-xl border border-ivory-300 bg-white px-5 py-2.5 text-sm font-semibold text-charcoal-800 hover:bg-ivory-100"
          >
            Browse Books
          </Link>
          <Link
            to="/checkout"
            className="rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
          >
            Go to Checkout
          </Link>
        </div>
      </div>
    );
  }

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(settings.upiId);
      setCopied(true);
      showToast('UPI ID copied to clipboard.', 'info');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not copy automatically. Please copy manually.', 'error');
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        screenshot: 'Please upload a valid JPG, JPEG, PNG, or WebP image.',
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        screenshot: 'Screenshot file size must be under 5 MB.',
      }));
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setScreenshotUrl(dataUrl);
      setScreenshotName(file.name);
      setErrors((prev) => ({ ...prev, screenshot: '' }));
    } catch {
      setErrors((prev) => ({
        ...prev,
        screenshot: 'Unable to read the selected image. Please try another file.',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!transactionRef.trim() || transactionRef.trim().length < 6) {
      nextErrors.transactionRef =
        'Please enter a valid UPI Transaction ID / Reference Number (at least 6 characters).';
    }
    if (!screenshotUrl) {
      nextErrors.screenshot =
        'Payment screenshot is required before submitting your order.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const createdOrder = await submitOrder({
        customer: checkoutDetails,
        items,
        subtotal,
        deliveryCharge,
        totalAmount,
        payment: {
          transactionRef,
          screenshotUrl,
          screenshotName,
        },
      });
      clearCart();
      showToast('Order submitted for payment verification.', 'success');
      navigate(`/order-confirmation/${createdOrder.id}`);
    } catch (err) {
      showToast(err.message || 'Failed to submit order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/checkout"
        className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-600 hover:text-maroon-800"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Checkout Details</span>
      </Link>

      <div className="mt-4 border-b border-ivory-300 pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Step 2 of 2
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
          Complete Payment &amp; Submit Proof
        </h1>
      </div>

      {/* Frontend simulation notice */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-gold-300 bg-gold-50 p-4 text-sm text-charcoal-800">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
        <p>
          <strong>Verification Process:</strong> Uploading a screenshot submits your order for manual review. Payment is <strong>not</strong> marked verified automatically—our team verifies the transaction before accepting the order.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: QR Code & UPI Instructions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              Scan &amp; Pay via UPI
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-maroon-900">
              {settings.organisationName}
            </h2>

            <div className="mt-4 rounded-xl bg-ivory-50 p-4 border border-ivory-200">
              <p className="text-xs font-medium uppercase tracking-wider text-charcoal-500">
                Exact Amount to Pay
              </p>
              <p className="mt-1 text-3xl font-bold text-maroon-800">
                {formatINR(totalAmount)}
              </p>
            </div>

            <div className="mx-auto mt-5 w-56 rounded-2xl border border-ivory-300 bg-white p-3 shadow-sm">
              <img
                src={settings.paymentQrCode || '/assets/sample-upi-qr.svg'}
                alt="Organisation Payment QR Code"
                className="mx-auto h-48 w-48 object-contain"
              />
            </div>

            <div className="mt-5">
              <p className="text-xs font-medium uppercase tracking-wider text-charcoal-500">
                UPI ID
              </p>
              <div className="mt-1.5 flex items-center justify-center gap-2">
                <code className="rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-sm font-semibold text-charcoal-900">
                  {settings.upiId}
                </code>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs font-semibold text-maroon-800 hover:bg-ivory-100"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-ivory-200 bg-ivory-50 p-4 text-left text-xs leading-relaxed text-charcoal-600">
              <p className="font-semibold text-charcoal-800 mb-1">
                Payment Instructions:
              </p>
              <p>{settings.paymentInstructions}</p>
            </div>

            {settings.bankAccountNumber && (
              <div className="mt-5 rounded-xl border border-gold-300/70 bg-gold-50/60 p-4 text-left text-xs space-y-2">
                <p className="font-semibold uppercase tracking-wider text-maroon-900">
                  Bank Transfer Details (NEFT / IMPS / UPI)
                </p>
                <div className="space-y-1.5 text-charcoal-700">
                  {settings.bankAccountName && (
                    <div className="flex justify-between gap-2">
                      <span className="text-charcoal-500">Account Name:</span>
                      <span className="font-semibold text-charcoal-900 text-right">
                        {settings.bankAccountName}
                      </span>
                    </div>
                  )}
                  {settings.bankName && (
                    <div className="flex justify-between gap-2">
                      <span className="text-charcoal-500">Bank Name:</span>
                      <span className="font-semibold text-charcoal-900 text-right">
                        {settings.bankName}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-charcoal-500">Account No:</span>
                    <span className="font-mono font-bold text-charcoal-900 text-right">
                      {settings.bankAccountNumber}
                    </span>
                  </div>
                  {settings.bankIfscCode && (
                    <div className="flex justify-between gap-2">
                      <span className="text-charcoal-500">IFSC Code:</span>
                      <span className="font-mono font-bold text-charcoal-900 text-right">
                        {settings.bankIfscCode}
                      </span>
                    </div>
                  )}
                  {settings.bankBranch && (
                    <div className="flex justify-between gap-2">
                      <span className="text-charcoal-500">Branch:</span>
                      <span className="font-semibold text-charcoal-900 text-right">
                        {settings.bankBranch}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Transaction Reference + Screenshot Upload */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 space-y-6 rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8"
        >
          <div>
            <h2 className="font-serif text-2xl font-bold text-maroon-900">
              Submit Payment Details
            </h2>
            <p className="mt-1 text-sm text-charcoal-600">
              After completing your UPI transfer of{' '}
              <strong className="text-maroon-800">{formatINR(totalAmount)}</strong>,
              provide your transaction details below.
            </p>
          </div>

          <div>
            <label
              htmlFor="transactionRef"
              className="block text-sm font-medium text-charcoal-800"
            >
              Transaction ID / UPI Reference Number{' '}
              <span className="text-red-600">*</span>
            </label>
            <input
              id="transactionRef"
              type="text"
              value={transactionRef}
              onChange={(e) => {
                setTransactionRef(e.target.value);
                if (errors.transactionRef) {
                  setErrors((prev) => ({ ...prev, transactionRef: '' }));
                }
              }}
              placeholder="e.g. 433912874501 or UPI reference number"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:ring-2 ${
                errors.transactionRef
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                  : 'border-ivory-300 bg-white focus:border-maroon-700 focus:ring-maroon-700/15'
              }`}
            />
            {errors.transactionRef && (
              <p className="mt-1 text-xs font-medium text-red-700">
                {errors.transactionRef}
              </p>
            )}
          </div>

          {/* Screenshot Upload */}
          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Payment Screenshot <span className="text-red-600">*</span>
            </label>
            <p className="mt-0.5 text-xs text-charcoal-500">
              Accepted formats: JPG, JPEG, PNG, WebP (Max 5 MB)
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {!screenshotUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`mt-2 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  errors.screenshot
                    ? 'border-red-300 bg-red-50/30 hover:bg-red-50/50'
                    : 'border-ivory-300 bg-ivory-50 hover:border-maroon-700/50 hover:bg-ivory-100'
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-maroon-800 shadow-sm">
                  <ImagePlus className="h-6 w-6" />
                </div>
                <span className="mt-3 text-sm font-semibold text-charcoal-800">
                  Click to upload payment screenshot
                </span>
                <span className="mt-1 text-xs text-charcoal-500">
                  JPG, JPEG, PNG or WebP
                </span>
              </button>
            ) : (
              <div className="mt-2 rounded-2xl border border-ivory-300 bg-ivory-50 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <img
                    src={screenshotUrl}
                    alt="Uploaded payment screenshot preview"
                    className="h-44 w-full rounded-xl border border-ivory-200 bg-white object-contain p-1 sm:w-36"
                  />
                  <div className="flex-1 space-y-2">
                    <p className="text-sm font-semibold text-charcoal-900">
                      Screenshot Selected
                    </p>
                    <p className="truncate text-xs text-charcoal-600">
                      File: {screenshotName}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-amber-800">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>Pending team verification upon submission</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs font-semibold text-maroon-800 hover:bg-ivory-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Replace Screenshot</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {errors.screenshot && (
              <p className="mt-1.5 text-xs font-medium text-red-700">
                {errors.screenshot}
              </p>
            )}
          </div>

          {/* Mini Order Review */}
          <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 text-sm">
            <div className="flex justify-between text-charcoal-600">
              <span>Customer</span>
              <span className="font-semibold text-charcoal-900">
                {checkoutDetails.fullName}
              </span>
            </div>
            <div className="mt-1.5 flex justify-between text-charcoal-600">
              <span>Books ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-semibold text-charcoal-900">
                {formatINR(subtotal)}
              </span>
            </div>
            <div className="mt-1.5 flex justify-between text-charcoal-600">
              <span>Delivery Charge</span>
              <span className="font-semibold text-charcoal-900">
                {deliveryCharge > 0 ? formatINR(deliveryCharge) : 'Free'}
              </span>
            </div>
            <div className="mt-2.5 flex justify-between border-t border-ivory-300 pt-2.5 font-bold text-maroon-900">
              <span>Total Amount</span>
              <span>{formatINR(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-maroon-800 px-6 py-3.5 text-sm font-semibold text-ivory-50 shadow-soft transition-colors hover:bg-maroon-700 disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting Order...</span>
              </>
            ) : (
              <span>Submit Order</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
