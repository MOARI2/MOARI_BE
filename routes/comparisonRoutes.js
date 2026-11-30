const express = require('express');
const router = express.Router();

const comparisonController = require('../controllers/comparisonController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post(
  '/analyze',
  authMiddleware,
  comparisonController.getComparisonData
);

module.exports = router;