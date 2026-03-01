const mongoose = require('mongoose');

const aiAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  month: String,
  year: Number,
  spendingPatterns: {
    topCategories: [
      {
        category: String,
        amount: Number,
        percentage: Number
      }
    ],
    averageDailySpending: Number,
    spendingTrend: String, // 'increasing', 'decreasing', 'stable'
    volatility: Number
  },
  predictions: {
    nextMonthSpending: Number,
    confidence: Number,
    forecastedByCategory: [
      {
        category: String,
        predicted: Number
      }
    ]
  },
  recommendations: [
    {
      type: String,
      priority: {
        type: String,
        enum: ['high', 'medium', 'low'],
        default: 'medium'
      },
      reasoning: String,
      potentialSavings: Number
    }
  ],
  anomalies: [
    {
      category: String,
      amount: Number,
      date: Date,
      reason: String
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

aiAnalysisSchema.index({ userId: 1, month: 1, year: 1 });

module.exports = mongoose.model('AIAnalysis', aiAnalysisSchema);
