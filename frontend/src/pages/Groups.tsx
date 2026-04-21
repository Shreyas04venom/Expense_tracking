import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FolderOpen, Plus, Trash2, ChevronRight, X } from "lucide-react";
import toast from "react-hot-toast";
import { getGroups, createGroup, deleteGroup, getExpenses, DatabaseNotSetupError } from "../services/expenses";
import type { ExpenseGroup, Expense } from "../lib/supabase";
import { GROUP_ICONS, GROUP_COLORS } from "../types";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { DatabaseSetupWarning } from "../components/DatabaseSetupWarning";

export default function Groups() {
  const { user } = useUser();
  const [groups, setGroups] = useState<ExpenseGroup[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [dbNotSetup, setDbNotSetup] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([getGroups(user.id), getExpenses(user.id)])
      .then(([g, e]) => { setGroups(g); setExpenses(e); })
      .catch((err) => {
        if (err instanceof DatabaseNotSetupError) setDbNotSetup(true);
        else console.error(err);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this group? Expenses inside will be unlinked.")) return;
    await deleteGroup(id);
    setGroups((prev) => prev.filter((g) => g.id !== id));
    toast.success("Group deleted");
  };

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
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expense Groups</h1>
          <p className="text-gray-400 text-sm mt-1">Organize expenses into folders</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> New Group
        </Button>
      </div>

      {groups.length === 0 ? (
        <Card className="text-center py-20">
          <FolderOpen className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="font-semibold text-gray-600">No groups yet</p>
          <p className="text-sm text-gray-400 mt-1 mb-6">Create a group to organize your expenses</p>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4" /> Create First Group
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group, i) => {
            const groupExpenses = expenses.filter((e) => e.group_id === group.id);
            const total = groupExpenses.reduce((s, e) => s + e.amount, 0);
            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <Card className="group hover:shadow-md hover:border-violet-200 transition-all duration-200">
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm"
                        style={{ backgroundColor: group.color + "20" }}
                      >
                        {group.icon}
                      </div>
                      <button
                        onClick={() => handleDelete(group.id)}
                        className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="font-bold text-gray-900 mb-0.5">{group.name}</h3>
                    {group.description && (
                      <p className="text-xs text-gray-400 mb-3 line-clamp-1">{group.description}</p>
                    )}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                      <div>
                        <p className="text-lg font-bold text-gray-900">₹{total.toFixed(2)}</p>
                        <p className="text-xs text-gray-400">{groupExpenses.length} expenses</p>
                      </div>
                      <Link
                        to={"/groups/" + group.id}
                        className="flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700"
                      >
                        View <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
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
          <CreateGroupModal
            userId={user!.id}
            onClose={() => setShowModal(false)}
            onCreated={(g) => { setGroups((prev) => [g, ...prev]); setShowModal(false); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CreateGroupModal({
  userId,
  onClose,
  onCreated,
}: {
  userId: string;
  onClose: () => void;
  onCreated: (g: ExpenseGroup) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState(GROUP_ICONS[0]);
  const [color, setColor] = useState(GROUP_COLORS[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const group = await createGroup({ user_id: userId, name, description, icon, color });
      toast.success("Group created!");
      onCreated(group);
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
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Create Group</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Group Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Europe Trip, Monthly Bills..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description (optional)</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
            <div className="flex flex-wrap gap-2">
              {GROUP_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={"w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all " +
                    (icon === ic ? "bg-violet-100 ring-2 ring-violet-500" : "bg-gray-100 hover:bg-gray-200")}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
            <div className="flex flex-wrap gap-2">
              {GROUP_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={"w-7 h-7 rounded-full transition-all " +
                    (color === c ? "ring-2 ring-offset-2 ring-gray-400 scale-110" : "hover:scale-105")}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <Button type="submit" loading={loading} className="w-full justify-center mt-2">
            Create Group
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
