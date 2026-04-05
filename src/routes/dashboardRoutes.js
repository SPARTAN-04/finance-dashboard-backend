const express = require('express');
const router = express.Router();
const { getDashboardSummary } = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.use(protect);

// Viewers, Analysts, and Admins can all access the dashboard summary
router.get('/summary', authorize('Viewer', 'Analyst', 'Admin'), getDashboardSummary);

module.exports = router;
