import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import OrgLogo from '../components/OrgLogo';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { isAdminAuthenticated, adminLogin, isSupabaseMode } = useStore();
  const { showToast } = useToast();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAdminAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const validate = () => {
    const next = {};
    if (!identifier.trim()) {
      next.identifier = isSupabaseMode
        ? 'Admin email is required.'
        : 'Username or email is required.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await adminLogin(identifier, password);
      showToast('Welcome to the Admin Dashboard.', 'success');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setIdentifier('admin@mvvedika.org');
    setPassword('Admin@123');
    setErrors({});
    setAuthError('');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-ivory-100 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-charcoal-600 hover:text-maroon-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Public Bookstore</span>
        </Link>

        <div className="rounded-3xl border border-ivory-300 bg-white p-8 shadow-card">
          <div className="flex flex-col items-center text-center border-b border-ivory-200 pb-6">
            <OrgLogo compact />
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold-300 bg-gold-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-600">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{isSupabaseMode ? 'Supabase Secured Portal' : 'Admin Portal — Phase 1 Simulation'}</span>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-bold text-maroon-900">
              Admin Sign In
            </h1>
            <p className="mt-1 text-xs text-charcoal-500">
              {isSupabaseMode
                ? 'Sign in with your registered administrator email and password.'
                : 'Mock frontend login only. Real authentication will be integrated in Phase 2.'}
            </p>
          </div>

          {authError && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-identifier"
                className="block text-sm font-medium text-charcoal-800"
              >
                Username or Email
              </label>
              <input
                id="admin-identifier"
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errors.identifier) setErrors((p) => ({ ...p, identifier: '' }));
                }}
                placeholder="admin@mvvedika.org"
                className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm text-charcoal-900 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
              />
              {errors.identifier && (
                <p className="mt-1 text-xs text-red-700">{errors.identifier}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-charcoal-800"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 pr-10 text-sm text-charcoal-900 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-500 hover:text-charcoal-800"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-700">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-maroon-800 px-5 py-3 text-sm font-semibold text-ivory-50 shadow-soft transition-colors hover:bg-maroon-700 disabled:opacity-70"
            >
              <Lock className="h-4 w-4" />
              <span>{submitting ? 'Signing In...' : 'Login to Dashboard'}</span>
            </button>
          </form>

          {/* Demo credentials box (Phase 1 mock mode only) */}
          {!isSupabaseMode && (
            <div className="mt-6 rounded-2xl border border-ivory-300 bg-ivory-50 p-4 text-xs text-charcoal-700">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-maroon-900">
                  Demo Credentials (Phase 1)
                </span>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="font-semibold text-maroon-800 underline underline-offset-2 hover:text-maroon-600"
                >
                  Fill Demo
                </button>
              </div>
              <p className="mt-1.5">
                Email / Username: <code className="font-semibold">admin@mvvedika.org</code> or{' '}
                <code className="font-semibold">admin</code>
              </p>
              <p className="mt-0.5">
                Password: <code className="font-semibold">Admin@123</code>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
