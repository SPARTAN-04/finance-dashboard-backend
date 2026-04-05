const Transaction = require('../models/Transaction');

const createTransaction = async (data, userId) => {
  return await Transaction.create({ ...data, createdBy: userId });
};

const getTransactions = async (query = {}) => {
  let { page = 1, limit = 10, type, category, startDate, endDate } = query;
  
  // Explicit casting for safety
  page = Math.max(Number(page) || 1, 1);
  limit = Math.max(Number(limit) || 10, 1);

  const filter = {};
  
  if (type) filter.type = type;
  if (category) filter.category = category;
  
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  const skip = (page - 1) * limit;

  const transactions = await Transaction.find(filter)
    .populate('createdBy', 'name email')
    .sort({ date: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Transaction.countDocuments(filter);

  return {
    transactions,
    page,
    pages: Math.ceil(total / limit),
    total,
  };
};

const getTransactionById = async (id) => {
  return await Transaction.findById(id).populate('createdBy', 'name email');
};

const updateTransaction = async (id, data) => {
  const transaction = await Transaction.findById(id);
  if (!transaction) throw new Error('Transaction not found');

  Object.assign(transaction, data);
  await transaction.save();
  return transaction;
};

const deleteTransaction = async (id) => {
  const transaction = await Transaction.findById(id);
  if (!transaction) throw new Error('Transaction not found');
  
  transaction.isDeleted = true; // Soft delete
  await transaction.save();
  return { message: 'Transaction removed' };
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};
