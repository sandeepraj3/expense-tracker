// backend/controllers/aiController.js
const axios = require('axios');

// @desc    Get AI suggestion for category
// @route   POST /api/ai/suggest-category
// @access  Private
exports.suggestCategory = async (req, res, next) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide description',
      });
    }

    const categories = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Work', 'Other'];

    const prompt = `Based on this expense description: "${description}", suggest the most appropriate category from these options: ${categories.join(', ')}. 
    
    Return ONLY the category name, nothing else.`;

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 10,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const suggestedCategory = response.data.choices[0].message.content.trim();

    // Validate suggested category
    const validCategory = categories.includes(suggestedCategory) ? suggestedCategory : 'Other';

    res.status(200).json({
      success: true,
      suggestion: {
        category: validCategory,
        confidence: 'high',
      },
    });
  } catch (error) {
    console.error('AI API Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Could not get AI suggestion',
      fallback: 'Other',
    });
  }
};

// @desc    Get AI spending insights
// @route   GET /api/ai/insights
// @access  Private
exports.getInsights = async (req, res, next) => {
  try {
    const Expense = require('../models/Expense');

    const expenses = await Expense.find({ userId: req.user.id });

    if (expenses.length === 0) {
      return res.status(200).json({
        success: true,
        insights: {
          message: 'Start tracking expenses to get AI insights',
        },
      });
    }

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const avgExpense = totalSpent / expenses.length;
    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentMonthExpenses = expenses.filter(
      (e) => e.date.toISOString().slice(0, 7) === currentMonth
    );
    const monthTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

    const categoryBreakdown = {};
    expenses.forEach((expense) => {
      categoryBreakdown[expense.category] =
        (categoryBreakdown[expense.category] || 0) + expense.amount;
    });

    const topCategory = Object.keys(categoryBreakdown).reduce((a, b) =>
      categoryBreakdown[a] > categoryBreakdown[b] ? a : b
    );

    const prompt = `Based on these spending statistics:
    - Total spent: $${totalSpent.toFixed(2)}
    - Average expense: $${avgExpense.toFixed(2)}
    - This month total: $${monthTotal.toFixed(2)}
    - Top category: ${topCategory} ($${categoryBreakdown[topCategory].toFixed(2)})
    
    Provide 2-3 brief, actionable spending insights in a casual tone. Keep it under 100 words.`;

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 150,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const insights = response.data.choices[0].message.content.trim();

    res.status(200).json({
      success: true,
      insights: {
        message: insights,
        stats: {
          totalSpent: parseFloat(totalSpent.toFixed(2)),
          monthTotal: parseFloat(monthTotal.toFixed(2)),
          topCategory,
        },
      },
    });
  } catch (error) {
    console.error('AI API Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Could not generate insights',
    });
  }
};