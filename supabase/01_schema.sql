-- ============================================================================
-- MANAVA VIKASA VEDIKA - Phase 2 Supabase Database Schema
-- Run this file FIRST in Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY DEFAULT ('cat-' || substr(gen_random_uuid()::text, 1, 8)),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Books Table
CREATE TABLE IF NOT EXISTS public.books (
  id TEXT PRIMARY KEY DEFAULT ('book-' || substr(gen_random_uuid()::text, 1, 8)),
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  category TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  available BOOLEAN NOT NULL DEFAULT TRUE,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  recently_added BOOLEAN NOT NULL DEFAULT TRUE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  cover_image TEXT NOT NULL DEFAULT '/covers/foundations-humanist.svg',
  short_description TEXT DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  pages INTEGER DEFAULT 200,
  language TEXT DEFAULT 'English',
  isbn TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Orders Table (Strictly 3 order statuses: Pending Verification, Accepted, Rejected)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_mobile TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  door_number TEXT NOT NULL,
  street_area TEXT NOT NULL,
  village_city TEXT NOT NULL,
  mandal TEXT DEFAULT '',
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  pin_code TEXT NOT NULL,
  delivery_instructions TEXT DEFAULT '',
  subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
  delivery_charge NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (delivery_charge >= 0),
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  transaction_ref TEXT NOT NULL,
  payment_screenshot_url TEXT NOT NULL,
  payment_screenshot_name TEXT DEFAULT 'payment-proof.png',
  payment_status TEXT NOT NULL DEFAULT 'Pending Verification'
    CHECK (payment_status IN ('Pending Verification', 'Verified', 'Rejected')),
  order_status TEXT NOT NULL DEFAULT 'Pending Verification'
    CHECK (order_status IN ('Pending Verification', 'Accepted', 'Rejected')),
  rejection_reason TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Order Items Table (Stores historical snapshot so deleting/archiving books never breaks past orders)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  book_id TEXT REFERENCES public.books(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT '',
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  cover_image TEXT DEFAULT ''
);

-- 5. Website Settings (Single-row configuration table)
CREATE TABLE IF NOT EXISTS public.website_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  organisation_name TEXT NOT NULL DEFAULT 'MANAVA VIKASA VEDIKA',
  organisation_subtitle TEXT NOT NULL DEFAULT 'Centre for Humanist Literature & Knowledge',
  logo_url TEXT DEFAULT '',
  about_content TEXT NOT NULL DEFAULT '',
  mission_statement TEXT NOT NULL DEFAULT '',
  vision_statement TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT 'contact@manavavikasavedika.org',
  contact_phone TEXT NOT NULL DEFAULT '+91 98480 12345',
  contact_address TEXT NOT NULL DEFAULT '',
  upi_id TEXT NOT NULL DEFAULT 'manavavikasa.books@sbi',
  payment_qr_code TEXT NOT NULL DEFAULT '/assets/sample-upi-qr.svg',
  bank_account_name TEXT NOT NULL DEFAULT 'MANAVA VIKASA VEDIKA',
  bank_name TEXT NOT NULL DEFAULT '',
  bank_account_number TEXT NOT NULL DEFAULT '',
  bank_ifsc_code TEXT NOT NULL DEFAULT '',
  bank_branch TEXT NOT NULL DEFAULT '',
  payment_instructions TEXT NOT NULL DEFAULT '',
  delivery_charge NUMERIC(10, 2) NOT NULL DEFAULT 50 CHECK (delivery_charge >= 0),
  social_links JSONB NOT NULL DEFAULT '{"facebook":"","instagram":"","youtube":""}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Admin Users Profile Table (Linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'Publications & Store Administrator',
  bio TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Contact Messages Table
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful Indexes
CREATE INDEX IF NOT EXISTS idx_books_published_archived ON public.books(published, archived);
CREATE INDEX IF NOT EXISTS idx_books_category ON public.books(category);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);

-- Updated-At Trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_books_updated_at ON public.books;
CREATE TRIGGER trg_books_updated_at
  BEFORE UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_website_settings_updated_at ON public.website_settings;
