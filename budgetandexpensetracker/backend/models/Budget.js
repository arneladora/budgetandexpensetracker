const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: [true, 'Please provide a category']
  },
  limit: {
    type: Number,
    required: [true, 'Please provide a budget limit']
  },
  spent: {
    type: Number,
    default: 0
  },
  month: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  alertThreshold: {
    type: Number,
    default: 80
  },
  alertsSent: {
    type: Boolean,
    default: false
  },
  notifications: [
    {
      level: {
        type: String,
        enum: ['warning', 'critical'],
        default: 'warning'
      },
      percentage: Number,
      sentAt: Date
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

// Index for faster queries
budgetSchema.index({ userId: 1, month: 1, year: 1, category: 1 });

module.exports = mongoose.model('Budget', budgetSchema);
