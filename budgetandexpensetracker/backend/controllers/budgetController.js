const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

// @desc    Set budget
// @route   POST /api/budgets
exports.setBudget = async (req, res, next) => {
  try {
    const { category, limit, month, year, alertThreshold } = req.body;

    if (!category || !limit || !month || !year) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    // Check if budget already exists
    let budget = await Budget.findOne({
      userId: req.user.id,
      category,
      month,
      year
    });

    if (budget) {
      budget.limit = limit;
      budget.alertThreshold = alertThreshold || 80;
      await budget.save();
    } else {
      budget = await Budget.create({
        userId: req.user.id,
        category,
        limit,
        month,
        year,
        alertThreshold: alertThreshold || 80
      });
    }

    res.status(201).json({
      success: true,
      message: 'Budget set successfully',
      data: budget
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get budgets
// @route   GET /api/budgets
exports.getBudgets = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    let filter = { userId: req.user.id };
    if (month) filter.month = month;
    if (year) filter.year = parseInt(year);

    const budgets = await Budget.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: budgets.length,
      data: budgets
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single budget
// @route   GET /api/budgets/:id
exports.getBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }

    res.status(200).json({
      success: true,
      data: budget
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update budget
// @route   PUT /api/budgets/:id
exports.updateBudget = async (req, res, next) => {
  try {
    let budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }

    budget = await Budget.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Budget updated successfully',
      data: budget
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
exports.deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }

    await Budget.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Budget deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Check budget status
// @route   GET /api/budgets/check/status
exports.checkBudgetStatus = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const budgets = await Budget.find({
      userId: req.user.id,
      month,
      year
    });

    const status = budgets.map(budget => {
      const percentageUsed = (budget.spent / budget.limit) * 100;
      let level = 'ok';

      if (percentageUsed >= 100) {
        level = 'overbudget';
      } else if (percentageUsed >= budget.alertThreshold) {
        level = 'warning';
      }

      return {
        ...budget.toObject(),
        percentageUsed: parseFloat(percentageUsed.toFixed(2)),
        remaining: budget.limit - budget.spent,
        level
      };
    });

    res.status(200).json({
      success: true,
      data: status
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get budget alerts
// @route   GET /api/budgets/alerts/list
exports.getBudgetAlerts = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.user.id });

    const alerts = [];

    budgets.forEach(budget => {
      const percentageUsed = (budget.spent / budget.limit) * 100;

      if (percentageUsed >= budget.alertThreshold) {
        alerts.push({
          budgetId: budget._id,
          category: budget.category,
          message: `${budget.category} budget is at ${percentageUsed.toFixed(1)}% (${budget.spent}/${budget.limit})`,
          level: percentageUsed >= 100 ? 'critical' : 'warning',
          month: budget.month,
          year: budget.year
        });
      }
    });

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
