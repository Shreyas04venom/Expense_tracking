-- ============================================================
-- RESET SCRIPT — Run this to fix RLS policy issues
-- This will DELETE all existing data and recreate tables
-- ============================================================

-- Drop existing tables (this deletes all data!)
drop table if exists public.expenses cascade;
drop table if exists public.expense_groups cascade;

-- Now run the schema.sql file contents below:
-- ============================================================

-- 1. Expense Groups
create table public.expense_groups (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  name text not null,
  description text,
  color text default '#3b82f6',
  icon text default '📁',
  created_at timestamptz default now()
);

alter table public.expense_groups enable row level security;

create policy "Allow all for authenticated users" on public.expense_groups
  for all using (true);

-- 2. Expenses
create table public.expenses (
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

create policy "Allow all for authenticated users" on public.expenses
  for all using (true);

-- Indexes
create index expenses_user_id_idx on public.expenses(user_id);
create index expenses_group_id_idx on public.expenses(group_id);
create index expenses_date_idx on public.expenses(date desc);
create index groups_user_id_idx on public.expense_groups(user_id);
