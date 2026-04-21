import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, ArrowLeft, CheckCircle, FolderOpen } from "lucide-react";
import toast from "react-hot-toast";
import { addMultipleExpenses, getGroups, DatabaseNotSetupError } from "../services/expenses";
import type { ExpenseGroup } from "../lib/supabase";
import { CATEGORIES, CATEGORY_ICONS, type Category } from "../types";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DatabaseSetupWarning } from "../components/DatabaseSetupWarning";

type ExpenseRow = {
  id: string;
  amount: string;
  category: Category | "";
  date: string;
  description: string;
};

function newRow(): ExpenseRow {
  return {
    id: Math.random().toString(36).slice(2),
    amount: "",
    category: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
  };
}

export default function AddExpense() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedGroup = searchParams.get("group");

  const [rows, setRows] = useState<ExpenseRow[]>([newRow()]);
  const [groups, setGroups] = useState<ExpenseGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>(preselectedGroup ?? "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({});
  const [dbNotSetup, setDbNotSetup] = useState(false);

  useEffect(() => {
    if (!user) return;
    getGroups(user.id)
      .then(setGroups)
      .catch((err) => {
        if (err instanceof DatabaseNotSetupError) setDbNotSetup(true);
        else console.error(err);
      });
  }, [user]);

  if (dbNotSetup) {
    return <DatabaseSetupWarning />;
  }

  const updateRow = (id: string, field: keyof ExpenseRow, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
    setErrors((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id][field];
      return next;
    });
  };

  const addRow = () => setRows((prev) => [...prev, newRow()]);

  const removeRow = (id: string) => {
    if (rows.length === 1) return;
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const validate = () => {
    const errs: Record<string, Record<string, string>> = {};
    rows.forEach((r) => {
      const e: Record<string, string> = {};
      if (!r.amount || isNaN(Number(r.amount)) || Number(r.amount) <= 0) e.amount = "Required";
      if (!r.category) e.category = "Required";
      if (!r.date) e.date = "Required";
      if (Object.keys(e).length) errs[r.id] = e;
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !user) return;
    setLoading(true);
    try {
      await addMultipleExpenses(
        rows.map((r) => ({
          user_id: user.id,
          group_id: selectedGroup || null,
          amount: Number(r.amount),
          category: r.category as Category,
          date: r.date,
          description: r.description,
          merchant: null,
          receipt_url: null,
          is_recurring: false,
          recurring_expense_id: null,
          tags: null,
        }))
      );
      setSuccess(true);
      toast.success(rows.length > 1 ? `${rows.length} expenses added!` : "Expense added!");
      setTimeout(() => navigate(selectedGroup ? "/groups/" + selectedGroup : "/dashboard"), 1200);
    } catch (err) {
      toast.error("Failed to save. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
          <CheckCircle className="w-16 h-16 text-emerald-500" />
        </motion.div>
        <p className="text-xl font-bold text-gray-900">Saved!</p>
        <p className="text-gray-400 text-sm">Redirecting...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add Expenses</h1>
        <p className="text-gray-400 text-sm mt-1">Add one or multiple expenses at once</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Group selector */}
        {groups.length > 0 && (
          <Card className="p-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
              <FolderOpen className="w-4 h-4 text-violet-500" /> Assign to Group (optional)
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedGroup("")}
                className={"px-3 py-1.5 rounded-xl text-xs font-medium border transition-all " +
                  (!selectedGroup ? "border-violet-500 bg-violet-50 text-violet-700" : "border-gray-200 text-gray-500 hover:border-gray-300")}
              >
                No Group
              </button>
              {groups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGroup(g.id)}
                  className={"px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5 " +
                    (selectedGroup === g.id ? "border-violet-500 bg-violet-50 text-violet-700" : "border-gray-200 text-gray-500 hover:border-gray-300")}
                >
                  <span>{g.icon}</span> {g.name}
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Expense rows */}
        <AnimatePresence>
          {rows.map((row, idx) => (
            <motion.div
              key={row.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Expense #{idx + 1}
                  </span>
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  {/* Amount */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Amount (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={row.amount}
                      onChange={(e) => updateRow(row.id, "amount", e.target.value)}
                      className={"w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition " +
                        (errors[row.id]?.amount ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50")}
                    />
                    {errors[row.id]?.amount && <p className="text-red-500 text-[10px] mt-1">{errors[row.id].amount}</p>}
                  </div>

                  {/* Date */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Date</label>
                    <input
                      type="date"
                      value={row.date}
                      onChange={(e) => updateRow(row.id, "date", e.target.value)}
                      className={"w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition " +
                        (errors[row.id]?.date ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50")}
                    />
                  </div>
                </div>

                {/* Category */}
                <div className="mb-3">
                  <label className="block text-xs font-semibold text-gray-600 mb-2">Category</label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => updateRow(row.id, "category", cat)}
                        className={"flex flex-col items-center gap-1 px-2 py-2 rounded-xl border text-xs font-medium transition-all " +
                          (row.category === cat
                            ? "border-violet-500 bg-violet-50 text-violet-700"
                            : "border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300")}
                      >
                        <span className="text-base">{CATEGORY_ICONS[cat]}</span>
                        <span className="truncate w-full text-center leading-tight" style={{ fontSize: "10px" }}>{cat.split(" ")[0]}</span>
                      </button>
                    ))}
                  </div>
                  {errors[row.id]?.category && <p className="text-red-500 text-[10px] mt-1">{errors[row.id].category}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Description <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="What was this for?"
                    value={row.description}
                    onChange={(e) => updateRow(row.id, "description", e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition"
                  />
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add another row */}
        <button
          type="button"
          onClick={addRow}
          className="w-full py-3 rounded-xl border-2 border-dashed border-gray-200 text-sm font-medium text-gray-400 hover:border-violet-300 hover:text-violet-500 hover:bg-violet-50/50 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Another Expense
        </button>

        <Button type="submit" loading={loading} className="w-full justify-center py-3.5">
          {rows.length > 1 ? `Save ${rows.length} Expenses` : "Save Expense"}
        </Button>
      </form>
    </div>
  );
}
