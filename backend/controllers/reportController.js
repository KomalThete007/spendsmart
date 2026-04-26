const Transaction = require('../models/Transaction');

// GET /api/reports/summary?month=2025-04
const getMonthlySummary = async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const [year, mon] = month.split('-');
    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 1);

    const summary = await Transaction.aggregate([
      { $match: { userId: req.user._id, date: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    const byCategory = {};

    summary.forEach(({ _id, total }) => {
      if (_id.type === 'income') totalIncome += total;
      else totalExpense += total;

      if (_id.type === 'expense') {
        byCategory[_id.category] = (byCategory[_id.category] || 0) + total;
      }
    });

    res.json({ totalIncome, totalExpense, balance: totalIncome - totalExpense, byCategory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reports/trend  - last 6 months income vs expense
const getTrend = async (req, res) => {
  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const trend = await Transaction.aggregate([
      { $match: { userId: req.user._id, date: { $gte: start } } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        income: 0,
        expense: 0,
      });
    }

    trend.forEach(({ _id, total }) => {
      const m = months.find((x) => x.year === _id.year && x.month === _id.month);
      if (m) m[_id.type] = total;
    });

    res.json(months);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getMonthlySummary, getTrend };
