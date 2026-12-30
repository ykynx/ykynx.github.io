-- Personal Universe — Supabase schema, security policies, analytics and monitoring.
-- Run this whole file once in Supabase → SQL Editor.
-- It creates no administrator account. Create the owner in Authentication → Users,
-- keep public sign-ups disabled, and sign in at /admin/login.

create extension if not exists pgcrypto;
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- ─────────────────────────────────────────────────────────────
-- Content
-- ─────────────────────────────────────────────────────────────

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, data)
values (
  1,
  $json${
    "ownerName": "Your Name",
    "siteTitle": "Personal Universe",
    "siteUrl": "https://ykynx.github.io",
    "metaDescription": "A personal digital universe: selected work, experiments, writing and a living portrait, written and shaped by its owner.",
    "heroEyebrow": "Personal digital universe",
    "heroDescriptor": "A living archive of work, experiments and ideas.",
    "exploreLabel": "Explore",
    "contactLabel": "Contact",
    "aboutIntro": "",
    "bio": "",
    "philosophy": "",
    "interests": [],
    "skills": [],
    "milestones": [],
    "contactHeading": "Start a conversation",
    "contactBlurb": "",
    "contactEmail": "",
    "footerNote": "",
    "sections": { "about": true, "projects": true, "creative": true, "journal": true, "contact": true }
  }$json$::jsonb
)
on conflict (id) do nothing;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  status text not null default '',
  technologies jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  external_links jsonb not null default '[]'::jsonb,
  category text not null default '',
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.projects (slug, name, description, status, technologies, images, external_links, category, featured, published, sort_order)
values ('desktop-pet', 'Desktop Pet', '', '', '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, '', true, true, 0)
on conflict (slug) do nothing;

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default '',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null default 'custom',
  label text not null,
  url text not null,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.social_links (platform, label, url, visible, sort_order)
select v.platform, v.label, v.url, true, v.sort_order
from (values
  ('github', 'GitHub', 'https://github.com/ykynx', 0),
  ('youtube', 'YouTube', 'https://www.youtube.com/@xvyaz', 1),
  ('twitch', 'Twitch', 'https://www.twitch.tv/y7kace', 2),
  ('instagram', 'Instagram', 'https://www.instagram.com/7.yazzz/', 3),
  ('discord', 'Discord', 'https://discord.gg/9JwmfhtdpB', 4),
  ('tiktok', 'TikTok', 'https://www.tiktok.com/@7.yazzz', 5)
) as v(platform, label, url, sort_order)
where not exists (select 1 from public.social_links);

create table if not exists public.journal_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_image text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.creative_works (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  image text not null default '',
  link text not null default '',
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  public_url text not null,
  original_name text not null default '',
  mime_type text not null default '',
  size bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.content_backups (
  id uuid primary key default gen_random_uuid(),
  note text not null default '',
  payload jsonb not null,
  size_bytes bigint not null default 0,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Analytics, performance, monitoring
-- ─────────────────────────────────────────────────────────────

create table if not exists public.analytics_sessions (
  id text primary key,
  visitor_id text not null,
  started_at timestamptz not null default now(),
  entry_path text not null default '/',
  referrer text not null default '',
  referrer_host text not null default '',
  source text not null default 'Direct',
  device_type text not null default 'Unknown',
  browser text not null default 'Unknown',
  os text not null default 'Unknown',
  country text not null default '',
  region text not null default '',
  city text not null default ''
);

create table if not exists public.analytics_pageviews (
  id bigserial primary key,
  session_id text not null,
  visitor_id text not null,
  path text not null,
  referrer text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists analytics_pageviews_created_idx on public.analytics_pageviews (created_at);
create index if not exists analytics_pageviews_session_idx on public.analytics_pageviews (session_id);
create index if not exists analytics_sessions_started_idx on public.analytics_sessions (started_at);

create table if not exists public.web_vitals (
  id bigserial primary key,
  metric text not null,
  value double precision not null,
  rating text not null default '',
  path text not null default '/',
  session_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists web_vitals_created_idx on public.web_vitals (created_at);

create table if not exists public.uptime_samples (
  id bigserial primary key,
  checked_at timestamptz not null default now(),
  status text not null check (status in ('up', 'degraded', 'down')),
  response_time_ms integer not null default 0,
  source text not null default 'manual',
  details jsonb not null default '{}'::jsonb,
  error text not null default ''
);
create index if not exists uptime_samples_checked_idx on public.uptime_samples (checked_at);

create table if not exists public.error_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null default 'client',
  severity text not null default 'error',
  message text not null,
  stack text not null default '',
  route text not null default '',
  method text not null default '',
  status_code integer,
  digest text not null default '',
  resolved_at timestamptz,
  metadata jsonb not null default '{}'::jsonb
);
create index if not exists error_events_created_idx on public.error_events (created_at);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'system',
  severity text not null default 'info',
  title text not null,
  body text not null default '',
  link text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_created_idx on public.notifications (created_at);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid,
  admin_email text not null default '',
  action text not null,
  entity_type text not null default '',
  entity_id text,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activity_logs_created_idx on public.activity_logs (created_at);

create table if not exists public.login_events (
  id bigserial primary key,
  email text not null default '',
  success boolean not null default false,
  reason text not null default '',
  user_agent text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists login_events_created_idx on public.login_events (created_at);

-- ─────────────────────────────────────────────────────────────
-- Row-level security
-- ─────────────────────────────────────────────────────────────

alter table public.site_settings enable row level security;
alter table public.projects enable row level security;
alter table public.goals enable row level security;
alter table public.social_links enable row level security;
alter table public.journal_posts enable row level security;
alter table public.creative_works enable row level security;
alter table public.messages enable row level security;
alter table public.media enable row level security;
alter table public.content_backups enable row level security;
alter table public.analytics_sessions enable row level security;
alter table public.analytics_pageviews enable row level security;
alter table public.web_vitals enable row level security;
alter table public.uptime_samples enable row level security;
alter table public.error_events enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_logs enable row level security;
alter table public.login_events enable row level security;

-- Public reads
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings for select using (true);

drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read" on public.projects for select using (published = true);

drop policy if exists "goals_public_read" on public.goals;
create policy "goals_public_read" on public.goals for select using (published = true);

drop policy if exists "social_public_read" on public.social_links;
create policy "social_public_read" on public.social_links for select using (visible = true);

drop policy if exists "journal_public_read" on public.journal_posts;
create policy "journal_public_read" on public.journal_posts for select using (status = 'published');

drop policy if exists "creative_public_read" on public.creative_works;
create policy "creative_public_read" on public.creative_works for select using (visible = true);

-- Authenticated owner access
do $$
declare
  t text;
begin
  foreach t in array array[
    'site_settings', 'projects', 'goals', 'social_links', 'journal_posts',
    'creative_works', 'messages', 'media', 'content_backups', 'notifications',
    'activity_logs', 'login_events', 'error_events', 'analytics_sessions',
    'analytics_pageviews', 'web_vitals'
  ] loop
    execute format('drop policy if exists "admin_all_%s" on public.%I', t, t);
    execute format('create policy "admin_all_%s" on public.%I for all to authenticated using (true) with check (true)', t, t);
  end loop;
end $$;

drop policy if exists "uptime_admin_read" on public.uptime_samples;
create policy "uptime_admin_read" on public.uptime_samples for select to authenticated using (true);

-- Public contact form: insert only, never read
drop policy if exists "messages_public_insert" on public.messages;
create policy "messages_public_insert" on public.messages for insert to anon, authenticated
with check (
  char_length(name) between 1 and 120
  and char_length(email) between 3 and 254
  and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  and char_length(message) between 1 and 5000
);

-- Privacy-conscious analytics: the public site calls public.collect_pageview().
-- That function stores no IP address and accepts a coarse country header when
-- the hosting proxy provides one. Direct table inserts are not available to anon.

drop policy if exists "web_vitals_public_insert" on public.web_vitals;
create policy "web_vitals_public_insert" on public.web_vitals for insert to anon, authenticated
with check (metric in ('FCP', 'LCP', 'INP', 'CLS', 'TTFB') and char_length(path) <= 300);

drop policy if exists "error_events_public_insert" on public.error_events;
create policy "error_events_public_insert" on public.error_events for insert to anon, authenticated
with check (source = 'client' and char_length(message) between 1 and 4000);

drop policy if exists "login_events_public_insert" on public.login_events;
create policy "login_events_public_insert" on public.login_events for insert to anon, authenticated
with check (success = false or auth.uid() is not null);

-- Storage bucket for owner-uploaded images
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read" on storage.objects for select using (bucket_id = 'media');

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert" on storage.objects for insert to authenticated with check (bucket_id = 'media');

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update" on storage.objects for update to authenticated using (bucket_id = 'media');

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete" on storage.objects for delete to authenticated using (bucket_id = 'media');

-- ─────────────────────────────────────────────────────────────
-- Timestamps and notifications
-- ─────────────────────────────────────────────────────────────

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['projects', 'goals', 'social_links', 'journal_posts', 'creative_works'] loop
    execute format('drop trigger if exists touch_%s_updated_at on public.%I', t, t);
    execute format('create trigger touch_%s_updated_at before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

create or replace function public.notify_new_message()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (type, severity, title, body, link)
  values ('message', 'info', 'New message from ' || left(new.name, 80), left(new.message, 220), '/admin/content/messages');
  return new;
end;
$$;

drop trigger if exists on_message_created on public.messages;
create trigger on_message_created after insert on public.messages
for each row execute function public.notify_new_message();

create or replace function public.notify_new_error()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (type, severity, title, body, link)
  values (
    'error',
    case when new.severity in ('error', 'critical') then new.severity else 'warning' end,
    'Application error: ' || left(new.message, 90),
    left(coalesce(nullif(new.route, ''), 'Unknown route') || coalesce(' · ' || new.digest, ''), 220),
    '/admin/monitoring/errors'
  );
  return new;
end;
$$;

drop trigger if exists on_error_created on public.error_events;
create trigger on_error_created after insert on public.error_events
for each row execute function public.notify_new_error();

-- ─────────────────────────────────────────────────────────────
-- Public RPC: privacy-conscious pageview collection
-- ─────────────────────────────────────────────────────────────

create or replace function public.collect_pageview(
  p_session_id text,
  p_visitor_id text,
  p_path text,
  p_referrer text default '',
  p_source text default 'Direct',
  p_device text default 'Unknown',
  p_browser text default 'Unknown',
  p_os text default 'Unknown',
  p_timezone text default ''
)
returns void
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_headers jsonb := '{}'::jsonb;
  v_country text := '';
  v_region text := '';
  v_city text := '';
  v_path text := left(coalesce(nullif(p_path, ''), '/'), 300);
begin
  if p_session_id is null or p_visitor_id is null
     or char_length(p_session_id) not between 8 and 80
     or char_length(p_visitor_id) not between 8 and 80 then
    return;
  end if;

  begin
    v_headers := current_setting('request.headers', true)::jsonb;
  exception when others then
    v_headers := '{}'::jsonb;
  end;

  v_country := left(coalesce(
    nullif(v_headers->>'cf-ipcountry', ''),
    nullif(v_headers->>'x-vercel-ip-country', ''),
    nullif(v_headers->>'x-country-code', ''),
    ''
  ), 80);
  v_region := left(coalesce(
    nullif(v_headers->>'x-vercel-ip-country-region', ''),
    nullif(p_timezone, ''),
    ''
  ), 100);
  v_city := left(coalesce(nullif(v_headers->>'x-vercel-ip-city', ''), ''), 100);

  insert into public.analytics_sessions (
    id, visitor_id, entry_path, referrer, referrer_host, source,
    device_type, browser, os, country, region, city
  )
  values (
    p_session_id,
    p_visitor_id,
    v_path,
    left(coalesce(p_referrer, ''), 500),
    '',
    left(coalesce(nullif(p_source, ''), 'Direct'), 80),
    left(coalesce(nullif(p_device, ''), 'Unknown'), 30),
    left(coalesce(nullif(p_browser, ''), 'Unknown'), 40),
    left(coalesce(nullif(p_os, ''), 'Unknown'), 40),
    v_country,
    v_region,
    v_city
  )
  on conflict (id) do nothing;

  insert into public.analytics_pageviews (session_id, visitor_id, path, referrer)
  values (p_session_id, p_visitor_id, v_path, left(coalesce(p_referrer, ''), 500));

  -- Keep the public RPC bounded so a single browser cannot grow the table forever.
  delete from public.analytics_pageviews
  where session_id = p_session_id
    and id not in (
      select id from public.analytics_pageviews
      where session_id = p_session_id
      order by created_at desc
      limit 200
    );
end;
$$;

revoke all on function public.collect_pageview(text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.collect_pageview(text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Admin RPC: analytics summary
-- ─────────────────────────────────────────────────────────────

create or replace function public.admin_analytics_summary(p_days integer default 7)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 7), 365));
  v_from timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 7), 365)));
  v_to timestamptz := now();
  v_result jsonb;
begin
  if auth.uid() is null then
    raise exception 'not authorized';
  end if;

  select jsonb_build_object(
    'rangeDays', v_days,
    'from', floor(extract(epoch from v_from) * 1000)::bigint,
    'to', floor(extract(epoch from v_to) * 1000)::bigint,
    'generatedAt', floor(extract(epoch from now()) * 1000)::bigint,
    'totals', (
      select jsonb_build_object(
        'pageviews', count(*)::int,
        'visitors', count(distinct visitor_id)::int,
        'sessions', count(distinct session_id)::int
      )
      from public.analytics_pageviews
      where created_at >= v_from and created_at <= v_to
    ),
    'series', coalesce((
      with days as (
        select generate_series(
          (v_from at time zone 'UTC')::date,
          (v_to at time zone 'UTC')::date,
          interval '1 day'
        )::date as day
      ),
      daily as (
        select
          (created_at at time zone 'UTC')::date as day,
          count(*)::int as pageviews,
          count(distinct visitor_id)::int as visitors,
          count(distinct session_id)::int as sessions
        from public.analytics_pageviews
        where created_at >= v_from and created_at <= v_to
        group by 1
      )
      select jsonb_agg(jsonb_build_object(
        'date', to_char(days.day, 'YYYY-MM-DD'),
        'pageviews', coalesce(daily.pageviews, 0),
        'visitors', coalesce(daily.visitors, 0),
        'sessions', coalesce(daily.sessions, 0)
      ) order by days.day)
      from days left join daily on daily.day = days.day
    ), '[]'::jsonb),
    'topPages', coalesce((
      select jsonb_agg(jsonb_build_object('path', path, 'views', views, 'visitors', visitors) order by views desc, path)
      from (
        select path, count(*)::int as views, count(distinct visitor_id)::int as visitors
        from public.analytics_pageviews
        where created_at >= v_from and created_at <= v_to
        group by path
        order by views desc
        limit 8
      ) p
    ), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(jsonb_build_object('source', source, 'sessions', sessions, 'share', share) order by sessions desc, source)
      from (
        select
          coalesce(nullif(source, ''), 'Direct') as source,
          count(*)::int as sessions,
          round(100.0 * count(*) / greatest(sum(count(*)) over (), 1::bigint), 1)::double precision as share
        from public.analytics_sessions
        where started_at >= v_from and started_at <= v_to
        group by 1
      ) s
    ), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(jsonb_build_object('country', country, 'sessions', sessions, 'share', share) order by sessions desc, country)
      from (
        select
          coalesce(nullif(country, ''), 'Unknown') as country,
          count(*)::int as sessions,
          round(100.0 * count(*) / greatest(sum(count(*)) over (), 1::bigint), 1)::double precision as share
        from public.analytics_sessions
        where started_at >= v_from and started_at <= v_to
        group by 1
      ) c
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(jsonb_build_object('deviceType', device_type, 'sessions', sessions, 'share', share) order by sessions desc, device_type)
      from (
        select
          coalesce(nullif(device_type, ''), 'Unknown') as device_type,
          count(*)::int as sessions,
          round(100.0 * count(*) / greatest(sum(count(*)) over (), 1::bigint), 1)::double precision as share
        from public.analytics_sessions
        where started_at >= v_from and started_at <= v_to
        group by 1
      ) d
    ), '[]'::jsonb),
    'browsers', coalesce((
      select jsonb_agg(jsonb_build_object('browser', browser, 'sessions', sessions, 'share', share) order by sessions desc, browser)
      from (
        select
          coalesce(nullif(browser, ''), 'Unknown') as browser,
          count(*)::int as sessions,
          round(100.0 * count(*) / greatest(sum(count(*)) over (), 1::bigint), 1)::double precision as share
        from public.analytics_sessions
        where started_at >= v_from and started_at <= v_to
        group by 1
      ) b
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Admin RPC: realtime visitors
-- ─────────────────────────────────────────────────────────────

create or replace function public.admin_realtime()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_cutoff timestamptz := now() - interval '5 minutes';
  v_result jsonb;
begin
  if auth.uid() is null then
    raise exception 'not authorized';
  end if;

  with recent as (
    select
      p.session_id,
      max(p.visitor_id) as visitor_id,
      count(*)::int as pageviews,
      max(p.created_at) as last_seen_at
    from public.analytics_pageviews p
    where p.created_at >= v_cutoff
    group by p.session_id
  ),
  latest_path as (
    select distinct on (p.session_id) p.session_id, p.path
    from public.analytics_pageviews p
    where p.created_at >= v_cutoff
    order by p.session_id, p.created_at desc
  )
  select jsonb_build_object(
    'activeVisitors', (select count(distinct visitor_id)::int from recent),
    'activeSessions', (select count(*)::int from recent),
    'generatedAt', floor(extract(epoch from now()) * 1000)::bigint,
    'visitors', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.session_id,
        'path', coalesce(lp.path, s.entry_path, '/'),
        'source', coalesce(nullif(s.source, ''), 'Direct'),
        'deviceType', coalesce(nullif(s.device_type, ''), 'Unknown'),
        'browser', coalesce(nullif(s.browser, ''), 'Unknown'),
        'country', coalesce(nullif(s.country, ''), 'Unknown'),
        'lastSeenAt', floor(extract(epoch from r.last_seen_at) * 1000)::bigint,
        'startedAt', floor(extract(epoch from coalesce(s.started_at, r.last_seen_at)) * 1000)::bigint,
        'pageviews', r.pageviews
      ) order by r.last_seen_at desc)
      from recent r
      left join public.analytics_sessions s on s.id = r.session_id
      left join latest_path lp on lp.session_id = r.session_id
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Admin RPC: Web Vitals summary
-- ─────────────────────────────────────────────────────────────

create or replace function public.admin_vitals_summary(p_days integer default 7)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 7), 365));
  v_from timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 7), 365)));
  v_result jsonb;
