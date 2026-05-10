-- ============================================================
-- Traveloop – Supabase Database Schema
-- Run this in your Supabase SQL Editor:
-- https://atyosywmgfmclbdcnrep.supabase.co → SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── PROFILES ──────────────────────────────────────────────
-- Automatically created when a user signs up
create table if not exists public.profiles (
  id            uuid references auth.users on delete cascade primary key,
  full_name     text,
  first_name    text,
  last_name     text,
  avatar_url    text,
  city          text,
  country       text,
  created_at    timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, first_name, last_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'last_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── TRIPS ─────────────────────────────────────────────────
create table if not exists public.trips (
  id            uuid default uuid_generate_v4() primary key,
  user_id       uuid references auth.users on delete cascade not null,
  title         text not null,
  destination   text,
  start_date    date,
  end_date      date,
  budget        numeric(12,2) default 0,
  status        text default 'planned' check (status in ('planned','ongoing','completed','cancelled')),
  cover_image   text,
  notes         text,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ── ITINERARY SECTIONS ────────────────────────────────────
create table if not exists public.itinerary_sections (
  id            uuid default uuid_generate_v4() primary key,
  trip_id       uuid references public.trips on delete cascade not null,
  user_id       uuid references auth.users on delete cascade not null,
  title         text not null,
  description   text,
  start_date    date,
  end_date      date,
  budget        numeric(12,2) default 0,
  position      integer default 0,
  lat           numeric(10,7),
  lng           numeric(10,7),
  created_at    timestamptz default now()
);

-- ── BUDGET EXPENSES ───────────────────────────────────────
create table if not exists public.expenses (
  id            uuid default uuid_generate_v4() primary key,
  trip_id       uuid references public.trips on delete cascade,
  user_id       uuid references auth.users on delete cascade not null,
  category      text not null,
  description   text,
  amount        numeric(12,2) not null,
  currency      text default 'INR',
  expense_date  date default current_date,
  created_at    timestamptz default now()
);

-- ── PACKING CHECKLIST ─────────────────────────────────────
create table if not exists public.checklist_items (
  id            uuid default uuid_generate_v4() primary key,
  trip_id       uuid references public.trips on delete cascade,
  user_id       uuid references auth.users on delete cascade not null,
  category      text default 'General',
  item          text not null,
  packed        boolean default false,
  created_at    timestamptz default now()
);

-- ── TRIP NOTES ────────────────────────────────────────────
create table if not exists public.trip_notes (
  id            uuid default uuid_generate_v4() primary key,
  trip_id       uuid references public.trips on delete cascade,
  user_id       uuid references auth.users on delete cascade not null,
  title         text not null,
  content       text,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ── ROW LEVEL SECURITY ────────────────────────────────────
-- Users can only access their own data

alter table public.profiles          enable row level security;
alter table public.trips             enable row level security;
alter table public.itinerary_sections enable row level security;
alter table public.expenses          enable row level security;
alter table public.checklist_items   enable row level security;
alter table public.trip_notes        enable row level security;

-- Profiles
create policy "Users can view own profile"   on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Trips
create policy "Users can CRUD own trips" on public.trips for all using (auth.uid() = user_id);

-- Itinerary sections
create policy "Users can CRUD own sections" on public.itinerary_sections for all using (auth.uid() = user_id);

-- Expenses
create policy "Users can CRUD own expenses" on public.expenses for all using (auth.uid() = user_id);

-- Checklist
create policy "Users can CRUD own checklist" on public.checklist_items for all using (auth.uid() = user_id);

-- Notes
create policy "Users can CRUD own notes" on public.trip_notes for all using (auth.uid() = user_id);

-- ── REALTIME ──────────────────────────────────────────────
alter publication supabase_realtime add table public.trips;
alter publication supabase_realtime add table public.itinerary_sections;
alter publication supabase_realtime add table public.expenses;
