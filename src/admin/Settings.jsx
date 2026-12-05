import React, { useMemo, useRef, useState } from 'react';
import { HardDrive, ImagePlus, Loader2, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { readFileAsDataUrl } from '../utils/formatters';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Settings() {
  const { settings, orders, saveSettings, resetSettings, cleanupOldOrders } =
    useStore();
  const { showToast } = useToast();

  const logoInputRef = useRef(null);
  const qrInputRef = useRef(null);

  const [form, setForm] = useState({ ...settings });
  const [cleanupPreset, setCleanupPreset] = useState('20');
  const [customDays, setCustomDays] = useState(15);
  const [cleanupMode, setCleanupMode] = useState('screenshots'); // 'screenshots' | 'orders'
  const [confirmCleanupOpen, setConfirmCleanupOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const cleanupDays =
    cleanupPreset === 'custom'
      ? Math.max(1, Number(customDays) || 1)
      : Number(cleanupPreset);

  const eligibleOldOrdersCount = useMemo(() => {
    const cutoff = Date.now() - cleanupDays * 24 * 60 * 60 * 1000;
    return orders.filter(
      (o) =>
        new Date(o.createdAt).getTime() < cutoff &&
        (o.orderStatus === 'Accepted' || o.orderStatus === 'Rejected')
    ).length;
  }, [orders, cleanupDays]);

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setForm((prev) => ({ ...prev, [field]: dataUrl }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (savingSettings) return;
    setSavingSettings(true);
    try {
      const saved = await saveSettings(form);
      setForm(saved);
      showToast('Website settings saved.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleReset = async () => {
    try {
      const defaults = await resetSettings();
      setForm(defaults);
      showToast('Website settings restored to defaults.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to reset settings.', 'error');
    }
  };

  const handleConfirmCleanup = async () => {
    try {
      const res = await cleanupOldOrders(
        cleanupDays,
        cleanupMode === 'orders'
      );
      showToast(
        `Cleaned ${res.cleanedCount} old order(s) and removed ${res.filesRemoved} screenshot file(s) from storage.`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Storage cleanup failed.', 'error');
    } finally {
      setConfirmCleanupOpen(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="xl:col-span-8 space-y-6 rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8"
      >
        <div className="border-b border-ivory-200 pb-4">
          <h2 className="font-serif text-2xl font-bold text-maroon-900">
            Organisation &amp; Storefront Settings
          </h2>
          <p className="mt-1 text-xs text-charcoal-500">
            Manage your organisation profile, payment details, and storefront settings.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-charcoal-800">
              Organisation Name
            </label>
            <input
              type="text"
              value={form.organisationName}
              onChange={(e) =>
                setForm({ ...form, organisationName: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-charcoal-800">
              Organisation Logo
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'logoUrl')}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs font-semibold text-maroon-800 hover:bg-ivory-200"
              >
                <ImagePlus className="h-4 w-4" />
                <span>Upload Custom Logo</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    logoUrl: '/assets/organisation-logo.png',
                  })
                }
                className="rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-700 hover:bg-ivory-100"
              >
                Use Provided Graphic Logo
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, logoUrl: '' })}
                className="rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-700 hover:bg-ivory-100"
              >
                Use Text Emblem
              </button>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-charcoal-800">
              About Content
            </label>
            <textarea
              rows={3}
              value={form.aboutContent}
              onChange={(e) => setForm({ ...form, aboutContent: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Contact Phone
            </label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              UPI ID
            </label>
            <input
              type="text"
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Delivery Charge (₹)
            </label>
            <input
              type="number"
              min="0"
              value={form.deliveryCharge}
              onChange={(e) =>
                setForm({ ...form, deliveryCharge: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-charcoal-800">
              Payment QR Code
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <img
                src={form.paymentQrCode || '/assets/sample-upi-qr.svg'}
                alt="Payment QR preview"
                className="h-24 w-24 rounded-xl border border-ivory-300 bg-ivory-50 object-contain p-1"
              />
              <div>
                <input
                  ref={qrInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'paymentQrCode')}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => qrInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs font-semibold text-maroon-800 hover:bg-ivory-200"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>Upload QR Code Image</span>
                </button>
              </div>
            </div>
          </div>

          <div className="sm:col-span-2 border-t border-ivory-200 pt-4">
            <h3 className="font-serif text-xl font-bold text-maroon-900">
              Bank Transfer Details
            </h3>
            <p className="mt-0.5 text-xs text-charcoal-500">
              Shown alongside the UPI QR code on the customer Payment page. Leave Account Number blank to hide bank details.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Account Holder Name
            </label>
            <input
              type="text"
              value={form.bankAccountName || ''}
              onChange={(e) =>
                setForm({ ...form, bankAccountName: e.target.value })
              }
              placeholder="e.g. MANAVA VIKASA VEDIKA"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Bank Name
            </label>
            <input
              type="text"
              value={form.bankName || ''}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
              placeholder="e.g. State Bank of India"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Account Number
            </label>
            <input
              type="text"
              value={form.bankAccountNumber || ''}
              onChange={(e) =>
                setForm({ ...form, bankAccountNumber: e.target.value })
              }
              placeholder="e.g. 38491029481"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              IFSC Code
            </label>
            <input
              type="text"
              value={form.bankIfscCode || ''}
              onChange={(e) =>
                setForm({ ...form, bankIfscCode: e.target.value.toUpperCase() })
              }
              placeholder="e.g. SBIN0001234"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm uppercase focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-charcoal-800">
              Branch Name
            </label>
            <input
              type="text"
              value={form.bankBranch || ''}
              onChange={(e) => setForm({ ...form, bankBranch: e.target.value })}
              placeholder="e.g. Arundelpet, Guntur"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-charcoal-800">
              Payment Instructions
            </label>
            <textarea
              rows={3}
              value={form.paymentInstructions}
              onChange={(e) =>
                setForm({ ...form, paymentInstructions: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ivory-200 pt-5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-xs font-semibold text-charcoal-700 hover:bg-ivory-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-6 py-2.5 text-sm font-semibold text-ivory-50 shadow-soft hover:bg-maroon-700 disabled:opacity-70"
          >
            {savingSettings ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Settings</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Live Preview Panel */}
      <aside className="xl:col-span-4 space-y-4">
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            Live Header &amp; Payment Preview
          </p>

          <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 flex items-center gap-3">
            {form.logoUrl ? (
              <img
                src={form.logoUrl}
                alt="Logo preview"
                className="h-10 w-10 rounded-lg border border-gold-300 bg-white object-contain p-0.5"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-maroon-800 font-serif text-sm font-bold text-gold-300">
                HB
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-serif text-base font-bold text-maroon-900">
                {form.organisationName || 'MANAVA VIKASA VEDIKA'}
              </p>
              <p className="text-[11px] text-charcoal-500">
                Delivery Fee: ₹{Number(form.deliveryCharge) || 0}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 text-xs space-y-2">
            <p className="font-semibold text-charcoal-900">
              UPI ID: <span className="font-mono">{form.upiId}</span>
            </p>
            <p className="text-charcoal-600">
              Email: {form.contactEmail}
              <br />
              Phone: {form.contactPhone}
            </p>
            <p className="text-charcoal-600 italic">{form.paymentInstructions}</p>
          </div>
        </div>

        {/* Storage Conservation Card */}
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-maroon-900">
            <HardDrive className="h-5 w-5" />
            <h3 className="font-serif text-xl font-bold">
              Storage Conservation
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-charcoal-600">
            Free up Supabase Storage &amp; Database by removing old payment screenshots, completed/rejected orders, and old visit logs older than your chosen period.
          </p>

          <div>
            <label className="block text-xs font-semibold text-charcoal-700">
              Older Than
            </label>
            <select
              value={cleanupPreset}
              onChange={(e) => setCleanupPreset(e.target.value)}
              className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm focus:border-maroon-700 focus:outline-none"
            >
              <option value="20">20 days</option>
              <option value="30">30 days</option>
              <option value="60">60 days</option>
              <option value="90">90 days</option>
              <option value="custom">Custom range (days)</option>
            </select>
            {cleanupPreset === 'custom' && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  value={customDays}
                  onChange={(e) => setCustomDays(e.target.value)}
                  className="w-24 rounded-xl border border-ivory-300 bg-white px-3 py-1.5 text-sm focus:border-maroon-700 focus:outline-none"
                />
                <span className="text-xs text-charcoal-600">days old</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-700">
              Cleanup Action
            </label>
            <select
              value={cleanupMode}
              onChange={(e) => setCleanupMode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm focus:border-maroon-700 focus:outline-none"
            >
              <option value="screenshots">
                Delete Payment Screenshots Only (Keep Orders)
              </option>
              <option value="orders">
                Delete Old Accepted/Rejected Orders &amp; Screenshots
              </option>
            </select>
          </div>

          <p className="text-xs font-medium text-charcoal-700">
            Matching old orders:{' '}
            <span className="font-bold text-maroon-800">
              {eligibleOldOrdersCount}
            </span>
          </p>

          <button
            type="button"
            disabled={eligibleOldOrdersCount === 0}
            onClick={() => setConfirmCleanupOpen(true)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
              eligibleOldOrdersCount > 0
                ? 'bg-red-700 text-white hover:bg-red-800'
                : 'cursor-not-allowed bg-ivory-200 text-charcoal-500'
            }`}
          >
            <Trash2 className="h-4 w-4" />
            <span>Clean Up Old Storage</span>
          </button>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmCleanupOpen}
        title="Confirm Storage Cleanup"
        message={
          cleanupMode === 'orders'
            ? `Permanently delete ${eligibleOldOrdersCount} Accepted/Rejected order(s) older than ${cleanupDays} days and their payment screenshots?`
            : `Remove payment screenshots from Supabase Storage for ${eligibleOldOrdersCount} Accepted/Rejected order(s) older than ${cleanupDays} days? Order records will be kept.`
        }
        confirmLabel="Yes, Clean Up"
        variant="danger"
        onConfirm={handleConfirmCleanup}
        onCancel={() => setConfirmCleanupOpen(false)}
      />
    </div>
  );
}
