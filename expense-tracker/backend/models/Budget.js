// backend/models/Budget.js
const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Work', 'Other'],
      required: [true, 'Please select a category'],
    },
    amount: {
      type: Number,
      required: [true, 'Please provide a budget amount'],
      min: [0.01, 'Budget must be greater than 0'],
    },
    month: {
      type: String, // Format: "2024-01"
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ensure unique budget per category per user per month
budgetSchema.index({ userId: 1, category: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);