import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Pencil, Trash2, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";
import { getGroups, getExpensesByGroup, deleteExpense } from "../services/expenses";
import type { ExpenseGroup, Expense } from "../lib/supabase";
import { CATEGORY_COLORS, CATEGORY_ICONS, type Category } from "../types";
import { format } from "date-fns";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

export default function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useUser();
  const navigate = useNavigate();
  const [group, setGroup] = useState<ExpenseGroup | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !id) return;
    Promise.all([getGroups(user.id), getExpensesByGroup(id)])
      .then(([groups, exp]) => {
        setGroup(groups.find((g) => g.id === id) ?? null);
        setExpenses(exp);
      })
      .finally(() => setLoading(false));
  }, [user, id]);

  const handleDelete = async (expId: string) => {
    if (!confirm("Delete this expense?")) return;
    setDeletingId(expId);
    await deleteExpense(expId);
    setExpenses((prev) => prev.filter((e) => e.id !== expId));
    setDeletingId(null);
    toast.success("Expense deleted");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Group not found.</p>
        <button onClick={() => navigate("/groups")} className="mt-4 text-violet-600 text-sm hover:underline">
          ← Back to Groups
        </button>
      </div>
    );
  }

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <button
        onClick={() => navigate("/groups")}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Groups
      </button>

      {/* Group header */}
      <div
        className="rounded-2xl p-6 text-white relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${group.color}, ${group.color}cc)` }}
      >
        <div className="relative z-10">
          <div className="text-4xl mb-3">{group.icon}</div>
          <h1 className="text-2xl font-bold">{group.name}</h1>
          {group.description && <p className="text-white/70 text-sm mt-1">{group.description}</p>}
          <div className="flex items-center gap-6 mt-4">
            <div>
              <p className="text-white/60 text-xs">Total Spent</p>
              <p className="text-2xl font-bold">₹{total.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-white/60 text-xs">Expenses</p>
              <p className="text-2xl font-bold">{expenses.length}</p>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full bg-white/10" />
        <div className="absolute -top-6 -right-12 w-40 h-40 rounded-full bg-white/5" />
      </div>

      {/* Add expense to this group */}
      <div className="flex justify-end">
        <Link to={"/add?group=" + group.id}>
          <Button size="sm">
            <PlusCircle className="w-3.5 h-3.5" /> Add to this Group
          </Button>
        </Link>
      </div>

      {/* Expense list */}
      <Card>
        <div className="p-5 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900">Expenses in this group</h2>
        </div>
        {expenses.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">📂</p>
            <p className="font-medium text-gray-600">No expenses in this group</p>
            <p className="text-sm mt-1 mb-5">Add expenses and assign them to this group</p>
            <Link to={"/add?group=" + group.id}>
              <Button size="sm">
                <PlusCircle className="w-3.5 h-3.5" /> Add Expense
              </Button>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {expenses.map((expense, i) => (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/80 transition-colors"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                  style={{ backgroundColor: (CATEGORY_COLORS[expense.category as Category] ?? "#94a3b8") + "18" }}
                >
                  {CATEGORY_ICONS[expense.category as Category] ?? "📦"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">
                    {expense.description || expense.category}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {expense.category} · {format(new Date(expense.date), "MMM d, yyyy")}
                  </p>
                </div>
                <span className="font-bold text-gray-900 text-sm">₹{expense.amount.toFixed(2)}</span>
                <div className="flex items-center gap-1">
                  <Link
                    to={"/edit/" + expense.id}
                    className="p-1.5 rounded-lg text-gray-300 hover:text-violet-600 hover:bg-violet-50 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => handleDelete(expense.id)}
                    disabled={deletingId === expense.id}
                    className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
