import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send, Share2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { supabaseDataService } from '../services/supabaseDataService';

export default function Contact() {
  const { settings, isSupabaseMode } = useStore();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Your name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) next.subject = 'Please enter a subject.';
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please write a message (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (isSupabaseMode) {
        await supabaseDataService.submitContactMessage(form);
        showToast('Your message has been sent to our team.', 'success');
      } else {
        showToast('Your message has been recorded (frontend preview).', 'success');
      }
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message || 'Could not send message.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-ivory-300 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Connect With Us
        </p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-maroon-900 sm:text-5xl">
          Contact {settings.organisationName}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-charcoal-600">
          Have questions about book availability, institutional orders, or payment verification? Reach out to our team.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Contact Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-maroon-50 text-maroon-800">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                  Email Address
                </p>
                <p className="mt-1 text-sm font-medium text-charcoal-900 break-all">
                  {settings.contactEmail}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-maroon-50 text-maroon-800">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                  Phone Number
                </p>
                <p className="mt-1 text-sm font-medium text-charcoal-900">
                  {settings.contactPhone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-maroon-50 text-maroon-800">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                  Office Address
                </p>
                <p className="mt-1 text-sm leading-relaxed text-charcoal-700">
                  {settings.contactAddress}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ivory-300 bg-ivory-100/70 p-6">
            <div className="flex items-center gap-2 text-maroon-900">
              <Share2 className="h-4 w-4" />
              <h2 className="font-serif text-xl font-bold">Social Channels</h2>
            </div>
            <p className="mt-1 text-xs text-charcoal-600">
              Follow our upcoming publications and community events (placeholder links).
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={settings.socialLinks?.facebook || '#'}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-800 hover:border-maroon-700 hover:text-maroon-800"
              >
                Facebook
              </a>
              <a
                href={settings.socialLinks?.instagram || '#'}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-800 hover:border-maroon-700 hover:text-maroon-800"
              >
                Instagram
              </a>
              <a
                href={settings.socialLinks?.youtube || '#'}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-800 hover:border-maroon-700 hover:text-maroon-800"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-maroon-900">
              Send Us a Message
            </h2>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
                <h3 className="mt-3 font-serif text-2xl font-bold text-emerald-900">
                  Thank You for Reaching Out
                </h3>
                <p className="mt-2 text-sm text-emerald-800">
                  Your message has been received. Our team will get back to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 rounded-xl bg-maroon-800 px-5 py-2.5 text-xs font-semibold text-ivory-50 hover:bg-maroon-700"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-charcoal-800">
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-700">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-charcoal-800">
                      Email Address <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-charcoal-800">
                    Subject <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Book inquiry, order assistance, or general message"
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-red-700">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-charcoal-800">
                    Message <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Write your message here..."
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-700">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-6 py-3 text-sm font-semibold text-ivory-50 shadow-soft hover:bg-maroon-700"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
