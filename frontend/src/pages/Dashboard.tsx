import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { motion } from "framer-motion";
import { PlusCircle, Trash2, Pencil, TrendingUp, TrendingDown, Wallet, FolderOpen, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { getExpenses, deleteExpense, getGroups, DatabaseNotSetupError } from "../services/expenses";
import type { Expense, ExpenseGroup } from "../lib/supabase";
import { CATEGORY_COLORS, CATEGORY_ICONS, type Category } from "../types";
import { format } from "date-fns";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { DatabaseSetupWarning } from "../components/DatabaseSetupWarning";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fmtCurrency = (v: any) => [`₹${Number(v).toFixed(2)}`];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function Dashboard() {
  const { user } = useUser();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [groups, setGroups] = useState<ExpenseGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("All");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dbNotSetup, setDbNotSetup] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([getExpenses(user.id), getGroups(user.id)])
      .then(([exp, grp]) => { setExpenses(exp); setGroups(grp); })
      .catch((err) => {
        if (err instanceof DatabaseNotSetupError) {
          setDbNotSetup(true);
        } else {
          console.error(err);
        }
      })
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this expense?")) return;
    setDeletingId(id);
    await deleteExpense(id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setDeletingId(null);
    toast.success("Expense deleted");
  };

  const filtered = filterCategory === "All"
    ? expenses
    : expenses.filter((e) => e.category === filterCategory);

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const thisMonth = expenses.filter(
    (e) => new Date(e.date).getMonth() === new Date().getMonth() &&
           new Date(e.date).getFullYear() === new Date().getFullYear()
  );
  const monthTotal = thisMonth.reduce((s, e) => s + e.amount, 0);
  const avg = expenses.length ? total / expenses.length : 0;

  const categoryTotals = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});
  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

  const barData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const label = d.toLocaleString("default", { month: "short" });
    const amt = expenses
      .filter((e) => {
        const ed = new Date(e.date);
        return ed.getMonth() === d.getMonth() && ed.getFullYear() === d.getFullYear();
      })
      .reduce((s, e) => s + e.amount, 0);
    return { month: label, total: amt };
  });

  const categories = ["All", ...Object.keys(categoryTotals)];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (dbNotSetup) {
    return <DatabaseSetupWarning />;
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good {getGreeting()}, {user?.firstName ?? "there"} 👋
          </h1>
          <p className="text-gray-400 text-sm mt-1">Here's your financial overview</p>
        </div>
        <Link to="/add">
          <Button size="md">
            <PlusCircle className="w-4 h-4" />
            Add Expense
          </Button>
        </Link>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Spent" value={"₹" + total.toFixed(2)} sub={expenses.length + " transactions"} gradient="from-violet-500 to-indigo-600" icon={<Wallet className="w-5 h-5" />} />
        <StatCard label="This Month" value={"₹" + monthTotal.toFixed(2)} sub={thisMonth.length + " this month"} gradient="from-pink-500 to-rose-500" icon={<TrendingUp className="w-5 h-5" />} />
        <StatCard label="Avg Transaction" value={"₹" + avg.toFixed(2)} sub="per expense" gradient="from-emerald-500 to-teal-500" icon={<TrendingDown className="w-5 h-5" />} />
      </motion.div>

      {/* Groups preview */}
      {groups.length > 0 && (
        <motion.div variants={fadeUp}>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-violet-500" /> Expense Groups
              </h2>
              <Link to="/groups" className="text-xs text-violet-600 font-medium flex items-center gap-1 hover:underline">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {groups.slice(0, 4).map((g) => {
                const groupTotal = expenses
                  .filter((e) => e.group_id === g.id)
                  .reduce((s, e) => s + e.amount, 0);
                return (
                  <Link
                    key={g.id}
                    to={"/groups/" + g.id}
                    className="flex flex-col gap-2 p-3 rounded-xl border border-gray-100 hover:border-violet-200 hover:bg-violet-50/50 transition-all group"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{g.icon}</span>
                      <span className="text-sm font-semibold text-gray-800 truncate group-hover:text-violet-700">
                        {g.name}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">₹{groupTotal.toFixed(2)} total</p>
                  </Link>
                );
              })}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Charts */}
      {expenses.length > 0 && (
        <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Spending by Category</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name as Category] ?? "#94a3b8"} />
                  ))}
                </Pie>
                <Tooltip formatter={fmtCurrency} />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Monthly Spending</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={28}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={fmtCurrency} cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={i === barData.length - 1 ? "#7c3aed" : "#c4b5fd"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      )}

      {/* Expense list */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b border-gray-50">
            <h2 className="font-semibold text-gray-900">Recent Expenses</h2>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={
                    "px-3 py-1 rounded-full text-xs font-medium transition-all " +
                    (filterCategory === cat
                      ? "bg-violet-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200")
                  }
                >
                  {cat !== "All" && CATEGORY_ICONS[cat as Category]} {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-5xl mb-3">💸</p>
              <p className="font-semibold text-gray-600">No expenses yet</p>
              <p className="text-sm mt-1 mb-5">Start tracking your spending</p>
              <Link to="/add">
                <Button size="sm">
                  <PlusCircle className="w-3.5 h-3.5" /> Add First Expense
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map((expense, i) => (
                <motion.div
                  key={expense.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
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
                      {expense.group_id && groups.find(g => g.id === expense.group_id) && (
                        <span className="ml-1.5 px-1.5 py-0.5 bg-violet-100 text-violet-600 rounded-md text-[10px] font-medium">
                          {groups.find(g => g.id === expense.group_id)?.icon}{" "}
                          {groups.find(g => g.id === expense.group_id)?.name}
                        </span>
                      )}
                    </p>
                  </div>
                  <span className="font-bold text-gray-900 text-sm flex-shrink-0">
                    ₹{expense.amount.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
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
      </motion.div>
    </motion.div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

function StatCard({ label, value, sub, gradient, icon }: {
  label: string; value: string; sub: string; gradient: string; icon: React.ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-5 text-white shadow-lg`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/70 text-xs font-medium mb-1">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-white/60 text-xs mt-1">{sub}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
          {icon}
        </div>
      </div>
      {/* decorative circle */}
      <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-white/10" />
    </div>
  );
}
