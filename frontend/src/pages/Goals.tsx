import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Plus, Trash2, X, TrendingUp, DollarSign } from "lucide-react";
import toast from "react-hot-toast";
import { getGoals, createGoal, deleteGoal, addGoalContribution } from "../services/goals";
import type { Goal } from "../lib/supabase";
import { GROUP_ICONS, GROUP_COLORS } from "../types";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { format } from "date-fns";

export default function Goals() {
  const { user } = useUser();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

  useEffect(() => {
    if (!user) return;
    getGoals(user.id)
      .then(setGoals)
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this goal?")) return;
    await deleteGoal(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
    toast.success("Goal deleted");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Savings Goals</h1>
          <p className="text-gray-400 text-sm mt-1">Track your financial goals</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> New Goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <Card className="text-center py-20">
          <Target className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="font-semibold text-gray-600 dark:text-gray-400">No goals yet</p>
          <p className="text-sm text-gray-400 mt-1 mb-6">Create your first savings goal</p>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4" /> Create Goal
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((goal, i) => {
            const percentage = (goal.current_amount / goal.target_amount) * 100;
            const isCompleted = goal.current_amount >= goal.target_amount;

            return (
              <motion.div key={goal.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="p-5 relative overflow-hidden">
                  {isCompleted && (
                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-xs font-bold rounded-full">
                        ✓ Completed
                      </span>
                    </div>
                  )}

                  <div className="flex items-start gap-3 mb-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm"
                      style={{ backgroundColor: goal.color + "20" }}
                    >
                      {goal.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 dark:text-white truncate">{goal.name}</h3>
                      {goal.description && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{goal.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-baseline justify-between mb-1">
                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                          ₹{goal.current_amount.toFixed(2)}
                        </span>
                        <span className="text-xs text-gray-400">
                          of ₹{goal.target_amount.toFixed(2)}
                        </span>
                      </div>

                      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-all"
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>

                      <p className="text-xs text-gray-400 mt-1">{percentage.toFixed(0)}% complete</p>
                    </div>

                    {goal.deadline && (
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        Deadline: {format(new Date(goal.deadline), "MMM d, yyyy")}
                      </p>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSelectedGoal(goal)}
                        className="flex-1 justify-center text-xs"
                      >
                        <DollarSign className="w-3 h-3" /> Add
                      </Button>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <CreateGoalModal
            userId={user!.id}
            onClose={() => setShowModal(false)}
            onCreated={(g) => { setGoals((prev) => [g, ...prev]); setShowModal(false); }}
          />
        )}
        {selectedGoal && (
          <AddContributionModal
            goal={selectedGoal}
            userId={user!.id}
            onClose={() => setSelectedGoal(null)}
            onAdded={(amount) => {
              setGoals((prev) =>
                prev.map((g) =>
                  g.id === selectedGoal.id
                    ? { ...g, current_amount: g.current_amount + amount }
                    : g
                )
              );
              setSelectedGoal(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CreateGoalModal({ userId, onClose, onCreated }: {
  userId: string;
  onClose: () => void;
  onCreated: (g: Goal) => void;
}) {
  const [form, setForm] = useState({
    name: "",
    target_amount: "",
    deadline: "",
    description: "",
    icon: GROUP_ICONS[0],
    color: GROUP_COLORS[0],
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.target_amount) return;
    setLoading(true);
    try {
      const goal = await createGoal({
        user_id: userId,
        name: form.name,
        target_amount: Number(form.target_amount),
        current_amount: 0,
        deadline: form.deadline || null,
        description: form.description || null,
        icon: form.icon,
        color: form.color,
        is_completed: false,
      });
      toast.success("Goal created!");
      onCreated(goal);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Create Goal</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Goal Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Emergency Fund"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Target Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                value={form.target_amount}
                onChange={(e) => setForm({ ...form, target_amount: e.target.value })}
                placeholder="5000.00"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Deadline (optional)</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description (optional)</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short description..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Icon</label>
            <div className="flex flex-wrap gap-2">
              {GROUP_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setForm({ ...form, icon: ic })}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all ${
                    form.icon === ic ? "bg-violet-100 dark:bg-violet-900 ring-2 ring-violet-500" : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
            <div className="flex flex-wrap gap-2">
              {GROUP_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-7 h-7 rounded-full transition-all ${
                    form.color === c ? "ring-2 ring-offset-2 ring-gray-400 dark:ring-gray-600 scale-110" : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <Button type="submit" loading={loading} className="w-full justify-center">
            Create Goal
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}

function AddContributionModal({ goal, userId, onClose, onAdded }: {
  goal: Goal;
  userId: string;
  onClose: () => void;
  onAdded: (amount: number) => void;
}) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    setLoading(true);
    try {
      await addGoalContribution({
        goal_id: goal.id,
        user_id: userId,
        amount: Number(amount),
        date: new Date().toISOString().split("T")[0],
        note: note || null,
      });
      toast.success("Contribution added!");
      onAdded(Number(amount));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Add Contribution</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mb-5 p-4 rounded-xl bg-gradient-to-r from-violet-50 to-indigo-50 dark:from-violet-950 dark:to-indigo-950">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Contributing to:</p>
          <p className="font-bold text-gray-900 dark:text-white">{goal.icon} {goal.name}</p>
          <p className="text-xs text-gray-400 mt-1">
            ₹{goal.current_amount.toFixed(2)} / ₹{goal.target_amount.toFixed(2)}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="100.00"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Note (optional)</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Monthly savings"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <Button type="submit" loading={loading} className="w-full justify-center">
            Add Contribution
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
