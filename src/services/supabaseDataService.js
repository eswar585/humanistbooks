import { supabase } from '../lib/supabaseClient';
import { defaultSettings } from '../data/defaultSettings';

// Helpers to map DB snake_case rows to frontend camelCase objects
const mapBookFromDb = (row) => ({
  id: row.id,
  title: row.title,
  author: row.author,
  price: Number(row.price),
  category: row.category,
  stock: Number(row.stock),
  available: Boolean(row.available) && Number(row.stock) > 0,
  published: Boolean(row.published),
  featured: Boolean(row.featured),
  recentlyAdded: Boolean(row.recently_added),
  archived: Boolean(row.archived),
  coverImage: row.cover_image,
  shortDescription: row.short_description || '',
  description: row.description || '',
  pages: Number(row.pages) || 200,
  language: row.language || 'English',
  isbn: row.isbn || '',
  createdAt: row.created_at,
});

const mapBookToDb = (book) => ({
  title: book.title?.trim(),
  author: book.author?.trim(),
  price: Number(book.price) || 0,
  category: book.category,
  stock: Math.max(0, Number(book.stock) || 0),
  available: Number(book.stock) > 0 && book.available !== false,
  published: Boolean(book.published),
  featured: Boolean(book.featured),
  recently_added: book.recentlyAdded !== undefined ? Boolean(book.recentlyAdded) : true,
  archived: Boolean(book.archived),
  cover_image: book.coverImage || '/covers/foundations-humanist.svg',
  short_description:
    book.shortDescription?.trim() ||
    (book.description
      ? book.description.trim().slice(0, 120) +
        (book.description.trim().length > 120 ? '...' : '')
      : ''),
  description: book.description?.trim() || '',
  pages: Number(book.pages) || 200,
  language: book.language?.trim() || 'English',
  isbn: book.isbn?.trim() || '',
});

const mapOrderFromDb = (row) => ({
  id: row.id,
  orderReference: row.order_reference,
  createdAt: row.created_at,
  customer: {
    fullName: row.customer_name,
    mobile: row.customer_mobile,
    email: row.customer_email,
    doorNumber: row.door_number,
    streetArea: row.street_area,
    villageCity: row.village_city,
    mandal: row.mandal || '',
    district: row.district,
    state: row.state,
    pinCode: row.pin_code,
    deliveryInstructions: row.delivery_instructions || '',
  },
  items: (row.order_items || []).map((item) => ({
    bookId: item.book_id,
    title: item.title,
    author: item.author || '',
    unitPrice: Number(item.unit_price),
    quantity: Number(item.quantity),
    coverImage: item.cover_image || '',
  })),
  subtotal: Number(row.subtotal),
  deliveryCharge: Number(row.delivery_charge),
  totalAmount: Number(row.total_amount),
  payment: {
    transactionRef: row.transaction_ref,
    screenshotUrl: row.payment_screenshot_url,
    screenshotName: row.payment_screenshot_name || 'payment-proof.png',
    status: row.payment_status,
  },
  orderStatus: row.order_status,
  rejectionReason: row.rejection_reason || '',
});

const mapSettingsFromDb = (row) => {
  if (!row) return { ...defaultSettings };
  return {
    organisationName: row.organisation_name,
    organisationSubtitle: row.organisation_subtitle,
    logoUrl: row.logo_url || '',
    aboutContent: row.about_content,
    missionStatement: row.mission_statement,
    visionStatement: row.vision_statement,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    contactAddress: row.contact_address,
    upiId: row.upi_id,
    paymentQrCode: row.payment_qr_code,
    bankAccountName: row.bank_account_name || '',
    bankName: row.bank_name || '',
    bankAccountNumber: row.bank_account_number || '',
    bankIfscCode: row.bank_ifsc_code || '',
    bankBranch: row.bank_branch || '',
    paymentInstructions: row.payment_instructions,
    deliveryCharge: Number(row.delivery_charge) || 0,
    socialLinks: row.social_links || defaultSettings.socialLinks,
  };
};

