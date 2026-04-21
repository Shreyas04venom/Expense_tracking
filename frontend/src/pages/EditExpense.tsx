import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { getExpenses, updateExpense, getGroups } from "../services/expenses";
import type { Expense, ExpenseGroup } from "../lib/supabase";
import { CATEGORIES, CATEGORY_ICONS, type Category } from "../types";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";

export default function EditExpense() {
  const { id } = useParams<{ id: string }>();
  const { user } = useUser();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [success, setSuccess] = useState(false);
  const [groups, setGroups] = useState<ExpenseGroup[]>([]);
  const [form, setForm] = useState({
    amount: "",
    category: "" as Category | "",
    date: "",
    description: "",
    group_id: "" as string | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user || !id) return;
    Promise.all([getExpenses(user.id), getGroups(user.id)]).then(([data, grps]) => {
      const expense = data.find((e: Expense) => e.id === id);
      if (expense) {
        setForm({
          amount: String(expense.amount),
          category: expense.category as Category,
          date: expense.date,
          description: expense.description ?? "",
          group_id: expense.group_id ?? "",
        });
      }
      setGroups(grps);
      setFetching(false);
    });
  }, [user, id]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      e.amount = "Enter a valid amount";
    if (!form.category) e.category = "Select a category";
    if (!form.date) e.date = "Select a date";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !id) return;
    setLoading(true);
    try {
      await updateExpense(id, {
        amount: Number(form.amount),
        category: form.category as Category,
        date: form.date,
        description: form.description,
        group_id: form.group_id || null,
      });
      setSuccess(true);
      toast.success("Expense updated!");
      setTimeout(() => navigate("/dashboard"), 1200);
    } catch (err) {
      toast.error("Failed to update.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
          <CheckCircle className="w-16 h-16 text-emerald-500" />
        </motion.div>
        <p className="text-xl font-bold text-gray-900">Updated!</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Expense</h1>
        <p className="text-gray-400 text-sm mt-1">Update the details below</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className={"w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition " +
                  (errors.amount ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50")}
              />
              {errors.amount && <p className="text-red-500 text-[10px] mt-1">{errors.amount}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className={"w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition " +
                  (errors.date ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50")}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Category</label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm({ ...form, category: cat })}
                  className={"flex flex-col items-center gap-1 px-2 py-2 rounded-xl border text-xs font-medium transition-all " +
                    (form.category === cat
                      ? "border-violet-500 bg-violet-50 text-violet-700"
                      : "border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300")}
                >
                  <span className="text-base">{CATEGORY_ICONS[cat]}</span>
                  <span className="truncate w-full text-center" style={{ fontSize: "10px" }}>{cat.split(" ")[0]}</span>
                </button>
              ))}
            </div>
            {errors.category && <p className="text-red-500 text-[10px] mt-1">{errors.category}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description</label>
            <input
              type="text"
              placeholder="What was this for?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition"
            />
          </div>

          {groups.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">Group</label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, group_id: "" })}
                  className={"px-3 py-1.5 rounded-xl text-xs font-medium border transition-all " +
                    (!form.group_id ? "border-violet-500 bg-violet-50 text-violet-700" : "border-gray-200 text-gray-500")}
                >
                  No Group
                </button>
                {groups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setForm({ ...form, group_id: g.id })}
                    className={"px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5 " +
                      (form.group_id === g.id ? "border-violet-500 bg-violet-50 text-violet-700" : "border-gray-200 text-gray-500")}
                  >
                    {g.icon} {g.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>

        <Button type="submit" loading={loading} className="w-full justify-center py-3.5">
          Update Expense
        </Button>
      </form>
    </div>
  );
}
