import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Save, UserCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const navigate = useNavigate();
  const {
    adminProfile,
    updateAdminProfile,
    changeAdminPassword,
    adminLogout,
  } = useStore();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    name: adminProfile.name || '',
    email: adminProfile.email || '',
    phone: adminProfile.phone || '',
    role: adminProfile.role || '',
    bio: adminProfile.bio || '',
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwError, setPwError] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      showToast('Admin name and email are required.', 'error');
      return;
    }
    try {
      await updateAdminProfile(profileForm);
      showToast('Admin profile updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setPwError('Please fill in all password fields.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    try {
      await changeAdminPassword(pwForm.currentPassword, pwForm.newPassword);
      showToast('Admin password updated.', 'success');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwError(err.message);
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    showToast('Logged out successfully.', 'info');
    navigate('/admin/login');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Profile Details */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ivory-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-maroon-800 text-ivory-50">
              <UserCircle className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-maroon-900">
                Admin Profile Details
              </h2>
              <p className="text-xs text-charcoal-500">
                Manage your administrator display profile
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Admin Name
            </label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) =>
                setProfileForm({ ...profileForm, name: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Admin Email
            </label>
            <input
              type="email"
              value={profileForm.email}
              onChange={(e) =>
                setProfileForm({ ...profileForm, email: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Designation / Role
            </label>
            <input
              type="text"
              value={profileForm.role}
              onChange={(e) =>
                setProfileForm({ ...profileForm, role: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Contact Phone
            </label>
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) =>
                setProfileForm({ ...profileForm, phone: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-charcoal-800">
              Profile Bio
            </label>
            <textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) =>
                setProfileForm({ ...profileForm, bio: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
          >
            <Save className="h-4 w-4" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Mock Password Change */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8 space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-ivory-200 pb-3">
          <KeyRound className="h-5 w-5 text-maroon-800" />
          <div>
            <h3 className="font-serif text-2xl font-bold text-maroon-900">
              Change Password
            </h3>
            <p className="text-xs text-charcoal-500">
              Update your administrator account password.
            </p>
          </div>
        </div>

        {pwError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800">
            {pwError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Current Password
            </label>
            <input
              type="password"
              value={pwForm.currentPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, currentPassword: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              New Password
            </label>
            <input
              type="password"
              value={pwForm.newPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, newPassword: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal-800">
              Confirm Password
            </label>
            <input
              type="password"
              value={pwForm.confirmPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, confirmPassword: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl border border-maroon-800 bg-white px-5 py-2.5 text-sm font-semibold text-maroon-800 hover:bg-maroon-50"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
