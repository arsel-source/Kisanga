-- Studio Protocol database. Run once in the Supabase SQL editor, then run seed-lessons.sql.
-- Row Level Security is ON for every table: the browser (anon key + user token) can only touch its own rows.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  plan text check (plan in ('essential','professional','studio')),
  status text,                       -- Stripe subscription status: active, trialing, past_due, canceled...
  current_period_end timestamptz,
  stripe_customer_id text unique,
  trial_ends_at timestamptz,         -- set once by start_trial()
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
-- Users may READ their own profile. Only the server (service role) writes plan/status, never the browser.
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select using (auth.uid() = id);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Plan in force for a user: the paid plan while the subscription is active (3 days grace after period end),
-- 'essential' during the one-time 7-day trial, otherwise 'free'.
create or replace function public.effective_plan(p_user uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select p.plan from public.profiles p
      where p.id = p_user and p.plan is not null and p.status in ('active','trialing')
        and (p.current_period_end is null or p.current_period_end > now() - interval '3 days')),
    (select 'essential' from public.profiles p where p.id = p_user and p.trial_ends_at > now()),
    'free');
$$;
revoke all on function public.effective_plan(uuid) from public, anon, authenticated;
grant execute on function public.effective_plan(uuid) to service_role;

create or replace function public.is_entitled() returns boolean
language sql stable security definer set search_path = public as $$
  select public.effective_plan(auth.uid()) <> 'free';
$$;
grant execute on function public.is_entitled() to authenticated;

-- What the browser shows: plan, whether lessons are unlocked, trial state.
create or replace function public.my_status() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'plan', public.effective_plan(auth.uid()),
    'entitled', public.effective_plan(auth.uid()) <> 'free',
    'trial_ends_at', (select trial_ends_at from public.profiles where id = auth.uid()),
    'status', (select status from public.profiles where id = auth.uid()),
    'period_end', (select current_period_end from public.profiles where id = auth.uid()));
$$;
grant execute on function public.my_status() to authenticated;

-- One free 7-day trial per account. Returns false if already used or already subscribed.
create or replace function public.start_trial() returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.profiles set trial_ends_at = now() + interval '7 days'
   where id = auth.uid() and trial_ends_at is null and plan is null;
  get diagnostics n = row_count;
  return n > 0;
end $$;
grant execute on function public.start_trial() to authenticated;

-- Paid lesson text. Lesson 1 of each course is public and ships in the site; lessons 2+ live here.
create table if not exists public.lessons (
  course int not null,
  lesson_no int not null,
  title text,
  body text not null,
  primary key (course, lesson_no)
);
alter table public.lessons enable row level security;
drop policy if exists "entitled read lessons" on public.lessons;
create policy "entitled read lessons" on public.lessons for select using (public.is_entitled());

-- Saved equipment, projects and progress, one row per user.
create table if not exists public.user_state (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz default now()
);
alter table public.user_state enable row level security;
drop policy if exists "own state" on public.user_state;
create policy "own state" on public.user_state for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Daily AI usage counter, written only by the server.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users on delete cascade,
  day date not null default current_date,
  units int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;   -- no policies: browser cannot read or write

-- Atomically add p_cost units for today; returns false (and changes nothing) if it would pass p_limit.
create or replace function public.bump_ai_usage(p_user uuid, p_cost int, p_limit int) returns boolean
language plpgsql security definer set search_path = public as $$
declare used int;
begin
  insert into public.ai_usage (user_id, day, units) values (p_user, current_date, 0) on conflict do nothing;
  update public.ai_usage set units = units + p_cost
   where user_id = p_user and day = current_date and units + p_cost <= p_limit
   returning units into used;
  return used is not null;
end $$;
revoke all on function public.bump_ai_usage(uuid, int, int) from public, anon, authenticated;
grant execute on function public.bump_ai_usage(uuid, int, int) to service_role;
