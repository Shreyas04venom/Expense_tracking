import { supabase, type Expense, type ExpenseGroup } from "../lib/supabase";

export class DatabaseNotSetupError extends Error {
  constructor() {
    super("Database tables not found. Please run the schema.sql file in Supabase.");
    this.name = "DatabaseNotSetupError";
  }
}

function handleError(error: any): never {
  // 404 or PGRST116 = table doesn't exist
  if (error?.code === "PGRST116" || error?.message?.includes("404")) {
    throw new DatabaseNotSetupError();
  }
  throw error;
}

// ── Groups ──────────────────────────────────────────────────

export async function getGroups(userId: string): Promise<ExpenseGroup[]> {
  const { data, error } = await supabase
    .from("expense_groups")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) handleError(error);
  return data ?? [];
}

export async function createGroup(
  group: Omit<ExpenseGroup, "id" | "created_at">
): Promise<ExpenseGroup> {
  const { data, error } = await supabase
    .from("expense_groups")
    .insert([group])
    .select()
    .single();
  if (error) handleError(error);
  return data;
}

export async function deleteGroup(id: string): Promise<void> {
  const { error } = await supabase.from("expense_groups").delete().eq("id", id);
  if (error) handleError(error);
}

// ── Expenses ─────────────────────────────────────────────────

export async function getExpenses(userId: string): Promise<Expense[]> {
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });
  if (error) handleError(error);
  return data ?? [];
}

export async function getExpensesByGroup(groupId: string): Promise<Expense[]> {
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .eq("group_id", groupId)
    .order("date", { ascending: false });
  if (error) handleError(error);
  return data ?? [];
}

export async function addExpense(
  expense: Omit<Expense, "id" | "created_at">
): Promise<Expense> {
  const { data, error } = await supabase
    .from("expenses")
    .insert([expense])
    .select()
    .single();
  if (error) handleError(error);
  return data;
}

export async function addMultipleExpenses(
  expenses: Omit<Expense, "id" | "created_at">[]
): Promise<Expense[]> {
  const { data, error } = await supabase
    .from("expenses")
    .insert(expenses)
    .select();
  if (error) handleError(error);
  return data ?? [];
}

export async function updateExpense(
  id: string,
  updates: Partial<Omit<Expense, "id" | "user_id" | "created_at">>
): Promise<Expense> {
  const { data, error } = await supabase
    .from("expenses")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) handleError(error);
  return data;
}

export async function deleteExpense(id: string): Promise<void> {
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) handleError(error);
}
