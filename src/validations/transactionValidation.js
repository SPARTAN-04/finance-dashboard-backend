const { check } = require('express-validator');

const createTransactionValidation = [
  check('amount', 'Amount is required and must be a positive number').isFloat({ min: 0.01 }),
  check('type', 'Type must be Income or Expense').isIn(['Income', 'Expense']),
  check('category', 'Category is required').not().isEmpty()
];

const updateTransactionValidation = [
  check('amount', 'Amount must be a positive number').optional().isFloat({ min: 0.01 }),
  check('type', 'Type must be Income or Expense').optional().isIn(['Income', 'Expense']),
  check('category', 'Category cannot be empty if provided').optional().not().isEmpty()
];

module.exports = {
  createTransactionValidation,
  updateTransactionValidation
};
