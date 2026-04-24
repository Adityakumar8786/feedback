const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getMySubjects,
  getMyStats,
  getAssignmentFeedback,
  getTeacherReport,
} = require('../controllers/teacherController');

router.use(protect, authorize('teacher'));

router.get('/subjects', getMySubjects);
router.get('/stats', getMyStats);
router.get('/report', getTeacherReport);
router.get('/assignment/:id/feedback', getAssignmentFeedback);

module.exports = router;
