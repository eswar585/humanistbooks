import React, { useState } from 'react';
import { Mail, CheckCircle2, XCircle, Bell } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';

/**
 * Phase 1 Email Template Preview Components.
 * Real email sending will be connected in Phase 2 (Supabase Edge Functions).
 */
export function NewOrderAdminEmailPreview({ order, settings }) {
  return (
    <div className="rounded-2xl border border-ivory-300 bg-white overflow-hidden shadow-sm">
      <div className="border-b border-ivory-200 bg-ivory-50 px-5 py-3 text-xs text-charcoal-600 space-y-1">
        <p>
          <strong>To:</strong> {settings.contactEmail} (Admin)
        </p>
        <p>
          <strong>Subject:</strong> New Book Order Received — {order.orderReference}
        </p>
      </div>
      <div className="p-6 space-y-4 text-sm text-charcoal-700">
        <p className="font-semibold text-maroon-900">
          Hello {settings.organisationName} Team,
        </p>
        <p>
          A new book order has been submitted and is awaiting payment verification.
        </p>
        <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 space-y-1.5 text-xs">
          <p><strong>Order Reference:</strong> {order.orderReference}</p>
          <p><strong>Customer Name:</strong> {order.customer.fullName}</p>
          <p><strong>Phone:</strong> {order.customer.mobile}</p>
          <p><strong>Email:</strong> {order.customer.email}</p>
          <p><strong>Total Amount:</strong> {formatINR(order.totalAmount)}</p>
        </div>
        <div>
          <p className="font-semibold text-charcoal-900 mb-2">Ordered Books:</p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            {order.items.map((item) => (
              <li key={item.bookId}>
                {item.title} — Qty: {item.quantity} ({formatINR(item.unitPrice * item.quantity)})
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-charcoal-500">
          Please log in to the Admin Dashboard to verify the UPI payment proof and accept or reject the order.
        </p>
      </div>
    </div>
  );
}

export function OrderAcceptedCustomerEmailPreview({ order, settings }) {
  return (
    <div className="rounded-2xl border border-ivory-300 bg-white overflow-hidden shadow-sm">
      <div className="border-b border-ivory-200 bg-emerald-50/70 px-5 py-3 text-xs text-charcoal-700 space-y-1">
        <p>
          <strong>To:</strong> {order.customer.email}
        </p>
        <p>
          <strong>Subject:</strong> Order Confirmed &amp; Accepted — {order.orderReference}
        </p>
      </div>
      <div className="p-6 space-y-4 text-sm text-charcoal-700">
        <p>Dear {order.customer.fullName},</p>
        <p>
          Thank you for ordering from <strong>{settings.organisationName}</strong>.
          We are pleased to confirm that your payment has been verified and your order{' '}
          <strong>{order.orderReference}</strong> has been <strong>Accepted</strong>.
        </p>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs space-y-1">
          <p><strong>Order Reference:</strong> {order.orderReference}</p>
          <p><strong>Total Paid:</strong> {formatINR(order.totalAmount)}</p>
          <p><strong>Status:</strong> Accepted</p>
        </div>
        <p className="text-xs text-charcoal-600">
          Warm regards,
          <br />
          {settings.organisationName}
          <br />
          {settings.contactEmail} | {settings.contactPhone}
        </p>
      </div>
    </div>
  );
}

export function OrderRejectedCustomerEmailPreview({ order, settings }) {
  const reason =
    order.rejectionReason ||
    'The submitted payment reference could not be verified against our bank records.';

  return (
    <div className="rounded-2xl border border-ivory-300 bg-white overflow-hidden shadow-sm">
      <div className="border-b border-ivory-200 bg-red-50/70 px-5 py-3 text-xs text-charcoal-700 space-y-1">
        <p>
          <strong>To:</strong> {order.customer.email}
        </p>
        <p>
          <strong>Subject:</strong> Update Regarding Your Order — {order.orderReference}
        </p>
      </div>
      <div className="p-6 space-y-4 text-sm text-charcoal-700">
        <p>Dear {order.customer.fullName},</p>
        <p>
          Thank you for your interest in books from <strong>{settings.organisationName}</strong>.
          Unfortunately, we could not accept your order <strong>{order.orderReference}</strong>{' '}
          after reviewing the payment details.
        </p>
        <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 text-xs space-y-1">
          <p><strong>Order Reference:</strong> {order.orderReference}</p>
          <p><strong>Reason:</strong> {reason}</p>
        </div>
        <p className="text-xs text-charcoal-600">
          If you believe this is an error or would like assistance, please contact us:
          <br />
          Email: {settings.contactEmail}
          <br />
          Phone: {settings.contactPhone}
          <br />
          Address: {settings.contactAddress}
        </p>
      </div>
    </div>
  );
}

export default function EmailPreviewPanel({ order }) {
  const { settings, isSupabaseMode } = useStore();
  const [activeTab, setActiveTab] = useState(
    order.orderStatus === 'Accepted'
      ? 'accepted'
      : order.orderStatus === 'Rejected'
      ? 'rejected'
      : 'admin'
  );

  const tabs = [
    { id: 'admin', label: 'New Order (Admin)', icon: Bell },
    { id: 'accepted', label: 'Accepted Email', icon: CheckCircle2 },
    { id: 'rejected', label: 'Rejected Email', icon: XCircle },
  ];

  return (
    <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ivory-200 pb-4">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-maroon-800" />
          <div>
            <h3 className="font-serif text-xl font-bold text-maroon-900">
              {isSupabaseMode
                ? 'Email Notification Templates (Supabase Edge Function)'
                : 'Email Notification Templates (Phase 1 Preview)'}
            </h3>
            <p className="text-xs text-charcoal-500">
              {isSupabaseMode
                ? 'Automatically sent via the send-order-email Edge Function when orders are submitted, accepted, or rejected.'
                : 'Preview only — real emails will be sent automatically after Supabase backend integration.'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-maroon-800 text-ivory-50'
                  : 'border border-ivory-300 bg-ivory-50 text-charcoal-700 hover:bg-ivory-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        {activeTab === 'admin' && (
          <NewOrderAdminEmailPreview order={order} settings={settings} />
        )}
        {activeTab === 'accepted' && (
          <OrderAcceptedCustomerEmailPreview order={order} settings={settings} />
        )}
        {activeTab === 'rejected' && (
          <OrderRejectedCustomerEmailPreview order={order} settings={settings} />
        )}
      </div>
    </div>
  );
}
