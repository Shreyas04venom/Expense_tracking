import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { parse } from "papaparse";
import type { Expense } from "../lib/supabase";

export function exportToCSV(expenses: Expense[], filename: string = "expenses.csv") {
  const headers = ["Date", "Category", "Amount", "Description", "Merchant", "Group"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    e.description || "",
    e.merchant || "",
    e.group_id || "",
  ]);

  const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToPDF(expenses: Expense[], filename: string = "expenses.pdf") {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.text("Expense Report", 14, 20);

  // Summary
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  doc.setFontSize(12);
  doc.text(`Total Expenses: ₹${total.toFixed(2)}`, 14, 30);
  doc.text(`Period: ${expenses[expenses.length - 1]?.date} to ${expenses[0]?.date}`, 14, 37);
  doc.text(`Total Transactions: ${expenses.length}`, 14, 44);

  // Table
  autoTable(doc, {
    startY: 50,
    head: [["Date", "Category", "Amount", "Description", "Merchant"]],
    body: expenses.map((e) => [
      e.date,
      e.category,
      `₹${e.amount.toFixed(2)}`,
      e.description || "-",
      e.merchant || "-",
    ]),
    theme: "grid",
    headStyles: { fillColor: [124, 58, 237] },
  });

  doc.save(filename);
}

export function importFromCSV(file: File): Promise<Partial<Expense>[]> {
  return new Promise((resolve, reject) => {
    parse(file, {
      header: true,
      complete: (results) => {
        const expenses = results.data.map((row: any) => ({
          date: row.Date || row.date,
          category: row.Category || row.category,
          amount: parseFloat(row.Amount || row.amount),
          description: row.Description || row.description || "",
          merchant: row.Merchant || row.merchant || "",
        }));
        resolve(expenses.filter((e) => e.date && e.category && e.amount));
      },
      error: reject,
    });
  });
}
