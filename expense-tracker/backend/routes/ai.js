// backend/routes/ai.js
const express = require('express');
const {
  suggestCategory,
  getInsights,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/suggest-category', suggestCategory);
router.get('/insights', getInsights);

module.exports = router;