begin
  if auth.uid() is null then
    raise exception 'not authorized';
  end if;

  with samples as (
    select * from public.web_vitals where created_at >= v_from
  ),
  agg as (
    select
      metric,
      round(percentile_cont(0.75) within group (order by value)::numeric, 3)::double precision as p75,
      count(*)::int as samples,
      count(*) filter (where rating = 'good')::int as good,
      count(*) filter (where rating = 'needs-improvement')::int as needs_improvement,
      count(*) filter (where rating = 'poor')::int as poor
    from samples
    group by metric
  )
  select jsonb_build_object(
    'rangeDays', v_days,
    'generatedAt', floor(extract(epoch from now()) * 1000)::bigint,
    'sampleCount', (select count(*)::int from samples),
    'metrics', coalesce((select jsonb_agg(jsonb_build_object(
      'metric', metric,
      'p75', p75,
      'samples', samples,
      'good', good,
      'needsImprovement', needs_improvement,
      'poor', poor
    ) order by metric) from agg), '[]'::jsonb),
    'recent', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', id,
        'metric', metric,
        'value', value,
        'rating', rating,
        'path', path,
        'createdAt', floor(extract(epoch from created_at) * 1000)::bigint
      ) order by created_at desc)
      from (select * from samples order by created_at desc limit 25) recent_rows
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Admin RPC: database and storage statistics
-- ─────────────────────────────────────────────────────────────

