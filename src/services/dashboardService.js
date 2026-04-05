const Transaction = require('../models/Transaction');

const getDashboardSummary = async () => {
  // 1. Aggregate total income and expenses
  // NOTE: The `isDeleted: false` condition is automatically injected by the 
  // pre('aggregate') lifecycle hook defined in the Transaction model to handle soft-deletes.
  const totals = await Transaction.aggregate([
    {
      $group: {
        _id: '$type',
        totalAmt: { $sum: '$amount' },
      },
    },
  ]);

  let totalIncome = 0;
  let totalExpense = 0;

  totals.forEach((t) => {
    if (t._id === 'Income') totalIncome = t.totalAmt;
    if (t._id === 'Expense') totalExpense = t.totalAmt;
  });

  const netBalance = totalIncome - totalExpense;

  // 2. Category-wise expenses
  // Groups only the expense records to visualize spending grouped by category.
  const categoryExpenses = await Transaction.aggregate([
    { $match: { type: 'Expense' } }, 
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
  ]);

  // 3. Recent 5 transactions
  const recentTransactions = await Transaction.find()
    .sort({ date: -1 })
    .limit(5)
    .populate('createdBy', 'name email');

  // 4. Monthly trends (for the last 6 months)
  // Reconstructs data chronologically based on Year + Month groups 
  // to power time-series charts efficiently.
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  sixMonthsAgo.setDate(1); // Reset to the start of the month

  const monthlyTrends = await Transaction.aggregate([
    { $match: { date: { $gte: sixMonthsAgo } } },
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

  return {
    overview: {
      totalIncome,
      totalExpense,
      netBalance,
    },
    categoryExpenses,
    monthlyTrends,
    recentTransactions,
  };
};

module.exports = {
  getDashboardSummary,
};
