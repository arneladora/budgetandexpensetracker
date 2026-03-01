const Transaction = require('../models/Transaction');
const AIAnalysis = require('../models/AIAnalysis');

// Simple AI functions for categorization and prediction
const categories = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Utilities',
  'Healthcare',
  'Education',
  'Salary',
  'Other'
];

// Naive Bayes-like categorization
const categorizeExpense = (description) => {
  const keywords = {
    'Food & Dining': ['restaurant', 'cafe', 'pizza', 'burger', 'grocery', 'food', 'lunch', 'dinner', 'breakfast'],
    'Transportation': ['uber', 'taxi', 'gas', 'fuel', 'bus', 'train', 'metro', 'car', 'parking', 'vehicle'],
    'Shopping': ['amazon', 'mall', 'store', 'shop', 'clothes', 'apparel', 'purchase', 'retail'],
    'Entertainment': ['movie', 'cinema', 'game', 'concert', 'sports', 'club', 'theatre', 'ticket', 'entertainment'],
    'Utilities': ['electric', 'water', 'internet', 'phone', 'gas', 'utility', 'bill'],
    'Healthcare': ['doctor', 'hospital', 'pharmacy', 'medicine', 'health', 'clinic', 'dental'],
    'Education': ['school', 'course', 'book', 'tuition', 'education', 'learning', 'university'],
  };

  const desc = description.toLowerCase();
  let bestMatch = 'Other';
  let bestScore = 0;

  for (const [category, words] of Object.entries(keywords)) {
    const score = words.filter(word => desc.includes(word)).length;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = category;
    }
  }

  return bestMatch;
};

