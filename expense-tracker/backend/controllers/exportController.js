// backend/controllers/exportController.js
const Expense = require('../models/Expense');

// @desc    Export expenses to CSV
// @route   GET /api/export/csv
// @access  Private
exports.exportCSV = async (req, res, next) => {
  try {
    const { startDate, endDate, category } = req.query;

    let filter = { userId: req.user.id };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    if (category) {
      filter.category = category;
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });

    // Create CSV header
    let csv = 'Date,Description,Amount,Category,Notes\n';

    // Add data rows
    expenses.forEach((expense) => {
      const date = expense.date.toISOString().split('T')[0];
      const description = `"${expense.description.replace(/"/g, '""')}"`;
      const notes = `"${(expense.notes || '').replace(/"/g, '""')}"`;
      csv += `${date},${description},${expense.amount},${expense.category},${notes}\n`;
    });

    // Send CSV file
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="expenses.csv"');
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};