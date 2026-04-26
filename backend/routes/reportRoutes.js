const express = require('express');
const router = express.Router();
const { getMonthlySummary, getTrend } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/summary', getMonthlySummary);
router.get('/trend', getTrend);

module.exports = router;
