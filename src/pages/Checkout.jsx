import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/formatters';

const INITIAL_FORM = {
  fullName: '',
  mobile: '',
  email: '',
  doorNumber: '',
  streetArea: '',
  villageCity: '',
  mandal: '',
  district: '',
  state: '',
  pinCode: '',
  deliveryInstructions: '',
};

export default function Checkout() {
  const navigate = useNavigate();
  const {
    items,
    subtotal,
    deliveryCharge,
    totalAmount,
    checkoutDetails,
    setCheckoutDetails,
  } = useCart();

  const [form, setForm] = useState(() => checkoutDetails || INITIAL_FORM);
  const [errors, setErrors] = useState({});

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ivory-100 text-maroon-800">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-bold text-maroon-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-charcoal-600">
          Please add at least one book to your cart before proceeding to checkout.
        </p>
        <Link
          to="/books"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-6 py-3 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
        >
          <span>Browse Books</span>
        </Link>
      </div>
    );
  }

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.doorNumber.trim()) nextErrors.doorNumber = 'Door number is required.';
    if (!form.streetArea.trim())
      nextErrors.streetArea = 'Street / Area is required.';
    if (!form.villageCity.trim())
      nextErrors.villageCity = 'Village / City is required.';
    if (!form.district.trim()) nextErrors.district = 'District is required.';
    if (!form.state.trim()) nextErrors.state = 'State is required.';
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      nextErrors.pinCode = 'Enter a valid 6-digit PIN code.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setCheckoutDetails(form);
    navigate('/payment');
  };

  const renderInput = ({
    name,
    label,
    placeholder,
    required = true,
    type = 'text',
    maxLength,
  }) => (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-charcoal-800"
      >
        {label}{' '}
        {required ? (
          <span className="text-red-600">*</span>
        ) : (
          <span className="text-xs font-normal text-charcoal-500">(Optional)</span>
        )}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        maxLength={maxLength}
        value={form[name]}
        onChange={(e) => handleChange(name, e.target.value)}
        placeholder={placeholder}
        className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-charcoal-900 focus:outline-none focus:ring-2 ${
          errors[name]
            ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
            : 'border-ivory-300 bg-white focus:border-maroon-700 focus:ring-maroon-700/15'
        }`}
      />
      {errors[name] && (
        <p className="mt-1 text-xs font-medium text-red-700">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-600 hover:text-maroon-800"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Cart</span>
      </Link>

      <div className="mt-4 border-b border-ivory-300 pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Step 1 of 2
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
          Checkout &amp; Delivery Details
        </h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-8 space-y-6 rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8"
        >
          <div>
            <h2 className="font-serif text-xl font-bold text-maroon-900">
              Contact Information
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {renderInput({
                  name: 'fullName',
                  label: 'Full Name',
                  placeholder: 'Enter your full name',
                })}
              </div>
              {renderInput({
                name: 'mobile',
                label: 'Mobile Number',
                placeholder: '10-digit mobile number',
                type: 'tel',
                maxLength: 10,
              })}
              {renderInput({
                name: 'email',
                label: 'Email Address',
                placeholder: 'you@example.com',
                type: 'email',
              })}
            </div>
          </div>

          <div className="border-t border-ivory-200 pt-6">
            <h2 className="font-serif text-xl font-bold text-maroon-900">
              Delivery Address
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {renderInput({
                name: 'doorNumber',
                label: 'Door Number / House No.',
                placeholder: 'e.g. 14-2-108',
              })}
              {renderInput({
                name: 'streetArea',
                label: 'Street / Area',
                placeholder: 'e.g. Arundelpet 3rd Lane',
              })}
              {renderInput({
                name: 'villageCity',
                label: 'Village / City',
                placeholder: 'e.g. Guntur',
              })}
              {renderInput({
                name: 'mandal',
                label: 'Mandal',
                placeholder: 'Enter mandal',
                required: false,
              })}
              {renderInput({
                name: 'district',
                label: 'District',
                placeholder: 'e.g. Guntur',
              })}
              {renderInput({
                name: 'state',
                label: 'State',
                placeholder: 'e.g. Andhra Pradesh',
              })}
              {renderInput({
                name: 'pinCode',
                label: 'PIN Code',
                placeholder: '6-digit PIN code',
                maxLength: 6,
              })}
              <div className="sm:col-span-2">
                <label
                  htmlFor="deliveryInstructions"
                  className="block text-sm font-medium text-charcoal-800"
                >
                  Delivery Instructions{' '}
                  <span className="text-xs font-normal text-charcoal-500">
                    (Optional)
                  </span>
                </label>
                <textarea
                  id="deliveryInstructions"
                  rows={3}
                  value={form.deliveryInstructions}
                  onChange={(e) =>
                    handleChange('deliveryInstructions', e.target.value)
                  }
                  placeholder="Any landmarks or preferred contact timing..."
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-charcoal-900 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-ivory-200 pt-6">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-maroon-800 px-6 py-3.5 text-sm font-semibold text-ivory-50 shadow-soft transition-colors hover:bg-maroon-700 sm:w-auto"
            >
              <span>Continue to Payment</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft">
            <h2 className="font-serif text-2xl font-bold text-maroon-900">
              Order Summary
            </h2>

            <ul className="mt-4 divide-y divide-ivory-200">
              {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3 py-3">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="h-14 w-10 shrink-0 rounded bg-ivory-100 object-contain p-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-charcoal-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-charcoal-500">
                      Qty: {item.quantity} × {formatINR(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-charcoal-900">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2.5 border-t border-ivory-200 pt-4 text-sm">
              <div className="flex justify-between text-charcoal-600">
                <span>Subtotal</span>
                <span className="font-medium text-charcoal-900">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Delivery Charge</span>
                <span className="font-medium text-charcoal-900">
                  {deliveryCharge > 0 ? formatINR(deliveryCharge) : 'Free'}
                </span>
              </div>
              <div className="flex justify-between border-t border-ivory-200 pt-3 text-base font-bold text-maroon-900">
                <span>Total Payable</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
