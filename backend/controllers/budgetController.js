const Budget = require('../models/Budget');

// GET /api/budgets?month=2025-04
const getBudgets = async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const budgets = await Budget.find({ userId: req.user._id, month });
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/budgets (upsert)
const upsertBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;
    if (!category || !limit || !month)
      return res.status(400).json({ message: 'category, limit and month are required' });

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, category, month },
      { limit },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(201).json(budget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/budgets/:id
const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json({ message: 'Budget removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getBudgets, upsertBudget, deleteBudget };
