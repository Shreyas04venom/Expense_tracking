import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { motion, AnimatePresence } from "framer-motion";
import { Repeat, Plus, Trash2, X, Bell, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { getRecurringExpenses, createRecurringExpense, deleteRecurringExpense, getUpcomingRecurring } from "../services/recurring";
import type { RecurringExpense } from "../lib/supabase";
import { CATEGORIES, CATEGORY_ICONS, type Category } from "../types";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { format } from "date-fns";

export default function Recurring() {
  const { user } = useUser();
  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [upcoming, setUpcoming] = useState<RecurringExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([getRecurringExpenses(user.id), getUpcomingRecurring(user.id, 7)])
      .then(([r, u]) => { setRecurring(r); setUpcoming(u); })
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this recurring expense?")) return;
    await deleteRecurringExpense(id);
    setRecurring((prev) => prev.filter((r) => r.id !== id));
    toast.success("Recurring expense deleted");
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Recurring Expenses</h1>
          <p className="text-gray-400 text-sm mt-1">Manage subscriptions & bills</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> Add Recurring
        </Button>
      </div>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <Card className="p-5">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-500" /> Due in Next 7 Days
          </h2>
          <div className="space-y-2">
            {upcoming.map((r) => (
              <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800">
                <span className="text-xl">{CATEGORY_ICONS[r.category as Category]}</span>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white text-sm">{r.name}</p>
                  <p className="text-xs text-gray-400">Due {format(new Date(r.next_due_date), "MMM d")}</p>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">₹{r.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* All Recurring */}
      {recurring.length === 0 ? (
        <Card className="text-center py-20">
          <Repeat className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="font-semibold text-gray-600 dark:text-gray-400">No recurring expenses</p>
          <p className="text-sm text-gray-400 mt-1 mb-6">Track subscriptions and bills</p>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4" /> Add First Recurring
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recurring.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-900 flex items-center justify-center text-lg">
                      {CATEGORY_ICONS[r.category as Category]}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">{r.name}</h3>
                      <p className="text-xs text-gray-400">{r.category}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">₹{r.amount.toFixed(2)}</span>
                    <span className="text-xs text-gray-400 capitalize">{r.frequency}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar className="w-3 h-3" />
                    Next: {format(new Date(r.next_due_date), "MMM d, yyyy")}
                  </div>

                  {r.merchant && (
                    <p className="text-xs text-gray-400">Merchant: {r.merchant}</p>
                  )}

                  <div className="flex items-center gap-2 pt-2">
                    {r.auto_create && (
                      <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-[10px] font-medium rounded-full">
                        Auto-create
                      </span>
                    )}
                    {r.remind_days_before > 0 && (
                      <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-[10px] font-medium rounded-full">
                        Remind {r.remind_days_before}d before
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <CreateRecurringModal
            userId={user!.id}
            onClose={() => setShowModal(false)}
            onCreated={(r) => { setRecurring((prev) => [r, ...prev]); setShowModal(false); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CreateRecurringModal({ userId, onClose, onCreated }: {
  userId: string;
  onClose: () => void;
  onCreated: (r: RecurringExpense) => void;
}) {
  const [form, setForm] = useState({
    name: "",
    amount: "",
    category: "" as Category | "",
    frequency: "monthly" as "daily" | "weekly" | "monthly" | "yearly",
    start_date: new Date().toISOString().split("T")[0],
    merchant: "",
    remind_days_before: "3",
    auto_create: true,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.amount || !form.category) return;
    setLoading(true);
    try {
      const recurring = await createRecurringExpense({
        user_id: userId,
        name: form.name,
        amount: Number(form.amount),
        category: form.category,
        frequency: form.frequency,
        start_date: form.start_date,
        end_date: null,
        next_due_date: form.start_date,
        description: null,
        merchant: form.merchant || null,
        is_active: true,
        remind_days_before: Number(form.remind_days_before),
        auto_create: form.auto_create,
      });
      toast.success("Recurring expense created!");
      onCreated(recurring);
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
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Add Recurring Expense</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Netflix Subscription"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="15.99"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Start Date</label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              required
            >
              <option value="">Select category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{CATEGORY_ICONS[cat]} {cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Frequency</label>
            <div className="grid grid-cols-2 gap-2">
              {(["monthly", "yearly", "weekly", "daily"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setForm({ ...form, frequency: f })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    form.frequency === f
                      ? "bg-violet-600 text-white"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Merchant (optional)</label>
            <input
              value={form.merchant}
              onChange={(e) => setForm({ ...form, merchant: e.target.value })}
              placeholder="e.g. Netflix"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Remind (days before)</label>
            <input
              type="number"
              value={form.remind_days_before}
              onChange={(e) => setForm({ ...form, remind_days_before: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.auto_create}
              onChange={(e) => setForm({ ...form, auto_create: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Auto-create expense on due date</span>
          </label>

          <Button type="submit" loading={loading} className="w-full justify-center">
            Add Recurring Expense
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
