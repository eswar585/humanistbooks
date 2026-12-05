-- ============================================================================
-- MANAVA VIKASA VEDIKA - Link Your First Admin User
-- 1. First create the user in Supabase Dashboard -> Authentication -> Users -> Add User
-- 2. Replace 'admin@mvvedika.org' below with that user's email and run this SQL.
-- ============================================================================

INSERT INTO public.admin_users (id, name, email, role)
SELECT
  id,
  'Store Administrator',
  email,
  'Publications & Store Administrator'
FROM auth.users
WHERE email = 'admin@mvvedika.org'
ON CONFLICT (id) DO UPDATE
SET email = EXCLUDED.email;
