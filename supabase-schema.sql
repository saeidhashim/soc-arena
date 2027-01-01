-- SOC Arena — schema, row-level security and triggers.
-- Run this in the Supabase SQL editor once, on a fresh project.

create extension if not exists pgcrypto;

-- one row per learner, created automatically on signup
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  xp integer not null default 0,
  streak_n integer not null default 0,
  streak_last date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null,
  lesson_index integer not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, module_id, lesson_index)
);

create table if not exists public.test_attempts (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null,
  score integer not null check (score between 0 and 100),
  passed boolean not null default false,
  taken_at timestamptz not null default now()
);
create index if not exists test_attempts_user_idx on public.test_attempts (user_id, module_id, taken_at desc);

create table if not exists public.practical_submissions (
  user_id uuid not null references auth.users(id) on delete cascade,
  practical_id text not null,
  answer text,
  submitted_at timestamptz not null default now(),
  primary key (user_id, practical_id)
);

create table if not exists public.notes (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null,
  lesson_index integer not null,
  body text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, module_id, lesson_index)
);

-- row-level security: a row belongs to the person who wrote it, nobody else
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.test_attempts enable row level security;
alter table public.practical_submissions enable row level security;
alter table public.notes enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own lessons" on public.lesson_progress;
create policy "own lessons" on public.lesson_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own tests" on public.test_attempts;
create policy "own tests" on public.test_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own practicals" on public.practical_submissions;
create policy "own practicals" on public.practical_submissions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own notes" on public.notes;
create policy "own notes" on public.notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- create the profile row on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- keep updated_at honest
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists notes_touch on public.notes;
create trigger notes_touch before update on public.notes
  for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
