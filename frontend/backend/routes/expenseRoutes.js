const express = require("express");
const router = express.Router();
const Expense = require("../models/Expense");

// Add expense
router.post("/", async (req, res) => {
  const expense = new Expense(req.body);
  await expense.save();
  res.json(expense);
});

// Get all
router.get("/", async (req, res) => {
  const data = await Expense.find();
  res.json(data);
});

module.exports = router;