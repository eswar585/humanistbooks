import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import AdminHeader from '../components/AdminHeader';

const ROUTE_TITLES = {
  '/admin/dashboard': 'Dashboard',
  '/admin/books': 'Manage Books',
  '/admin/books/new': 'Add New Book',
  '/admin/categories': 'Categories',
  '/admin/orders': 'Manage Orders',
  '/admin/payments': 'Payments Verification',
  '/admin/settings': 'Website Settings',
  '/admin/profile': 'Admin Profile',
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const resolveTitle = () => {
    if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
    if (pathname.includes('/admin/books/') && pathname.endsWith('/edit')) {
      return 'Edit Book';
    }
    if (pathname.startsWith('/admin/orders/')) {
      return 'Order Details';
    }
    return 'Admin Dashboard';
  };

  return (
    <div className="flex min-h-screen bg-ivory-100/70 text-charcoal-800">
      <AdminSidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          title={resolveTitle()}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
