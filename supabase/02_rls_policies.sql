-- ============================================================================
-- MANAVA VIKASA VEDIKA - Row Level Security (RLS) Policies
-- Run this file SECOND in Supabase SQL Editor.
-- ============================================================================

-- Grant schema and table access (RLS enforces row-level permissions)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.categories, public.books, public.website_settings TO anon;
GRANT INSERT ON public.contact_messages TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories, public.books, public.orders, public.order_items, public.website_settings, public.admin_users, public.contact_messages TO authenticated;

-- Helper function to check if the current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE id = auth.uid()
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 1. Categories Policies
DROP POLICY IF EXISTS "Public can read categories" ON public.categories;
CREATE POLICY "Public can read categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;
CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 2. Books Policies
DROP POLICY IF EXISTS "Public can read published books" ON public.books;
CREATE POLICY "Public can read published books"
  ON public.books FOR SELECT
  TO anon, authenticated
  USING (published = TRUE AND archived = FALSE);

DROP POLICY IF EXISTS "Admins can manage all books" ON public.books;
CREATE POLICY "Admins can manage all books"
  ON public.books FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. Orders & Order Items Policies
-- Public order submission goes through submit_book_order() RPC (SECURITY DEFINER).
-- Only Admins can list, inspect, verify, accept, or reject orders.
DROP POLICY IF EXISTS "Admins can manage orders" ON public.orders;
CREATE POLICY "Admins can manage orders"
  ON public.orders FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage order items" ON public.order_items;
CREATE POLICY "Admins can manage order items"
  ON public.order_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Allow anon and authenticated users to execute the atomic order submission RPC
GRANT EXECUTE ON FUNCTION public.submit_book_order(JSONB, JSONB, JSONB) TO anon, authenticated;

-- 4. Website Settings Policies
DROP POLICY IF EXISTS "Public can read website settings" ON public.website_settings;
CREATE POLICY "Public can read website settings"
  ON public.website_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can update website settings" ON public.website_settings;
CREATE POLICY "Admins can update website settings"
  ON public.website_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5. Admin Users Policies
DROP POLICY IF EXISTS "Admins can view own and admin profiles" ON public.admin_users;
CREATE POLICY "Admins can view own and admin profiles"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admins can update own profile" ON public.admin_users;
CREATE POLICY "Admins can update own profile"
  ON public.admin_users FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND public.is_admin())
  WITH CHECK (id = auth.uid() AND public.is_admin());

-- 6. Contact Messages Policies
DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public can submit contact messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins can view contact messages" ON public.contact_messages;
CREATE POLICY "Admins can view contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());
