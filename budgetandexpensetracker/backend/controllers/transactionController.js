const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

// @desc    Add transaction
// @route   POST /api/transactions
exports.addTransaction = async (req, res, next) => {
  try {
    const { type, amount, category, description, paymentMethod, date, recurringPattern, tags } = req.body;

    if (!type || !amount || !category || !date) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const transaction = await Transaction.create({
      userId: req.user.id,
      type,
      amount,
      category,
      description,
      paymentMethod,
      date,
      recurringPattern,
      tags
    });

    // Update budget if expense
    if (type === 'expense') {
      const transactionDate = new Date(date);
      const month = (transactionDate.getMonth() + 1).toString().padStart(2, '0');
      const year = transactionDate.getFullYear();

      await Budget.findOneAndUpdate(
        { userId: req.user.id, category, month, year },
        { $inc: { spent: amount } },
        { new: true }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Transaction added successfully',
      data: transaction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all transactions
// @route   GET /api/transactions
exports.getTransactions = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;
    let filter = { userId: req.user.id };

    if (type) filter.type = type;
    if (category) filter.category = category;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const startIndex = (page - 1) * limit;
    const total = await Transaction.countDocuments(filter);

    const transactions = await Transaction.find(filter)
      .sort({ date: -1 })
      .skip(startIndex)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: transactions.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: transactions
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single transaction
// @route   GET /api/transactions/:id
exports.getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
exports.updateTransaction = async (req, res, next) => {
  try {
    let transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    const oldAmount = transaction.amount;
    const oldCategory = transaction.category;

    transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Update budget if expense
    if (transaction.type === 'expense') {
      const transactionDate = new Date(transaction.date);
      const month = (transactionDate.getMonth() + 1).toString().padStart(2, '0');
      const year = transactionDate.getFullYear();

      // Update old category budget
      await Budget.findOneAndUpdate(
        { userId: req.user.id, category: oldCategory, month, year },
        { $inc: { spent: -oldAmount } }
      );

      // Update new category budget
      await Budget.findOneAndUpdate(
        { userId: req.user.id, category: transaction.category, month, year },
        { $inc: { spent: transaction.amount } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: transaction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    // Update budget if expense
    if (transaction.type === 'expense') {
      const transactionDate = new Date(transaction.date);
      const month = (transactionDate.getMonth() + 1).toString().padStart(2, '0');
      const year = transactionDate.getFullYear();

      await Budget.findOneAndUpdate(
        { userId: req.user.id, category: transaction.category, month, year },
        { $inc: { spent: -transaction.amount } }
      );
    }

    await Transaction.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get transaction summary
// @route   GET /api/transactions/summary/stats
exports.getTransactionSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let filter = { userId: req.user.id };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(filter);

    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      byCategory: {},
      byPaymentMethod: {}
    };

    transactions.forEach(t => {
      if (t.type === 'income') {
        summary.totalIncome += t.amount;
      } else {
        summary.totalExpense += t.amount;
      }

      // By category
      if (!summary.byCategory[t.category]) {
        summary.byCategory[t.category] = 0;
      }
      summary.byCategory[t.category] += t.amount;

      // By payment method
      if (!summary.byPaymentMethod[t.paymentMethod]) {
        summary.byPaymentMethod[t.paymentMethod] = 0;
      }
      summary.byPaymentMethod[t.paymentMethod] += t.amount;
    });

    summary.balance = summary.totalIncome - summary.totalExpense;

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