create or replace function public.admin_database_stats()
returns jsonb
language plpgsql
security definer
set search_path = public, storage, pg_catalog
as $$
declare
  v_result jsonb;
begin
  if auth.uid() is null then
    raise exception 'not authorized';
  end if;

  select jsonb_build_object(
    'generatedAt', floor(extract(epoch from now()) * 1000)::bigint,
    'databaseBytes', pg_database_size(current_database()),
    'connections', (select count(*)::int from pg_stat_activity where datname = current_database()),
    'maxConnections', current_setting('max_connections')::int,
    'serverVersion', current_setting('server_version'),
    'mediaBytes', coalesce((select sum(coalesce((metadata->>'size')::bigint, 0)) from storage.objects where bucket_id = 'media'), 0),
    'mediaObjects', (select count(*)::int from storage.objects where bucket_id = 'media'),
    'counts', jsonb_build_object(
      'site_settings', (select count(*)::int from public.site_settings),
      'projects', (select count(*)::int from public.projects),
      'goals', (select count(*)::int from public.goals),
      'social_links', (select count(*)::int from public.social_links),
      'journal_posts', (select count(*)::int from public.journal_posts),
      'creative_works', (select count(*)::int from public.creative_works),
      'messages', (select count(*)::int from public.messages),
      'media', (select count(*)::int from public.media),
      'content_backups', (select count(*)::int from public.content_backups),
      'analytics_sessions', (select count(*)::int from public.analytics_sessions),
      'analytics_pageviews', (select count(*)::int from public.analytics_pageviews),
      'web_vitals', (select count(*)::int from public.web_vitals),
      'uptime_samples', (select count(*)::int from public.uptime_samples),
      'error_events', (select count(*)::int from public.error_events),
      'activity_logs', (select count(*)::int from public.activity_logs),
      'notifications', (select count(*)::int from public.notifications)
    )
  ) into v_result;

  return v_result;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Uptime monitoring: two-phase pg_cron + pg_net → uptime_samples
