import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { motion, AnimatePresence } from "framer-motion";
import { DollarSign, Plus, Trash2, X, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { getBudgets, createBudget, deleteBudget } from "../services/budgets";
import { getExpenses } from "../services/expenses";
import type { Budget, Expense } from "../lib/supabase";
import { CATEGORIES } from "../types";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

export default function Budgets() {
  const { user } = useUser();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([getBudgets(user.id), getExpenses(user.id)])
      .then(([b, e]) => { setBudgets(b); setExpenses(e); })
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this budget?")) return;
    await deleteBudget(id);
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    toast.success("Budget deleted");
  };

  const calculateSpent = (budget: Budget) => {
    const now = new Date();
    const start = new Date(budget.start_date);
    const end = budget.end_date ? new Date(budget.end_date) : null;

    return expenses
      .filter((e) => {
        const date = new Date(e.date);
        if (date < start) return false;
        if (end && date > end) return false;
        if (budget.category && e.category !== budget.category) return false;
        return true;
      })
      .reduce((sum, e) => sum + e.amount, 0);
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Budgets</h1>
          <p className="text-gray-400 text-sm mt-1">Set spending limits and track progress</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> New Budget
        </Button>
      </div>

      {budgets.length === 0 ? (
        <Card className="text-center py-20">
          <DollarSign className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="font-semibold text-gray-600 dark:text-gray-400">No budgets yet</p>
          <p className="text-sm text-gray-400 mt-1 mb-6">Create your first budget to control spending</p>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4" /> Create Budget
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((budget) => {
            const spent = calculateSpent(budget);
            const percentage = (spent / budget.amount) * 100;
            const isOverBudget = percentage > 100;
            const isNearLimit = percentage >= budget.alert_threshold * 100;

            return (
              <motion.div key={budget.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">{budget.name}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {budget.category || "All categories"} • {budget.period}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(budget.id)}
                      className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        ₹{spent.toFixed(2)}
                      </span>
                      <span className="text-sm text-gray-400">
                        of ₹{budget.amount.toFixed(2)}
                      </span>
                    </div>

                    <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          isOverBudget
                            ? "bg-red-500"
                            : isNearLimit
                            ? "bg-amber-500"
                            : "bg-gradient-to-r from-violet-600 to-indigo-600"
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className={isOverBudget ? "text-red-500 font-semibold" : "text-gray-400"}>
                        {percentage.toFixed(0)}% used
                      </span>
                      {isOverBudget && (
                        <span className="text-red-500 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Over budget!
                        </span>
                      )}
                      {!isOverBudget && isNearLimit && (
                        <span className="text-amber-500 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Near limit
                        </span>
                      )}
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
          <CreateBudgetModal
            userId={user!.id}
            onClose={() => setShowModal(false)}
            onCreated={(b) => { setBudgets((prev) => [b, ...prev]); setShowModal(false); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CreateBudgetModal({ userId, onClose, onCreated }: {
  userId: string;
  onClose: () => void;
  onCreated: (b: Budget) => void;
}) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !amount) return;
    setLoading(true);
    try {
      const budget = await createBudget({
        user_id: userId,
        name,
        amount: Number(amount),
        period,
        category: category || null,
        start_date: new Date().toISOString().split("T")[0],
        end_date: null,
        alert_threshold: 0.80,
        is_active: true,
      });
      toast.success("Budget created!");
      onCreated(budget);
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
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Create Budget</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Budget Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Monthly Food Budget"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500.00"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Period</label>
            <div className="flex gap-2">
              {(["monthly", "yearly"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    period === p
                      ? "bg-violet-600 text-white"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category (optional)</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <Button type="submit" loading={loading} className="w-full justify-center">
            Create Budget
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
