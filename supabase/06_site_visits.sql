-- ============================================================================
-- MANAVA VIKASA VEDIKA - Live Website Visits & Hits Counter
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.site_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '/',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_visits_created_at ON public.site_visits(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_site_visits_session_id ON public.site_visits(session_id);

ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can record a visit" ON public.site_visits;
CREATE POLICY "Anyone can record a visit"
  ON public.site_visits FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Anyone can read visit stats" ON public.site_visits;
CREATE POLICY "Anyone can read visit stats"
  ON public.site_visits FOR SELECT
  TO anon, authenticated
  USING (TRUE);

GRANT SELECT, INSERT ON public.site_visits TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_site_visit_stats()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'todayVisits', (SELECT COUNT(DISTINCT session_id) FROM public.site_visits WHERE created_at >= date_trunc('day', NOW())),
    'todayHits', (SELECT COUNT(*) FROM public.site_visits WHERE created_at >= date_trunc('day', NOW())),
    'yesterdayVisits', (SELECT COUNT(DISTINCT session_id) FROM public.site_visits WHERE created_at >= date_trunc('day', NOW() - INTERVAL '1 day') AND created_at < date_trunc('day', NOW())),
    'yesterdayHits', (SELECT COUNT(*) FROM public.site_visits WHERE created_at >= date_trunc('day', NOW() - INTERVAL '1 day') AND created_at < date_trunc('day', NOW())),
    'sevenDayVisits', (SELECT COUNT(DISTINCT session_id) FROM public.site_visits WHERE created_at >= NOW() - INTERVAL '7 days'),
    'sevenDayHits', (SELECT COUNT(*) FROM public.site_visits WHERE created_at >= NOW() - INTERVAL '7 days')
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_site_visit_stats() TO anon, authenticated;
