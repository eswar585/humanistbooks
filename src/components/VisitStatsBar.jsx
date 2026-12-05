import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const SESSION_KEY = 'mvv_visit_session_id';
const LOCAL_STATS_KEY = 'mvv_local_visit_stats_v1';

const getSessionId = () => {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

export default function VisitStatsBar({ dark = false }) {
  const { pathname } = useLocation();
  const [stats, setStats] = useState({
    todayVisits: 1,
    todayHits: 1,
    yesterdayVisits: 0,
    yesterdayHits: 0,
    sevenDayVisits: 1,
    sevenDayHits: 1,
  });

  useEffect(() => {
    let active = true;
    const sessionId = getSessionId();

    const recordAndFetch = async () => {
      if (isSupabaseConfigured && supabase) {
        try {
          await supabase.from('site_visits').insert({
            session_id: sessionId,
            path: pathname,
          });
          const { data } = await supabase.rpc('get_site_visit_stats');
          if (active && data) {
            setStats(data);
          }
        } catch {
          // Ignore transient analytics errors
        }
        return;
      }

      // Local fallback when Supabase is not configured
      try {
        const raw = localStorage.getItem(LOCAL_STATS_KEY);
        const parsed = raw
          ? JSON.parse(raw)
          : { sessions: [], hits: 0 };
        if (!parsed.sessions.includes(sessionId)) {
          parsed.sessions.push(sessionId);
        }
        parsed.hits += 1;
        localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(parsed));
        if (active) {
          setStats({
            todayVisits: parsed.sessions.length,
            todayHits: parsed.hits,
            yesterdayVisits: 0,
            yesterdayHits: 0,
            sevenDayVisits: parsed.sessions.length,
            sevenDayHits: parsed.hits,
          });
        }
      } catch {
        // Ignore storage errors
      }
    };

    recordAndFetch();
    return () => {
      active = false;
    };
  }, [pathname]);

  const vsYesterdayUp = stats.todayVisits >= stats.yesterdayVisits;

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2.5 rounded-xl border px-3 py-1.5 text-xs ${
        dark
          ? 'border-ivory-100/15 bg-maroon-950/60 text-ivory-200'
          : 'border-ivory-300 bg-ivory-50 text-charcoal-700'
      }`}
    >
      <span className="inline-flex items-center gap-1.5 font-medium">
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Live</span>
      </span>

      <span>
        <strong className={dark ? 'text-white' : 'text-charcoal-900'}>
          {stats.todayVisits}
        </strong>{' '}
        visits
      </span>

      <span>
        <strong className={dark ? 'text-white' : 'text-charcoal-900'}>
          {stats.todayHits}
        </strong>{' '}
        hits
      </span>

      <span
        title={`Yesterday: ${stats.yesterdayVisits} visits, ${stats.yesterdayHits} hits`}
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
          dark
            ? 'border-ivory-100/20 bg-maroon-900/70 text-ivory-200'
            : 'border-ivory-300 bg-white text-charcoal-700'
        }`}
      >
        <span className={vsYesterdayUp ? 'text-emerald-500' : 'text-amber-500'}>
          {vsYesterdayUp ? '▲' : '▼'}
        </span>
        <span>Yesterday ({stats.yesterdayVisits})</span>
      </span>

      <span
        title={`Last 7 days: ${stats.sevenDayVisits} visits, ${stats.sevenDayHits} hits`}
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
          dark
            ? 'border-ivory-100/20 bg-maroon-900/70 text-ivory-200'
            : 'border-ivory-300 bg-white text-charcoal-700'
        }`}
      >
        <span className="text-emerald-500">▲</span>
        <span>7d ({stats.sevenDayVisits})</span>
      </span>
    </div>
  );
}