--
-- pg_net only starts an HTTP request after the calling transaction commits,
-- so queueing and collecting must be separate transactions. The queue job runs
-- every five minutes; the collect job runs one minute later.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.uptime_requests (
  id bigint primary key,
  url text not null,
  source text not null default 'supabase-cron',
  requested_at timestamptz not null default now(),
  collected_at timestamptz
);
alter table public.uptime_requests enable row level security;
create index if not exists uptime_requests_pending_idx
  on public.uptime_requests (requested_at)
  where collected_at is null;

-- Queue a single HTTP GET. Returns immediately; the request is sent when the
-- transaction commits. Safe to call from the authenticated Control Center.
create or replace function public.queue_uptime_check(p_source text default 'supabase-cron')
returns bigint
language plpgsql
security definer
set search_path = public, net, pg_catalog
as $$
declare
  v_url text;
  v_request_id bigint;
begin
  select coalesce(nullif(data->>'siteUrl', ''), 'https://ykynx.github.io/')
    into v_url
    from public.site_settings where id = 1;

  v_url := rtrim(coalesce(nullif(v_url, ''), 'https://ykynx.github.io/'), '/') || '/';
  v_request_id := net.http_get(url := v_url, timeout_milliseconds := 6000);

  insert into public.uptime_requests (id, url, source)
  values (v_request_id, v_url, coalesce(nullif(p_source, ''), 'manual'));

  delete from public.uptime_requests
  where requested_at < now() - interval '30 days';

  return v_request_id;
