import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { supabaseDataService } from '../services/supabaseDataService';
import { mockBookService } from '../services/mockBookService';
import { mockOrderService } from '../services/mockOrderService';
import { mockSettingsService } from '../services/mockSettingsService';
import { mockAuthService } from '../services/mockAuthService';
import { defaultSettings } from '../data/defaultSettings';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [books, setBooks] = useState(() =>
    isSupabaseConfigured ? [] : mockBookService.getAllBooks({ includeArchived: false })
  );
  const [categories, setCategories] = useState(() =>
    isSupabaseConfigured ? [] : mockBookService.getCategories()
  );
  const [orders, setOrders] = useState(() =>
    isSupabaseConfigured ? [] : mockOrderService.getOrders()
  );
  const [settings, setSettings] = useState(() =>
    isSupabaseConfigured ? { ...defaultSettings } : mockSettingsService.getSettings()
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() =>
    isSupabaseConfigured ? false : mockAuthService.isAuthenticated()
  );
  const [adminProfile, setAdminProfile] = useState(() =>
    isSupabaseConfigured
      ? { name: 'Administrator', email: '', role: 'Admin' }
      : mockAuthService.getProfile()
  );
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadSupabasePublicData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const [fetchedBooks, fetchedCats, fetchedSettings] = await Promise.all([
        supabaseDataService.fetchBooks(),
        supabaseDataService.fetchCategories(),
        supabaseDataService.fetchSettings(),
      ]);
      setBooks(fetchedBooks);
      setCategories(fetchedCats);
      setSettings(fetchedSettings);
    } catch (err) {
      console.error('Failed to load Supabase storefront data:', err);
    }
  }, []);

  const loadSupabaseAdminData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const [fetchedBooks, fetchedOrders] = await Promise.all([
        supabaseDataService.fetchBooks(),
        supabaseDataService.fetchOrders(),
      ]);
      setBooks(fetchedBooks);
      setOrders(fetchedOrders);
    } catch (err) {
      console.error('Failed to load Supabase admin data:', err);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    (async () => {
      setLoading(true);
      await loadSupabasePublicData();
      const adminSession = await supabaseDataService.getCurrentAdminSession();
      if (active && adminSession) {
        setIsAdminAuthenticated(true);
        setAdminProfile(adminSession.profile);
        await loadSupabaseAdminData();
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [loadSupabasePublicData, loadSupabaseAdminData]);

  const refreshBooks = useCallback(async () => {
    if (isSupabaseConfigured) {
      const data = await supabaseDataService.fetchBooks();
      setBooks(data);
    } else {
      setBooks(mockBookService.getAllBooks({ includeArchived: false }));
    }
  }, []);

  const refreshCategories = useCallback(async () => {
    if (isSupabaseConfigured) {
      const data = await supabaseDataService.fetchCategories();
      setCategories(data);
    } else {
      setCategories(mockBookService.getCategories());
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    if (isSupabaseConfigured) {
      const data = await supabaseDataService.fetchOrders();
      setOrders(data);
    } else {
      setOrders(mockOrderService.getOrders());
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    if (isSupabaseConfigured) {
      const data = await supabaseDataService.fetchSettings();
      setSettings(data);
    } else {
      setSettings(mockSettingsService.getSettings());
    }
  }, []);

  // Book actions
  const addBook = useCallback(
    async (data) => {
      if (isSupabaseConfigured) {
        const created = await supabaseDataService.createBook(data);
        await refreshBooks();
        return created;
      }
      const created = mockBookService.createBook(data);
      refreshBooks();
      return created;
    },
    [refreshBooks]
  );

  const updateBook = useCallback(
    async (id, updates) => {
      if (isSupabaseConfigured) {
        const updated = await supabaseDataService.updateBook(id, updates);
        await refreshBooks();
        return updated;
      }
      const updated = mockBookService.updateBook(id, updates);
      refreshBooks();
      return updated;
    },
    [refreshBooks]
  );

  const togglePublishBook = useCallback(
    async (id) => {
      if (isSupabaseConfigured) {
        const target = books.find((b) => b.id === id);
        const updated = await supabaseDataService.togglePublish(
          id,
          Boolean(target?.published)
        );
        await refreshBooks();
        return updated;
      }
      const updated = mockBookService.togglePublish(id);
      refreshBooks();
      return updated;
    },
    [books, refreshBooks]
  );

  const deleteOrArchiveBook = useCallback(
    async (id, mode = 'archive') => {
      if (isSupabaseConfigured) {
        const res = await supabaseDataService.deleteOrArchiveBook(id, mode);
        await refreshBooks();
        return res;
      }
      const result = mockBookService.deleteOrArchiveBook(id, mode);
      refreshBooks();
      return result;
    },
    [refreshBooks]
  );

  // Category actions
  const addCategory = useCallback(
    async (data) => {
      if (isSupabaseConfigured) {
        const created = await supabaseDataService.addCategory(data);
        await refreshCategories();
        return created;
      }
      const created = mockBookService.addCategory(data);
      refreshCategories();
      return created;
    },
    [refreshCategories]
  );

  const updateCategory = useCallback(
    async (id, data) => {
      if (isSupabaseConfigured) {
        const existing = categories.find((c) => c.id === id);
        const updated = await supabaseDataService.updateCategory(
          id,
          existing?.name,
          data
        );
        await refreshCategories();
        await refreshBooks();
        return updated;
      }
      const updated = mockBookService.updateCategory(id, data);
      refreshCategories();
      refreshBooks();
      return updated;
    },
    [categories, refreshCategories, refreshBooks]
  );

  const deleteCategory = useCallback(
    async (id) => {
      if (isSupabaseConfigured) {
        const target = categories.find((c) => c.id === id);
        await supabaseDataService.deleteCategory(id, target?.name);
        await refreshCategories();
        return;
      }
      mockBookService.deleteCategory(id);
      refreshCategories();
    },
    [categories, refreshCategories]
  );

  // Order actions
  const submitOrder = useCallback(
    async (payload) => {
      if (isSupabaseConfigured) {
        const created = await supabaseDataService.submitOrder(payload, settings);
        sessionStorage.setItem('mvv_last_order', JSON.stringify(created));
        await refreshBooks();
        return created;
      }
      const order = mockOrderService.submitOrder(payload);
      sessionStorage.setItem('mvv_last_order', JSON.stringify(order));
      refreshOrders();
      refreshBooks();
      return order;
    },
    [settings, refreshOrders, refreshBooks]
  );

  const updatePaymentStatus = useCallback(
    async (orderId, status) => {
      if (isSupabaseConfigured) {
        const updated = await supabaseDataService.updatePaymentStatus(
          orderId,
          status
        );
        await refreshOrders();
        return updated;
      }
      const updated = mockOrderService.updatePaymentStatus(orderId, status);
      refreshOrders();
      return updated;
    },
    [refreshOrders]
  );

  const acceptOrder = useCallback(
    async (orderId) => {
      if (isSupabaseConfigured) {
        const target = orders.find((o) => o.id === orderId);
        const updated = await supabaseDataService.acceptOrder(target, settings);
        await refreshOrders();
        return updated;
      }
      const updated = mockOrderService.acceptOrder(orderId);
      refreshOrders();
      return updated;
    },
    [orders, settings, refreshOrders]
  );

  const rejectOrder = useCallback(
    async (orderId, reason) => {
      if (isSupabaseConfigured) {
        const target = orders.find((o) => o.id === orderId);
        const updated = await supabaseDataService.rejectOrder(
          target,
          reason,
          settings
        );
        await refreshOrders();
        return updated;
      }
      const updated = mockOrderService.rejectOrder(orderId, reason);
      refreshOrders();
      return updated;
    },
    [orders, settings, refreshOrders]
  );

  const cleanupOldOrders = useCallback(
    async (daysOld, deleteOrderRecords = false) => {
      if (isSupabaseConfigured) {
        const res = await supabaseDataService.cleanupOldOrders(
          daysOld,
          deleteOrderRecords
        );
        await refreshOrders();
        return res;
      }
      return { cleanedCount: 0, filesRemoved: 0 };
    },
    [refreshOrders]
  );

  const deleteOrder = useCallback(
    async (orderId) => {
      if (isSupabaseConfigured) {
        const target = orders.find((o) => o.id === orderId);
        if (target) {
          await supabaseDataService.deleteOrder(target);
        }
        await refreshOrders();
        return true;
      }
      mockOrderService.deleteOrder(orderId);
      refreshOrders();
      return true;
    },
    [orders, refreshOrders]
  );

  // Settings actions
  const saveSettings = useCallback(
    async (newSettings) => {
      if (isSupabaseConfigured) {
        const saved = await supabaseDataService.saveSettings(newSettings);
        setSettings(saved);
        return saved;
      }
      const saved = mockSettingsService.saveSettings(newSettings);
      refreshSettings();
      return saved;
    },
    [refreshSettings]
  );

  const resetSettings = useCallback(async () => {
    if (isSupabaseConfigured) {
      const saved = await supabaseDataService.saveSettings(defaultSettings);
      setSettings(saved);
      return saved;
    }
    const reset = mockSettingsService.resetSettings();
    refreshSettings();
    return reset;
  }, [refreshSettings]);

  // Auth actions
  const adminLogin = useCallback(
    async (identifier, password) => {
      if (isSupabaseConfigured) {
        const profile = await supabaseDataService.loginAdmin(
          identifier,
          password
        );
        setIsAdminAuthenticated(true);
        setAdminProfile(profile);
        await loadSupabaseAdminData();
        return profile;
      }
      const profile = mockAuthService.login(identifier, password);
      setIsAdminAuthenticated(true);
      setAdminProfile(profile);
      return profile;
    },
    [loadSupabaseAdminData]
  );

  const adminLogout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabaseDataService.logoutAdmin();
      setIsAdminAuthenticated(false);
      setOrders([]);
      return;
    }
    mockAuthService.logout();
    setIsAdminAuthenticated(false);
  }, []);

  const updateAdminProfile = useCallback(
    async (updates) => {
      if (isSupabaseConfigured) {
        const updated = await supabaseDataService.updateAdminProfile(
          adminProfile.id,
          updates
        );
        setAdminProfile(updated);
        return updated;
      }
      const updated = mockAuthService.updateProfile(updates);
      setAdminProfile(updated);
      return updated;
    },
    [adminProfile.id]
  );

  const changeAdminPassword = useCallback(
    async (currentPassword, newPassword) => {
      if (isSupabaseConfigured) {
        await supabaseDataService.changeAdminPassword(newPassword);
        return;
      }
      mockAuthService.changePassword(currentPassword, newPassword);
      setAdminProfile(mockAuthService.getProfile());
    },
    []
  );

  const publishedBooks = useMemo(
    () => books.filter((b) => b.published && !b.archived),
    [books]
  );

  const value = {
    isSupabaseMode: isSupabaseConfigured,
    loading,
    books,
    publishedBooks,
    categories,
    orders,
    settings,
    isAdminAuthenticated,
    adminProfile,
    addBook,
    updateBook,
    togglePublishBook,
    deleteOrArchiveBook,
    addCategory,
    updateCategory,
    deleteCategory,
    submitOrder,
    updatePaymentStatus,
    acceptOrder,
    rejectOrder,
    cleanupOldOrders,
    deleteOrder,
    saveSettings,
    resetSettings,
    adminLogin,
    adminLogout,
    updateAdminProfile,
    changeAdminPassword,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
