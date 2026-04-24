const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getMySubjects,
  getActiveFeedbackWindow,
  submitFeedback,
  getFeedbackQuestions,
  getMyFeedbackHistory,
} = require('../controllers/studentController');

router.use(protect, authorize('student'));

router.get('/subjects', getMySubjects);
router.get('/feedback-window', getActiveFeedbackWindow);
router.get('/questions', getFeedbackQuestions);
router.post('/feedback', submitFeedback);
router.get('/history', getMyFeedbackHistory);

module.exports = router;
