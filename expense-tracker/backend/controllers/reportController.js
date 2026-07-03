// backend/controllers/reportController.js
const Expense = require('../models/Expense');

// @desc    Get monthly report
// @route   GET /api/reports/monthly
// @access  Private
exports.getMonthlyReport = async (req, res, next) => {
  try {
    const { month } = req.query; // Format: "2024-01"

    if (!month) {
      return res.status(400).json({
        success: false,
        message: 'Please provide month (format: YYYY-MM)',
      });
    }

    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const expenses = await Expense.find({
      userId: req.user.id,
      date: { $gte: startDate, $lt: endDate },
    });

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryBreakdown = {};
    expenses.forEach((expense) => {
      categoryBreakdown[expense.category] =
        (categoryBreakdown[expense.category] || 0) + expense.amount;
    });

    // Get previous month for comparison
    const prevMonthStart = new Date(startDate);
    prevMonthStart.setMonth(prevMonthStart.getMonth() - 1);
    const prevMonthEnd = new Date(prevMonthStart);
    prevMonthEnd.setMonth(prevMonthEnd.getMonth() + 1);

    const prevMonthExpenses = await Expense.find({
      userId: req.user.id,
      date: { $gte: prevMonthStart, $lt: prevMonthEnd },
    });

    const prevMonthTotal = prevMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const percentageChange = prevMonthTotal > 0 
      ? ((totalSpent - prevMonthTotal) / prevMonthTotal * 100).toFixed(2)
      : 0;

    res.status(200).json({
      success: true,
      report: {
        month,
        totalExpenses: expenses.length,
        totalSpent: parseFloat(totalSpent.toFixed(2)),
        categoryBreakdown,
        previousMonthTotal: parseFloat(prevMonthTotal.toFixed(2)),
        percentageChange: parseFloat(percentageChange),
        trend: percentageChange > 0 ? 'up' : percentageChange < 0 ? 'down' : 'same',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get yearly report
// @route   GET /api/reports/yearly
// @access  Private
exports.getYearlyReport = async (req, res, next) => {
  try {
    const { year } = req.query;

    if (!year) {
      return res.status(400).json({
        success: false,
        message: 'Please provide year (format: YYYY)',
      });
    }

    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${parseInt(year) + 1}-01-01`);

    const expenses = await Expense.find({
      userId: req.user.id,
      date: { $gte: startDate, $lt: endDate },
    });

    // Group by month
    const monthlyData = {};
    const categoryData = {};

    expenses.forEach((expense) => {
      const monthKey = expense.date.toISOString().slice(0, 7);
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + expense.amount;
      categoryData[expense.category] = (categoryData[expense.category] || 0) + expense.amount;
    });

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

    res.status(200).json({
      success: true,
      report: {
        year,
        totalExpenses: expenses.length,
        totalSpent: parseFloat(totalSpent.toFixed(2)),
        monthlyBreakdown: monthlyData,
        categoryBreakdown: categoryData,
        averageMonthly: parseFloat((totalSpent / 12).toFixed(2)),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};