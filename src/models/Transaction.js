const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    type: {
      type: String,
      enum: ['Income', 'Expense'],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Indexes to speed up queries, such as for the dashboard
transactionSchema.index({ date: -1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ category: 1 });
transactionSchema.index({ createdBy: 1 });

// Soft delete middleware
// We automatically exclude soft-deleted records from standard find queries
transactionSchema.pre('find', function () {
  this.where({ isDeleted: false });
});
transactionSchema.pre('findOne', function () {
  this.where({ isDeleted: false });
});
transactionSchema.pre('countDocuments', function () {
  this.where({ isDeleted: false });
});
transactionSchema.pre('aggregate', function () {
  this.pipeline().unshift({ $match: { isDeleted: false } });
});

module.exports = mongoose.model('Transaction', transactionSchema);
