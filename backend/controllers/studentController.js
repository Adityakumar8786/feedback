const TeacherAssignment = require('../models/TeacherAssignment');
const Feedback = require('../models/Feedback');
const FeedbackResponse = require('../models/FeedbackResponse');
const FeedbackQuestion = require('../models/FeedbackQuestion');
const FeedbackWindow = require('../models/FeedbackWindow');

// @desc    Get subjects assigned to student's semester/department
// @route   GET /api/student/subjects
// @access  Student
const getMySubjects = async (req, res) => {
  try {
    const { semester, department } = req.user;

    const filter = { isActive: true };
    if (semester) filter.semester = semester;

    const assignments = await TeacherAssignment.find(filter)
      .populate('teacher', 'name email')
      .populate({
        path: 'subject',
        match: department ? { department } : {},
        populate: { path: 'department', select: 'name code' },
      });

    const validAssignments = assignments.filter((a) => a.subject !== null);

    // Check which ones already have feedback from this student
    const submitted = await Feedback.find({ student: req.user._id }).select('assignment');
    const submittedIds = submitted.map((f) => f.assignment.toString());

    const result = validAssignments.map((a) => ({
      ...a.toObject(),
      feedbackSubmitted: submittedIds.includes(a._id.toString()),
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get active feedback window
// @route   GET /api/student/feedback-window
// @access  Student
const getActiveFeedbackWindow = async (req, res) => {
  try {
    const { semester } = req.user;
    const now = new Date();

    const window = await FeedbackWindow.findOne({
      isOpen: true,
      semester: semester || { $exists: true },
      startDate: { $lte: now },
      endDate: { $gte: now },
    });

    res.json({ isOpen: !!window, window });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit feedback
// @route   POST /api/student/feedback
// @access  Student
const submitFeedback = async (req, res) => {
  try {
    const { assignmentId, responses, comment } = req.body;

    // Check assignment exists
    const assignment = await TeacherAssignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check duplicate
    const existing = await Feedback.findOne({
      student: req.user._id,
      assignment: assignmentId,
    });
    if (existing) {
      return res.status(400).json({ message: 'Feedback already submitted for this subject' });
    }

    // Check feedback window is open
    const { semester } = req.user;
    const now = new Date();
    const window = await FeedbackWindow.findOne({
      isOpen: true,
      semester: semester || { $exists: true },
      startDate: { $lte: now },
      endDate: { $gte: now },
    });

    if (!window) {
      return res.status(403).json({ message: 'Feedback window is not currently open' });
    }

    // Create feedback
    const feedback = await Feedback.create({
      student: req.user._id,
      assignment: assignmentId,
      feedbackWindow: window._id,
      comment,
    });

    // Create responses
    if (responses && responses.length > 0) {
      const feedbackResponses = responses.map((r) => ({
        feedback: feedback._id,
        question: r.questionId,
        rating: r.rating,
      }));
      await FeedbackResponse.insertMany(feedbackResponses);
    }

    res.status(201).json({ message: 'Feedback submitted successfully', feedback });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Feedback already submitted for this subject' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get questions for feedback form
// @route   GET /api/student/questions
// @access  Student
const getFeedbackQuestions = async (req, res) => {
  try {
    const questions = await FeedbackQuestion.find({ active: true }).sort({ order: 1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student's submission history
// @route   GET /api/student/history
// @access  Student
const getMyFeedbackHistory = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ student: req.user._id })
      .populate({
        path: 'assignment',
        populate: [
          { path: 'teacher', select: 'name' },
          { path: 'subject', select: 'name code' },
        ],
      })
      .sort({ submittedAt: -1 });

    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMySubjects,
  getActiveFeedbackWindow,
  submitFeedback,
  getFeedbackQuestions,
  getMyFeedbackHistory,
};