// @desc    Analyze spending patterns
// @route   GET /api/ai/analysis
exports.analyzeSpendingPatterns = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const transactions = await Transaction.find({
      userId: req.user.id,
      type: 'expense',
      date: { $gte: startDate, $lte: endDate }
    });

    // Calculate spending by category
    const categorySpending = {};
    let totalSpending = 0;

    transactions.forEach(t => {
      categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
      totalSpending += t.amount;
    });

    // Get top categories
    const topCategories = Object.entries(categorySpending)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: parseFloat(((amount / totalSpending) * 100).toFixed(2))
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // Calculate daily spending
    const dailySpending = (totalSpending / endDate.getDate()).toFixed(2);

    // Detect spending trend
    const firstHalf = transactions.filter(t => t.date.getDate() <= 15);
    const secondHalf = transactions.filter(t => t.date.getDate() > 15);
    const firstHalfTotal = firstHalf.reduce((sum, t) => sum + t.amount, 0);
    const secondHalfTotal = secondHalf.reduce((sum, t) => sum + t.amount, 0);

    let spendingTrend = 'stable';
    if (secondHalfTotal > firstHalfTotal * 1.1) {
      spendingTrend = 'increasing';
    } else if (secondHalfTotal < firstHalfTotal * 0.9) {
      spendingTrend = 'decreasing';
    }

    // Calculate volatility (simple standard deviation)
    const dailyAmounts = {};
    transactions.forEach(t => {
      const day = t.date.getDate();
      dailyAmounts[day] = (dailyAmounts[day] || 0) + t.amount;
    });

    const amounts = Object.values(dailyAmounts);
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length || 0;
    const volatility = amounts.length > 1
      ? Math.sqrt(amounts.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / amounts.length)
      : 0;

    const analysis = {
      month,
      year,
      spendingPatterns: {
        topCategories,
        averageDailySpending: parseFloat(dailySpending),
        spendingTrend,
        volatility: parseFloat(volatility.toFixed(2))
      }
    };

    res.status(200).json({
      success: true,
      data: analysis
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Predict next month spending
// @route   GET /api/ai/predict
exports.predictSpending = async (req, res, next) => {
  try {
    const { months = 3 } = req.query;
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    // Get historical data
    const historyData = [];
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(currentYear, currentMonth - i - 1, 1);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      const transactions = await Transaction.find({
        userId: req.user.id,
        type: 'expense',
        date: {
          $gte: new Date(year, month - 1, 1),
          $lte: new Date(year, month, 0)
        }
      });

      const total = transactions.reduce((sum, t) => sum + t.amount, 0);
      historyData.push({ month, year, total });
    }

    // Simple exponential smoothing for prediction
    const alpha = 0.3;
    let forecast = historyData[0].total;
    for (let i = 1; i < historyData.length; i++) {
      forecast = alpha * historyData[i].total + (1 - alpha) * forecast;
    }

    const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
    const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;

    // Get category-wise prediction
    const currentMonthTransactions = await Transaction.find({
      userId: req.user.id,
      type: 'expense',
      date: {
        $gte: new Date(currentYear, currentMonth - 1, 1),
        $lte: new Date(currentYear, currentMonth, 0)
      }
    });

    const categorySpending = {};
    currentMonthTransactions.forEach(t => {
      categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
    });

    const forecastedByCategory = Object.entries(categorySpending)
      .map(([category, amount]) => ({
        category,
        predicted: parseFloat((amount * (forecast / (historyData[historyData.length - 1].total || 1))).toFixed(2))
      }));

    res.status(200).json({
      success: true,
      data: {
        nextMonth,
        nextYear,
        predictedTotalSpending: parseFloat(forecast.toFixed(2)),
        confidence: 0.75,
        forecastedByCategory,
        historicalData: historyData
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get recommendations
// @route   GET /api/ai/recommendations
exports.getRecommendations = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const transactions = await Transaction.find({
      userId: req.user.id,
      type: 'expense',
      date: { $gte: startDate, $lte: endDate }
    });

    const recommendations = [];
    const categorySpending = {};
    let totalSpending = 0;

    transactions.forEach(t => {
      categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
      totalSpending += t.amount;
    });

    // Recommendation 1: High spending categories
    const highestCategory = Object.entries(categorySpending)
      .sort((a, b) => b[1] - a[1])[0];

    if (highestCategory && (highestCategory[1] / totalSpending) > 0.3) {
      recommendations.push({
        type: 'high_spending_category',
        priority: 'high',
        reasoning: `Your highest expense is ${highestCategory[0]} at ${((highestCategory[1] / totalSpending) * 100).toFixed(1)}% of total spending`,
        potentialSavings: parseFloat((highestCategory[1] * 0.1).toFixed(2))
      });
    }

    // Recommendation 2: Fluctuating spending
    const dailyAmounts = {};
    transactions.forEach(t => {
      const day = t.date.getDate();
      dailyAmounts[day] = (dailyAmounts[day] || 0) + t.amount;
    });

    const amounts = Object.values(dailyAmounts);
    if (amounts.length > 1) {
      const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
      const variance = amounts.reduce((v, a) => v + Math.pow(a - avg, 2), 0) / amounts.length;
      const stdDev = Math.sqrt(variance);

      if (stdDev > avg * 0.5) {
        recommendations.push({
          type: 'fluctuating_spending',
          priority: 'medium',
          reasoning: 'Your spending varies significantly day to day. Consider budgeting daily limits',
          potentialSavings: parseFloat((totalSpending * 0.05).toFixed(2))
        });
      }
    }

    // Recommendation 3: Recurring expenses
    const recurringExpenses = transactions.filter(t => t.recurringPattern !== 'none');
    if (recurringExpenses.length > 0) {
      const recurringTotal = recurringExpenses.reduce((sum, t) => sum + t.amount, 0);
      recommendations.push({
        type: 'track_recurring',
        priority: 'low',
        reasoning: `You have ${recurringExpenses.length} recurring expenses totaling $${recurringTotal.toFixed(2)}/month`,
        potentialSavings: 0
      });
    }

    res.status(200).json({
      success: true,
      count: recommendations.length,
      data: recommendations
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auto-categorize transaction
// @route   POST /api/ai/categorize
exports.categorizeTransaction = async (req, res, next) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({ success: false, message: 'Please provide description' });
    }

    const category = categorizeExpense(description);

    res.status(200).json({
      success: true,
      data: {
        suggestedCategory: category,
        confidence: 0.85
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
