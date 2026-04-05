const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { validateOptions } = require('../middlewares/errorMiddleware');
const { createTransactionValidation, updateTransactionValidation } = require('../validations/transactionValidation');

router.use(protect);

router.route('/')
  .get(authorize('Analyst', 'Admin'), getTransactions)
  .post(authorize('Admin'), createTransactionValidation, validateOptions, createTransaction);

router.route('/:id')
  .get(authorize('Analyst', 'Admin'), getTransactionById)
  .put(authorize('Admin'), updateTransactionValidation, validateOptions, updateTransaction)
  .delete(authorize('Admin'), deleteTransaction);

module.exports = router;
