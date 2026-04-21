import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ExpenseGroup = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  created_at: string;
};

export type Expense = {
  id: string;
  user_id: string;
  group_id: string | null;
  amount: number;
  category: string;
  date: string;
  description: string | null;
  merchant: string | null;
  receipt_url: string | null;
  is_recurring: boolean;
  recurring_expense_id: string | null;
  tags: string[] | null;
  created_at: string;
};

export type RecurringExpense = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  category: string;
  frequency: "daily" | "weekly" | "monthly" | "yearly";
  start_date: string;
  end_date: string | null;
  next_due_date: string;
  description: string | null;
  merchant: string | null;
  is_active: boolean;
  remind_days_before: number;
  auto_create: boolean;
  created_at: string;
};

export type Budget = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  period: "monthly" | "yearly" | "custom";
  category: string | null;
  start_date: string;
  end_date: string | null;
  alert_threshold: number;
  is_active: boolean;
  created_at: string;
};

export type Goal = {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  description: string | null;
  icon: string;
  color: string;
  is_completed: boolean;
  created_at: string;
};

export type GoalContribution = {
  id: string;
  goal_id: string;
  user_id: string;
  amount: number;
  date: string;
  note: string | null;
  created_at: string;
};

export type UserSettings = {
  user_id: string;
  theme: "light" | "dark";
  currency: string;
  date_format: string;
  notifications_enabled: boolean;
  budget_alerts_enabled: boolean;
  created_at: string;
  updated_at: string;
};
