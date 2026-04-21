import { supabase, type Goal, type GoalContribution } from "../lib/supabase";

export async function getGoals(userId: string): Promise<Goal[]> {
  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false});
  if (error) throw error;
  return data ?? [];
}

export async function createGoal(goal: Omit<Goal, "id" | "created_at">): Promise<Goal> {
  const { data, error } = await supabase
    .from("goals")
    .insert([goal])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateGoal(id: string, updates: Partial<Goal>): Promise<Goal> {
  const { data, error } = await supabase
    .from("goals")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteGoal(id: string): Promise<void> {
  const { error } = await supabase.from("goals").delete().eq("id", id);
  if (error) throw error;
}

export async function getGoalContributions(goalId: string): Promise<GoalContribution[]> {
  const { data, error } = await supabase
    .from("goal_contributions")
    .select("*")
    .eq("goal_id", goalId)
    .order("date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addGoalContribution(
  contribution: Omit<GoalContribution, "id" | "created_at">
): Promise<GoalContribution> {
  const { data, error } = await supabase
    .from("goal_contributions")
    .insert([contribution])
    .select()
    .single();
  if (error) throw error;

  // Update goal current_amount
  const { data: goal } = await supabase
    .from("goals")
    .select("current_amount")
    .eq("id", contribution.goal_id)
    .single();

  if (goal) {
    await supabase
      .from("goals")
      .update({ current_amount: goal.current_amount + contribution.amount })
      .eq("id", contribution.goal_id);
  }

  return data;
}
