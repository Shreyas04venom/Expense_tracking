-- ============================================================
-- ExpenseTracker — Complete Schema with All Features
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- Drop existing tables if recreating
drop table if exists public.goal_contributions cascade;
drop table if exists public.goals cascade;
drop table if exists public.recurring_expenses cascade;
drop table if exists public.budgets cascade;
drop table if exists public.expenses cascade;
drop table if exists public.expense_groups cascade;
drop table if exists public.user_settings cascade;

-- 1. User Settings (theme, preferences)
create table public.user_settings (
  user_id text primary key,
  theme text default 'light',
  currency text default 'USD',
  date_format text default 'MM/DD/YYYY',
  notifications_enabled boolean default true,
  budget_alerts_enabled boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.user_settings enable row level security;
create policy "Allow all for authenticated users" on public.user_settings for all using (true);

-- 2. Expense Groups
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
create policy "Allow all for authenticated users" on public.expense_groups for all using (true);

-- 3. Expenses
create table public.expenses (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  group_id uuid references public.expense_groups(id) on delete set null,
  amount numeric(10, 2) not null,
  category text not null,
  date date not null,
  description text,
  merchant text,
  receipt_url text,
  is_recurring boolean default false,
  recurring_expense_id uuid,
  tags text[],
  created_at timestamptz default now()
);

alter table public.expenses enable row level security;
create policy "Allow all for authenticated users" on public.expenses for all using (true);

-- 4. Recurring Expenses (subscriptions, bills)
create table public.recurring_expenses (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  name text not null,
  amount numeric(10, 2) not null,
  category text not null,
  frequency text not null, -- daily, weekly, monthly, yearly
  start_date date not null,
  end_date date,
  next_due_date date not null,
  description text,
  merchant text,
  is_active boolean default true,
  remind_days_before integer default 3,
  auto_create boolean default true,
  created_at timestamptz default now()
);

alter table public.recurring_expenses enable row level security;
create policy "Allow all for authenticated users" on public.recurring_expenses for all using (true);

-- 5. Budgets (monthly or category-wise)
create table public.budgets (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  name text not null,
  amount numeric(10, 2) not null,
  period text not null, -- monthly, yearly, custom
  category text, -- null = overall budget
  start_date date not null,
  end_date date,
  alert_threshold numeric(3, 2) default 0.80, -- alert at 80%
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table public.budgets enable row level security;
create policy "Allow all for authenticated users" on public.budgets for all using (true);

-- 6. Goals (savings targets)
create table public.goals (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  name text not null,
  target_amount numeric(10, 2) not null,
  current_amount numeric(10, 2) default 0,
  deadline date,
  description text,
  icon text default '🎯',
  color text default '#3b82f6',
  is_completed boolean default false,
  created_at timestamptz default now()
);

alter table public.goals enable row level security;
create policy "Allow all for authenticated users" on public.goals for all using (true);

-- 7. Goal Contributions (track deposits)
create table public.goal_contributions (
  id uuid default gen_random_uuid() primary key,
  goal_id uuid references public.goals(id) on delete cascade,
  user_id text not null,
  amount numeric(10, 2) not null,
  date date not null,
  note text,
  created_at timestamptz default now()
);

alter table public.goal_contributions enable row level security;
create policy "Allow all for authenticated users" on public.goal_contributions for all using (true);

-- Indexes for performance
create index expenses_user_id_idx on public.expenses(user_id);
create index expenses_group_id_idx on public.expenses(group_id);
create index expenses_date_idx on public.expenses(date desc);
create index expenses_category_idx on public.expenses(category);
create index groups_user_id_idx on public.expense_groups(user_id);
create index recurring_user_id_idx on public.recurring_expenses(user_id);
create index recurring_next_due_idx on public.recurring_expenses(next_due_date);
create index budgets_user_id_idx on public.budgets(user_id);
create index goals_user_id_idx on public.goals(user_id);
create index contributions_goal_id_idx on public.goal_contributions(goal_id);
