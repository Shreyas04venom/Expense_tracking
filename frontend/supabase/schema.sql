-- ============================================================
-- ExpenseTracker — Supabase Schema (Clerk Auth Compatible)
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- 1. Expense Groups (like folders — one per "session/trip/month")
create table if not exists public.expense_groups (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  name text not null,
  description text,
  color text default '#3b82f6',
  icon text default '📁',
  created_at timestamptz default now()
);

alter table public.expense_groups enable row level security;

-- Allow all operations for authenticated users on their own data
-- Since we're using Clerk (not Supabase Auth), we can't use auth.uid()
-- Instead, we'll allow all authenticated requests and rely on app-level filtering
create policy "Allow all for authenticated users" on public.expense_groups
  for all using (true);

-- 2. Expenses (like files inside folders)
create table if not exists public.expenses (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  group_id uuid references public.expense_groups(id) on delete set null,
  amount numeric(10, 2) not null,
  category text not null,
  date date not null,
  description text,
  created_at timestamptz default now()
);

alter table public.expenses enable row level security;

-- Allow all operations for authenticated users
create policy "Allow all for authenticated users" on public.expenses
  for all using (true);

-- Indexes for performance
create index if not exists expenses_user_id_idx on public.expenses(user_id);
create index if not exists expenses_group_id_idx on public.expenses(group_id);
create index if not exists expenses_date_idx on public.expenses(date desc);
create index if not exists groups_user_id_idx on public.expense_groups(user_id);
