const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDepartmentAnalytics,
  getTeacherRankings,
  getSubjectFeedback,
  exportReport,
} = require('../controllers/hodController');

router.use(protect, authorize('hod'));

router.get('/analytics', getDepartmentAnalytics);
router.get('/teacher-rankings', getTeacherRankings);
router.get('/subject-feedback', getSubjectFeedback);
router.get('/export', exportReport);

module.exports = router;