end;
$$;

-- Read the pg_net response for a queued request and record one uptime sample.
-- Returns {"ready": false} while the response is still in flight, so the admin
-- UI can retry in a fresh transaction.
create or replace function public.collect_uptime_check(p_request_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public, net, pg_catalog
as $$
declare
  v_req public.uptime_requests%rowtype;
  v_resp record;
  v_found boolean := false;
  v_status text;
  v_elapsed_ms integer;
  v_error text := '';
  v_status_code integer;
  v_previous text;
  v_age_seconds double precision;
  v_sample_id bigint;
  v_checked_at timestamptz;
begin
  select * into v_req
    from public.uptime_requests
    where id = p_request_id
    for update;

  if not found then
    return jsonb_build_object('ready', false, 'error', 'Unknown uptime request');
  end if;

  if v_req.collected_at is not null then
    return jsonb_build_object('ready', true, 'alreadyCollected', true);
  end if;

  select r.status_code, r.timed_out, coalesce(r.error_msg, ''), r.created
    into v_resp
    from net._http_response r
    where r.id = p_request_id;

  if found then
    v_found := true;
    v_status_code := v_resp.status_code;
    v_error := v_resp.error_msg;
    v_checked_at := coalesce(v_resp.created, now());
    v_elapsed_ms := greatest(
      1,
      floor(extract(epoch from (coalesce(v_resp.created, now()) - v_req.requested_at)) * 1000)::int
    );
  else
    v_age_seconds := extract(epoch from (now() - v_req.requested_at));
    if v_age_seconds < 8 then
      return jsonb_build_object('ready', false);
    end if;
    v_checked_at := now();
    v_elapsed_ms := greatest(1, floor(v_age_seconds * 1000)::int);
    v_error := 'No response from pg_net within the check window';
  end if;

  if not v_found then
    v_status := 'down';
  elsif v_resp.timed_out then
    v_status := 'down';
    v_error := coalesce(nullif(v_error, ''), 'Request timed out');
  elsif v_status_code between 200 and 399 then
    v_status := case when v_elapsed_ms > 1500 then 'degraded' else 'up' end;
  else
    v_status := 'down';
    v_error := coalesce(
      nullif(v_error, ''),
      'HTTP ' || coalesce(v_status_code::text, 'error')
    );
  end if;

  select status into v_previous
    from public.uptime_samples
    order by checked_at desc
    limit 1;

  insert into public.uptime_samples (checked_at, status, response_time_ms, source, details, error)
  values (
    v_checked_at,
    v_status,
    v_elapsed_ms,
    v_req.source,
    jsonb_build_object('url', v_req.url, 'statusCode', v_status_code),
    coalesce(v_error, '')
  )
  returning id into v_sample_id;

  update public.uptime_requests set collected_at = now() where id = p_request_id;

  if v_status is distinct from v_previous and (v_previous is not null or v_status <> 'up') then
    insert into public.notifications (type, severity, title, body, link)
    values (
      'system',
      case when v_status = 'up' then 'success' when v_status = 'degraded' then 'warning' else 'error' end,
      case v_status
        when 'up' then 'Website is back online'
        when 'degraded' then 'Website response is degraded'
        else 'Website is unavailable'
      end,
      v_req.url || ' · ' || v_elapsed_ms::text || ' ms',
      '/admin/monitoring/uptime'
    );
  end if;

  return jsonb_build_object(
    'ready', true,
    'sampleId', v_sample_id,
    'status', v_status,
    'responseTimeMs', v_elapsed_ms,
    'checkedAt', floor(extract(epoch from v_checked_at) * 1000)::bigint
  );
end;
$$;

drop function if exists public.run_uptime_check();

-- ─────────────────────────────────────────────────────────────
-- Permissions for RPCs
-- ─────────────────────────────────────────────────────────────

revoke all on function public.admin_analytics_summary(integer) from public, anon;
revoke all on function public.admin_realtime() from public, anon;
revoke all on function public.admin_vitals_summary(integer) from public, anon;
revoke all on function public.admin_database_stats() from public, anon;
revoke all on function public.queue_uptime_check(text) from public, anon;
revoke all on function public.collect_uptime_check(bigint) from public, anon;

grant execute on function public.admin_analytics_summary(integer) to authenticated;
grant execute on function public.admin_realtime() to authenticated;
grant execute on function public.admin_vitals_summary(integer) to authenticated;
grant execute on function public.admin_database_stats() to authenticated;
grant execute on function public.queue_uptime_check(text) to authenticated;
grant execute on function public.collect_uptime_check(bigint) to authenticated;

-- Replace the original single-phase job if it exists, then schedule queue and
-- collect as two separate transactions.
do $$
begin
  perform cron.unschedule('personal-universe-uptime-check');
exception when others then
  null;
end;
$$;

select cron.schedule(
  'personal-universe-uptime-queue',
  '*/5 * * * *',
  'select public.queue_uptime_check();'
);

select cron.schedule(
  'personal-universe-uptime-collect',
  '1-59/5 * * * *',
  'select public.collect_uptime_check(id) from public.uptime_requests where collected_at is null order by requested_at limit 1;'
);
