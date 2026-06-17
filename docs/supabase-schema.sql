create table if not exists public.daily_digests (
  date text primary key,
  generated_at timestamptz not null,
  digest jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.review_decisions (
  id text primary key,
  item_type text not null,
  status text not null,
  reviewed_at timestamptz not null,
  decision jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.landing_analyses (
  id text primary key,
  created_at timestamptz not null,
  analysis jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.cron_runs (
  id uuid primary key default gen_random_uuid(),
  job text not null,
  status text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  detail jsonb not null default '{}'::jsonb
);

create table if not exists public.telemetry_events (
  id uuid primary key,
  name text not null,
  route text,
  created_at timestamptz not null default now(),
  properties jsonb not null default '{}'::jsonb
);

create index if not exists daily_digests_generated_at_idx on public.daily_digests (generated_at desc);
create index if not exists landing_analyses_created_at_idx on public.landing_analyses (created_at desc);
create index if not exists cron_runs_started_at_idx on public.cron_runs (started_at desc);
create index if not exists telemetry_events_created_at_idx on public.telemetry_events (created_at desc);
create index if not exists telemetry_events_name_idx on public.telemetry_events (name);
