// backend/controllers/budgetController.js
const Budget = require("../models/Budget");
const Expense = require("../models/Expense");

// @desc    Get all budgets for current month
// @route   GET /api/budget
// @access  Private
exports.getBudgets = async (req, res, next) => {
  try {
    const currentMonth = new Date().toISOString().slice(0, 7);

    const budgets = await Budget.find({
      userId: req.user.id,
      month: currentMonth,
    });

    // Add current spending for each budget
    const budgetsWithSpending = await Promise.all(
      budgets.map(async (budget) => {
        const startDate = new Date(`${budget.month}-01`);
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1);

        const expenses = await Expense.find({
          userId: req.user.id,
          category: budget.category,
          date: { $gte: startDate, $lt: endDate },
        });

        const spent = expenses.reduce((sum, e) => sum + e.amount, 0);

        return {
          ...budget.toObject(),
          spent: parseFloat(spent.toFixed(2)),
          remaining: parseFloat(Math.max(0, budget.amount - spent).toFixed(2)),
        };
      }),
    );

    res.status(200).json({
      success: true,
      budgets: budgetsWithSpending,
    });
  } catch (error) {
    console.error("Budget error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create budget
// @route   POST /api/budget
// @access  Private
exports.createBudget = async (req, res, next) => {
  try {
    const { category, amount } = req.body;

    if (!category || !amount) {
      return res.status(400).json({
        success: false,
        message: "Please provide category and amount",
      });
    }

    const currentMonth = new Date().toISOString().slice(0, 7);

    const budget = await Budget.create({
      userId: req.user.id,
      category,
      amount,
      month: currentMonth,
    });

    res.status(201).json({
      success: true,
      budget,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Budget already exists for this category this month",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update budget
// @route   PUT /api/budget/:id
// @access  Private
exports.updateBudget = async (req, res, next) => {
  try {
    let budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Budget not found",
      });
    }

    if (budget.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    budget = await Budget.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      budget,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete budget
// @route   DELETE /api/budget/:id
// @access  Private
exports.deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Budget not found",
      });
    }

    if (budget.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    await Budget.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Budget deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
