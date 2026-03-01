const express = require('express');
const budgetController = require('../controllers/budgetController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', budgetController.setBudget);
router.get('/', budgetController.getBudgets);
router.get('/check/status', budgetController.checkBudgetStatus);
router.get('/alerts/list', budgetController.getBudgetAlerts);
router.get('/:id', budgetController.getBudget);
router.put('/:id', budgetController.updateBudget);
router.delete('/:id', budgetController.deleteBudget);

module.exports = router;
