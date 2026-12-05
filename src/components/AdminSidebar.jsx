import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCircle,
  X,
} from 'lucide-react';
import OrgLogo from './OrgLogo';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

const sidebarLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/books', label: 'Manage Books', icon: BookOpen },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Manage Orders', icon: ClipboardList },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCircle },
];

export default function AdminSidebar({ mobileOpen, onClose }) {
  const { adminLogout } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await adminLogout();
    showToast('Signed out of the admin portal.', 'info');
    navigate('/admin/login');
  };

  const navContent = (
    <div className="flex h-full flex-col bg-maroon-900 text-ivory-100">
      <div className="flex items-center justify-between border-b border-ivory-100/10 px-5 py-4">
        <OrgLogo light compact />
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-ivory-200 hover:bg-maroon-800 lg:hidden"
          aria-label="Close admin sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-gold-300/90">
        Admin Navigation
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Admin sidebar">
        {sidebarLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-gold-400 text-charcoal-900 font-semibold shadow-sm'
                    : 'text-ivory-200 hover:bg-maroon-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-ivory-100/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ivory-200 transition-colors hover:bg-red-900/60 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-charcoal-900/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
