-- ============================================================================
-- MANAVA VIKASA VEDIKA - Storage Buckets & Policies
-- Run this file THIRD in Supabase SQL Editor.
-- ============================================================================

-- Create buckets
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('book-covers', 'book-covers', TRUE),
  ('site-assets', 'site-assets', TRUE),
  ('payment-proofs', 'payment-proofs', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 1. Book Covers: Public read, Admin upload/update/delete
DROP POLICY IF EXISTS "Public read book covers" ON storage.objects;
CREATE POLICY "Public read book covers"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'book-covers');

DROP POLICY IF EXISTS "Admins manage book covers" ON storage.objects;
CREATE POLICY "Admins manage book covers"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'book-covers' AND public.is_admin())
  WITH CHECK (bucket_id = 'book-covers' AND public.is_admin());

-- 2. Site Assets (Logo, UPI QR): Public read, Admin upload/update/delete
DROP POLICY IF EXISTS "Public read site assets" ON storage.objects;
CREATE POLICY "Public read site assets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'site-assets');

DROP POLICY IF EXISTS "Admins manage site assets" ON storage.objects;
CREATE POLICY "Admins manage site assets"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'site-assets' AND public.is_admin())
  WITH CHECK (bucket_id = 'site-assets' AND public.is_admin());

-- 3. Payment Proofs: Customers can upload during checkout; Admins can view/delete
DROP POLICY IF EXISTS "Anyone can upload payment proof" ON storage.objects;
CREATE POLICY "Anyone can upload payment proof"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'payment-proofs');

DROP POLICY IF EXISTS "Public read payment proofs by URL" ON storage.objects;
CREATE POLICY "Public read payment proofs by URL"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'payment-proofs');

DROP POLICY IF EXISTS "Admins delete payment proofs" ON storage.objects;
CREATE POLICY "Admins delete payment proofs"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'payment-proofs' AND public.is_admin());
