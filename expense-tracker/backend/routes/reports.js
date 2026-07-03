// backend/routes/reports.js
const express = require('express');
const {
  getMonthlyReport,
  getYearlyReport,
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/monthly', getMonthlyReport);
router.get('/yearly', getYearlyReport);

module.exports = router;