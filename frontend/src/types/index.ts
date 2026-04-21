export type Category =
  | "Food & Dining"
  | "Transportation"
  | "Shopping"
  | "Entertainment"
  | "Health & Medical"
  | "Housing"
  | "Education"
  | "Travel"
  | "Utilities"
  | "Other";

export const CATEGORIES: Category[] = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Health & Medical",
  "Housing",
  "Education",
  "Travel",
  "Utilities",
  "Other",
];

export const CATEGORY_COLORS: Record<Category, string> = {
  "Food & Dining": "#f97316",
  Transportation: "#3b82f6",
  Shopping: "#a855f7",
  Entertainment: "#ec4899",
  "Health & Medical": "#22c55e",
  Housing: "#eab308",
  Education: "#06b6d4",
  Travel: "#14b8a6",
  Utilities: "#6366f1",
  Other: "#94a3b8",
};

export const CATEGORY_ICONS: Record<Category, string> = {
  "Food & Dining": "🍔",
  Transportation: "🚗",
  Shopping: "🛍️",
  Entertainment: "🎬",
  "Health & Medical": "💊",
  Housing: "🏠",
  Education: "📚",
  Travel: "✈️",
  Utilities: "💡",
  Other: "📦",
};

export const GROUP_ICONS = [
  "📁", "🏖️", "🏢", "🎉", "🚀", "💼", "🏠", "✈️", "🎓", "🏥",
  "🛒", "🎮", "🍽️", "💪", "🌍",
];

export const GROUP_COLORS = [
  "#3b82f6", "#8b5cf6", "#ec4899", "#f97316", "#22c55e",
  "#06b6d4", "#eab308", "#14b8a6", "#6366f1", "#ef4444",
];
