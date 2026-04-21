import { supabase, type Budget } from "../lib/supabase";

export async function getBudgets(userId: string): Promise<Budget[]> {
  const { data, error } = await supabase
    .from("budgets")
    .select("*")
    .eq("user_id", userId)
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createBudget(budget: Omit<Budget, "id" | "created_at">): Promise<Budget> {
  const { data, error } = await supabase
    .from("budgets")
    .insert([budget])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBudget(id: string, updates: Partial<Budget>): Promise<Budget> {
  const { data, error } = await supabase
    .from("budgets")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBudget(id: string): Promise<void> {
  const { error } = await supabase.from("budgets").delete().eq("id", id);
  if (error) throw error;
}
