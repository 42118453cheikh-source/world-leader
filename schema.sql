-- WORLD LEADER Alpha 0.1
-- Run this script in the Supabase SQL Editor of a NEW project.
-- Never put a service_role key in the browser.

create extension if not exists pgcrypto;

create table if not exists public.countries (
  iso2 text primary key,
  iso3 text unique not null,
  name_ar text not null,
  capital_ar text,
  government_type text not null default 'غير محدد',
  currency text,
  population bigint,
  area_km2 numeric,
  gdp_usd numeric,
  data_year integer,
  created_at timestamptz not null default now()
);

create table if not exists public.game_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  country_iso2 text not null references public.countries(iso2),
  current_year integer not null default 2026,
  current_month integer not null default 1 check (current_month between 1 and 12),
  title text not null default 'حكمي الجديد',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_state (
  save_id uuid primary key references public.game_saves(id) on delete cascade,
  approval numeric not null default 62 check (approval between 0 and 100),
  stability numeric not null default 74 check (stability between 0 and 100),
  unemployment numeric not null default 10.2,
  inflation numeric not null default 4.1,
  treasury numeric not null default 1250000000,
  gdp numeric not null default 10500000000,
  state_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.game_turns (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.game_saves(id) on delete cascade,
  year integer not null,
  month integer not null check (month between 1 and 12),
  report jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(save_id, year, month)
);

create table if not exists public.decision_logs (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.game_saves(id) on delete cascade,
  turn_year integer not null,
  turn_month integer not null,
  decision_type text not null,
  title text not null,
  payload jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_game_saves_user on public.game_saves(user_id);
create index if not exists idx_game_turns_save on public.game_turns(save_id, year, month);
create index if not exists idx_decision_logs_save on public.decision_logs(save_id, created_at desc);

alter table public.countries enable row level security;
alter table public.game_saves enable row level security;
alter table public.game_state enable row level security;
alter table public.game_turns enable row level security;
alter table public.decision_logs enable row level security;

-- Country data is public and read-only to browser clients.
drop policy if exists "Countries are readable" on public.countries;
create policy "Countries are readable" on public.countries
for select to anon, authenticated using (true);

-- A player can access only their own saved games and child records.
drop policy if exists "Owners manage their saves" on public.game_saves;
create policy "Owners manage their saves" on public.game_saves
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Owners manage their game state" on public.game_state;
create policy "Owners manage their game state" on public.game_state
for all to authenticated
using (exists (select 1 from public.game_saves s where s.id = save_id and s.user_id = auth.uid()))
with check (exists (select 1 from public.game_saves s where s.id = save_id and s.user_id = auth.uid()));

drop policy if exists "Owners manage their turns" on public.game_turns;
create policy "Owners manage their turns" on public.game_turns
for all to authenticated
using (exists (select 1 from public.game_saves s where s.id = save_id and s.user_id = auth.uid()))
with check (exists (select 1 from public.game_saves s where s.id = save_id and s.user_id = auth.uid()));

drop policy if exists "Owners manage their decisions" on public.decision_logs;
create policy "Owners manage their decisions" on public.decision_logs
for all to authenticated
using (exists (select 1 from public.game_saves s where s.id = save_id and s.user_id = auth.uid()))
with check (exists (select 1 from public.game_saves s where s.id = save_id and s.user_id = auth.uid()));

-- Seed a small starter set for UI smoke testing only.
-- Replace/extend with a verified global country dataset before public release.
insert into public.countries
(iso2, iso3, name_ar, capital_ar, government_type, currency, population, area_km2, data_year)
values
('MR','MRT','موريتانيا','نواكشوط','جمهورية إسلامية؛ نظام رئاسي','الأوقية الموريتانية',4900000,1030700,2026),
('FR','FRA','فرنسا','باريس','جمهورية شبه رئاسية','اليورو',68000000,643801,2026),
('US','USA','الولايات المتحدة','واشنطن العاصمة','جمهورية رئاسية اتحادية','الدولار الأمريكي',340000000,9833517,2026),
('CN','CHN','الصين','بكين','جمهورية اشتراكية ذات حزب واحد','اليوان',1400000000,9596961,2026),
('GB','GBR','المملكة المتحدة','لندن','ملكية دستورية برلمانية','الجنيه الإسترليني',68000000,243610,2026),
('SA','SAU','المملكة العربية السعودية','الرياض','ملكية','الريال السعودي',35000000,2149690,2026),
('BR','BRA','البرازيل','برازيليا','جمهورية اتحادية رئاسية','الريال البرازيلي',212000000,8515767,2026),
('JP','JPN','اليابان','طوكيو','ملكية دستورية برلمانية','الين',123000000,377975,2026)
on conflict (iso2) do nothing;