CREATE TRIGGER trg_website_settings_updated_at
  BEFORE UPDATE ON public.website_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Atomic Book Availability Sync when stock hits 0
CREATE OR REPLACE FUNCTION public.sync_book_stock_availability()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.stock <= 0 THEN
    NEW.stock := 0;
    NEW.available := FALSE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_books_stock_sync ON public.books;
CREATE TRIGGER trg_books_stock_sync
  BEFORE INSERT OR UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.sync_book_stock_availability();

-- Atomic Order Submission RPC (creates order, items, and decrements stock safely)
CREATE OR REPLACE FUNCTION public.submit_book_order(
  p_customer JSONB,
  p_items JSONB,
  p_payment JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_order_ref TEXT;
  v_subtotal NUMERIC(10, 2) := 0;
  v_delivery NUMERIC(10, 2) := 0;
  v_total NUMERIC(10, 2) := 0;
  v_item JSONB;
  v_book RECORD;
  v_qty INTEGER;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one book.';
  END IF;

  -- Fetch configured delivery charge
  SELECT COALESCE(delivery_charge, 0) INTO v_delivery
  FROM public.website_settings
  WHERE id = 1;

  -- Validate stock and calculate subtotal server-side
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::INTEGER;
    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid book quantity.';
    END IF;

    SELECT * INTO v_book
    FROM public.books
    WHERE id = (v_item->>'bookId')
      AND published = TRUE
      AND archived = FALSE
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Book % is no longer available.', (v_item->>'bookId');
    END IF;

    IF NOT v_book.available OR v_book.stock < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for "%". Available: %.', v_book.title, v_book.stock;
    END IF;

    v_subtotal := v_subtotal + (v_book.price * v_qty);
  END LOOP;

  v_total := v_subtotal + v_delivery;
  v_order_ref := 'HB-' || to_char(NOW(), 'YYYY') || '-' || LPAD((floor(random() * 900000 + 100000))::TEXT, 6, '0');

  INSERT INTO public.orders (
    order_reference,
    customer_name,
    customer_mobile,
    customer_email,
    door_number,
    street_area,
    village_city,
    mandal,
    district,
    state,
    pin_code,
    delivery_instructions,
    subtotal,
    delivery_charge,
    total_amount,
    transaction_ref,
    payment_screenshot_url,
    payment_screenshot_name,
    payment_status,
    order_status
  ) VALUES (
    v_order_ref,
    p_customer->>'fullName',
    p_customer->>'mobile',
    p_customer->>'email',
    p_customer->>'doorNumber',
    p_customer->>'streetArea',
    p_customer->>'villageCity',
    COALESCE(p_customer->>'mandal', ''),
    p_customer->>'district',
    p_customer->>'state',
    p_customer->>'pinCode',
    COALESCE(p_customer->>'deliveryInstructions', ''),
    v_subtotal,
    v_delivery,
    v_total,
    p_payment->>'transactionRef',
    p_payment->>'screenshotUrl',
    COALESCE(p_payment->>'screenshotName', 'payment-proof.png'),
    'Pending Verification',
    'Pending Verification'
  )
  RETURNING id INTO v_order_id;

  -- Insert order items & decrement stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::INTEGER;
    SELECT * INTO v_book FROM public.books WHERE id = (v_item->>'bookId');

    INSERT INTO public.order_items (
      order_id, book_id, title, author, unit_price, quantity, cover_image
    ) VALUES (
      v_order_id, v_book.id, v_book.title, v_book.author, v_book.price, v_qty, v_book.cover_image
    );

    UPDATE public.books
    SET stock = GREATEST(0, stock - v_qty),
        available = CASE WHEN GREATEST(0, stock - v_qty) = 0 THEN FALSE ELSE available END
    WHERE id = v_book.id;
  END LOOP;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'orderReference', v_order_ref,
    'subtotal', v_subtotal,
    'deliveryCharge', v_delivery,
    'totalAmount', v_total,
    'orderStatus', 'Pending Verification',
    'paymentStatus', 'Pending Verification',
    'createdAt', NOW()
  );
END;
$$;
