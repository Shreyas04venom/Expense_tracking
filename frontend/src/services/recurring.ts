import { supabase, type RecurringExpense } from "../lib/supabase";

export async function getRecurringExpenses(userId: string): Promise<RecurringExpense[]> {
  const { data, error } = await supabase
    .from("recurring_expenses")
    .select("*")
    .eq("user_id", userId)
    .order("next_due_date", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createRecurringExpense(
  expense: Omit<RecurringExpense, "id" | "created_at">
): Promise<RecurringExpense> {
  const { data, error } = await supabase
    .from("recurring_expenses")
    .insert([expense])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateRecurringExpense(
  id: string,
  updates: Partial<RecurringExpense>
): Promise<RecurringExpense> {
  const { data, error } = await supabase
    .from("recurring_expenses")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteRecurringExpense(id: string): Promise<void> {
  const { error } = await supabase.from("recurring_expenses").delete().eq("id", id);
  if (error) throw error;
}

export async function getUpcomingRecurring(userId: string, days: number = 7): Promise<RecurringExpense[]> {
  const today = new Date();
  const future = new Date();
  future.setDate(today.getDate() + days);

  const { data, error } = await supabase
    .from("recurring_expenses")
    .select("*")
    .eq("user_id", userId)
    .eq("is_active", true)
    .lte("next_due_date", future.toISOString().split("T")[0])
    .order("next_due_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}