// Convert data URL (base64) to Blob and upload to Supabase Storage
const uploadDataUrlIfNeeded = async (bucket, value, filePrefix = 'file') => {
  if (!value || !value.startsWith('data:')) return value;

  const [meta, base64] = value.split(',');
  const mimeMatch = meta.match(/data:(.*?);base64/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
  const ext = mimeType.split('/')[1]?.replace('svg+xml', 'svg') || 'png';

  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i += 1) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const blob = new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
  const filePath = `${filePrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(filePath, blob, {
    contentType: mimeType,
    upsert: false,
  });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
};

const invokeOrderEmail = async (payload) => {
  try {
    await supabase.functions.invoke('send-order-email', { body: payload });
  } catch {
    // Email notification failure should not block order state transitions
  }
};

export const supabaseDataService = {
  // Books
  async fetchBooks() {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('archived', false)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapBookFromDb);
  },

  async createBook(bookInput) {
    const coverImageUrl = await uploadDataUrlIfNeeded(
      'book-covers',
      bookInput.coverImage,
      'cover'
    );
    const payload = mapBookToDb({ ...bookInput, coverImage: coverImageUrl });
    const { data, error } = await supabase
      .from('books')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return mapBookFromDb(data);
  },

  async updateBook(id, updates) {
    const coverImageUrl = await uploadDataUrlIfNeeded(
      'book-covers',
      updates.coverImage,
      'cover'
    );
    const payload = mapBookToDb({ ...updates, coverImage: coverImageUrl });
    const { data, error } = await supabase
      .from('books')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return mapBookFromDb(data);
  },

  async togglePublish(id, currentPublished) {
    const { data, error } = await supabase
      .from('books')
      .update({ published: !currentPublished })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return mapBookFromDb(data);
  },

  async deleteOrArchiveBook(id, mode = 'archive') {
    if (mode === 'archive') {
      const { error } = await supabase
        .from('books')
        .update({ archived: true, published: false, available: false })
        .eq('id', id);
      if (error) throw error;
      return { action: 'archived' };
    }

    const { error } = await supabase.from('books').delete().eq('id', id);
    if (error) throw error;
    return { action: 'deleted' };
  },

  // Categories
  async fetchCategories() {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async addCategory({ name, description }) {
    const trimmed = name.trim();
    const slug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const { data, error } = await supabase
      .from('categories')
      .insert({ name: trimmed, slug, description: description?.trim() || '' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateCategory(id, oldName, { name, description }) {
    const trimmed = name.trim();
    const slug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const { data, error } = await supabase
      .from('categories')
      .update({ name: trimmed, slug, description: description?.trim() || '' })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;

    if (oldName && oldName !== trimmed) {
      await supabase
        .from('books')
        .update({ category: trimmed })
        .eq('category', oldName);
    }
    return data;
  },

  async deleteCategory(id, catName) {
    const { count } = await supabase
      .from('books')
      .select('id', { count: 'exact', head: true })
      .eq('category', catName)
      .eq('archived', false);

    if (count && count > 0) {
      throw new Error(
        `Cannot delete "${catName}" because ${count} book(s) are currently assigned to it.`
      );
    }

    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
    return true;
  },

  // Orders
  async fetchOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapOrderFromDb);
  },

  async submitOrder({ customer, items, payment }, settings) {
    const screenshotUrl = await uploadDataUrlIfNeeded(
      'payment-proofs',
      payment.screenshotUrl,
      'proof'
    );

    const rpcItems = items.map((item) => ({
      bookId: item.id,
      quantity: item.quantity,
    }));

    const { data, error } = await supabase.rpc('submit_book_order', {
      p_customer: customer,
      p_items: rpcItems,
      p_payment: {
        transactionRef: payment.transactionRef.trim(),
        screenshotUrl,
        screenshotName: payment.screenshotName || 'payment-proof.png',
      },
    });

    if (error) throw error;

    const orderResult = {
      id: data.id,
      orderReference: data.orderReference,
      createdAt: data.createdAt,
      customer,
      items: items.map((i) => ({
        bookId: i.id,
        title: i.title,
        author: i.author,
        unitPrice: i.price,
        quantity: i.quantity,
        coverImage: i.coverImage,
      })),
      subtotal: Number(data.subtotal),
      deliveryCharge: Number(data.deliveryCharge),
      totalAmount: Number(data.totalAmount),
      payment: {
        transactionRef: payment.transactionRef.trim(),
        screenshotUrl,
        screenshotName: payment.screenshotName || 'payment-proof.png',
        status: 'Pending Verification',
      },
      orderStatus: 'Pending Verification',
      rejectionReason: '',
    };

    // Trigger New Order notification email to Admin
    invokeOrderEmail({
      type: 'new_order',
      orderReference: orderResult.orderReference,
      customerName: customer.fullName,
      customerEmail: customer.email,
      customerPhone: customer.mobile,
      totalAmount: orderResult.totalAmount,
      items: orderResult.items,
      organisationName: settings?.organisationName,
      contactEmail: settings?.contactEmail,
      contactPhone: settings?.contactPhone,
    });

    return orderResult;
  },

  async updatePaymentStatus(orderId, paymentStatus) {
    const { data, error } = await supabase
      .from('orders')
      .update({ payment_status: paymentStatus })
      .eq('id', orderId)
      .select('*, order_items(*)')
      .single();
    if (error) throw error;
    return mapOrderFromDb(data);
  },

  async acceptOrder(order, settings) {
    if (order.payment?.status !== 'Verified') {
      throw new Error(
        'Payment must be marked Verified before accepting this order.'
      );
    }
    const { data, error } = await supabase
      .from('orders')
      .update({ order_status: 'Accepted', rejection_reason: '' })
      .eq('id', order.id)
      .select('*, order_items(*)')
      .single();
    if (error) throw error;

    const mapped = mapOrderFromDb(data);
    invokeOrderEmail({
      type: 'order_accepted',
      orderReference: mapped.orderReference,
      customerName: mapped.customer.fullName,
      customerEmail: mapped.customer.email,
      totalAmount: mapped.totalAmount,
      organisationName: settings?.organisationName,
      contactEmail: settings?.contactEmail,
      contactPhone: settings?.contactPhone,
    });
    return mapped;
  },

  async rejectOrder(order, reason, settings) {
    const trimmed = (reason || '').trim();
    if (!trimmed) {
      throw new Error('Please provide a rejection reason.');
    }
    const nextPaymentStatus =
      order.payment?.status === 'Pending Verification'
        ? 'Rejected'
        : order.payment?.status;

    const { data, error } = await supabase
      .from('orders')
      .update({
        order_status: 'Rejected',
        rejection_reason: trimmed,
        payment_status: nextPaymentStatus,
      })
      .eq('id', order.id)
      .select('*, order_items(*)')
      .single();
    if (error) throw error;

    const mapped = mapOrderFromDb(data);
    invokeOrderEmail({
      type: 'order_rejected',
      orderReference: mapped.orderReference,
      customerName: mapped.customer.fullName,
      customerEmail: mapped.customer.email,
      totalAmount: mapped.totalAmount,
      rejectionReason: trimmed,
      organisationName: settings?.organisationName,
      contactEmail: settings?.contactEmail,
      contactPhone: settings?.contactPhone,
    });
    return mapped;
  },

  async cleanupOldOrders(daysOld, deleteOrderRecords = false) {
    const cutoff = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000).toISOString();

    const { data: oldOrders, error: fetchError } = await supabase
      .from('orders')
      .select('id, payment_screenshot_url, order_status')
      .lt('created_at', cutoff)
      .in('order_status', ['Accepted', 'Rejected']);

    if (fetchError) throw fetchError;
    if (!oldOrders || oldOrders.length === 0) {
      return { cleanedCount: 0, filesRemoved: 0 };
    }

    // Extract storage paths from public URLs for payment-proofs bucket
    const filePaths = oldOrders
      .map((o) => o.payment_screenshot_url || '')
      .filter((url) => url.includes('/payment-proofs/'))
      .map((url) => url.split('/payment-proofs/')[1]?.split('?')[0])
      .filter(Boolean);

    if (filePaths.length > 0) {
      await supabase.storage.from('payment-proofs').remove(filePaths);
    }

    const ids = oldOrders.map((o) => o.id);
    if (deleteOrderRecords) {
      const { error: delError } = await supabase
        .from('orders')
        .delete()
        .in('id', ids);
      if (delError) throw delError;
    } else {
      const { error: updError } = await supabase
        .from('orders')
        .update({ payment_screenshot_url: '/assets/sample-payment-proof.svg' })
        .in('id', ids);
      if (updError) throw updError;
    }

    // Also clean up old site_visits rows older than daysOld to save database space
    await supabase.from('site_visits').delete().lt('created_at', cutoff);

    return { cleanedCount: ids.length, filesRemoved: filePaths.length };
  },

  async deleteOrder(order) {
    const url = order?.payment?.screenshotUrl || '';
    if (url.includes('/payment-proofs/')) {
      const path = url.split('/payment-proofs/')[1]?.split('?')[0];
      if (path) {
        await supabase.storage.from('payment-proofs').remove([path]);
      }
    }
    const { error } = await supabase.from('orders').delete().eq('id', order.id);
    if (error) throw error;
    return true;
  },

  // Settings
  async fetchSettings() {
    const { data, error } = await supabase
      .from('website_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    if (error) throw error;
    return mapSettingsFromDb(data);
  },

  async saveSettings(newSettings) {
    const logoUrl = await uploadDataUrlIfNeeded(
      'site-assets',
      newSettings.logoUrl,
      'logo'
    );
    const paymentQrCode = await uploadDataUrlIfNeeded(
      'site-assets',
      newSettings.paymentQrCode,
      'upi-qr'
    );

    const payload = {
      id: 1,
      organisation_name: newSettings.organisationName,
      organisation_subtitle: newSettings.organisationSubtitle,
      logo_url: logoUrl || '',
      about_content: newSettings.aboutContent,
      mission_statement: newSettings.missionStatement,
      vision_statement: newSettings.visionStatement,
      contact_email: newSettings.contactEmail,
      contact_phone: newSettings.contactPhone,
      contact_address: newSettings.contactAddress,
      upi_id: newSettings.upiId,
      payment_qr_code: paymentQrCode,
      bank_account_name: newSettings.bankAccountName || '',
      bank_name: newSettings.bankName || '',
      bank_account_number: newSettings.bankAccountNumber || '',
      bank_ifsc_code: newSettings.bankIfscCode || '',
      bank_branch: newSettings.bankBranch || '',
      payment_instructions: newSettings.paymentInstructions,
      delivery_charge: Math.max(0, Number(newSettings.deliveryCharge) || 0),
      social_links: newSettings.socialLinks || {},
    };

    const { data, error } = await supabase
      .from('website_settings')
      .upsert(payload)
      .select()
      .single();
    if (error) throw error;
    return mapSettingsFromDb(data);
  },

  // Contact Messages
  async submitContactMessage({ name, email, subject, message }) {
    const { error } = await supabase.from('contact_messages').insert({
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });
    if (error) throw error;
  },

  // Auth & Admin Profile
  async getCurrentAdminSession() {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) return null;

    const { data: profile } = await supabase
      .from('admin_users')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle();

    if (!profile) return null;
    return { session, profile };
  },

  async loginAdmin(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    const { data: profile, error: profileError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      throw new Error(
        'This account is not registered in admin_users. Run 05_create_admin_user.sql in Supabase.'
      );
    }

    return profile;
  },

  async logoutAdmin() {
    await supabase.auth.signOut();
  },

  async updateAdminProfile(userId, updates) {
    const { data, error } = await supabase
      .from('admin_users')
      .update({
        name: updates.name?.trim(),
        phone: updates.phone?.trim() || '',
        role: updates.role?.trim(),
        bio: updates.bio?.trim() || '',
      })
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async changeAdminPassword(newPassword) {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },
};
