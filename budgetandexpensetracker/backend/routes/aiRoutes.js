const express = require('express');
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/analysis', aiController.analyzeSpendingPatterns);
router.get('/predict', aiController.predictSpending);
router.get('/recommendations', aiController.getRecommendations);
router.post('/categorize', aiController.categorizeTransaction);

module.exports = router;
