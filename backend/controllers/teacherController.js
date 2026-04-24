const TeacherAssignment = require('../models/TeacherAssignment');
const Feedback = require('../models/Feedback');
const FeedbackResponse = require('../models/FeedbackResponse');
const FeedbackQuestion = require('../models/FeedbackQuestion');

// @desc    Get teacher's subject assignments
// @route   GET /api/teacher/subjects
// @access  Teacher
const getMySubjects = async (req, res) => {
  try {
    const assignments = await TeacherAssignment.find({ teacher: req.user._id, isActive: true })
      .populate({
        path: 'subject',
        populate: { path: 'department', select: 'name' },
      })
      .sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get feedback stats for teacher
// @route   GET /api/teacher/stats
// @access  Teacher
const getMyStats = async (req, res) => {
  try {
    const assignments = await TeacherAssignment.find({ teacher: req.user._id });
    const assignmentIds = assignments.map((a) => a._id);

    const totalFeedbacks = await Feedback.countDocuments({
      assignment: { $in: assignmentIds },
    });

    // Average rating across all responses
    const avgResult = await FeedbackResponse.aggregate([
      {
        $lookup: {
          from: 'feedbacks',
          localField: 'feedback',
          foreignField: '_id',
          as: 'feedbackDoc',
        },
      },
      { $unwind: '$feedbackDoc' },
      {
        $match: {
          'feedbackDoc.assignment': { $in: assignmentIds },
        },
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalResponses: { $sum: 1 },
        },
      },
    ]);

    const avgRating = avgResult.length > 0 ? avgResult[0].avgRating.toFixed(2) : 0;
    const totalResponses = avgResult.length > 0 ? avgResult[0].totalResponses : 0;

    res.json({
      totalAssignments: assignments.length,
      totalFeedbacks,
      avgRating: parseFloat(avgRating),
      totalResponses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get detailed feedback for a specific assignment
// @route   GET /api/teacher/assignment/:id/feedback
// @access  Teacher
const getAssignmentFeedback = async (req, res) => {
  try {
    const assignment = await TeacherAssignment.findOne({
      _id: req.params.id,
      teacher: req.user._id,
    });
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const feedbacks = await Feedback.find({ assignment: req.params.id })
      .select('comment submittedAt')
      .sort({ submittedAt: -1 });

    const feedbackIds = feedbacks.map((f) => f._id);

    // Average rating per question
    const questions = await FeedbackQuestion.find({ active: true }).sort({ order: 1 });

    const ratingsPerQuestion = await FeedbackResponse.aggregate([
      { $match: { feedback: { $in: feedbackIds } } },
      {
        $group: {
          _id: '$question',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    const questionMap = {};
    for (const q of questions) {
      questionMap[q._id.toString()] = { text: q.text, category: q.category };
    }

    const ratingDetails = ratingsPerQuestion.map((r) => ({
      questionId: r._id,
      questionText: questionMap[r._id.toString()]?.text || 'Unknown',
      category: questionMap[r._id.toString()]?.category || '',
      avgRating: parseFloat(r.avgRating.toFixed(2)),
      responseCount: r.count,
    }));

    const comments = feedbacks
      .filter((f) => f.comment && f.comment.trim())
      .map((f) => ({ comment: f.comment, submittedAt: f.submittedAt }));

    res.json({
      totalResponses: feedbacks.length,
      ratingDetails,
      comments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get overall teacher report
// @route   GET /api/teacher/report
// @access  Teacher
const getTeacherReport = async (req, res) => {
  try {
    const assignments = await TeacherAssignment.find({ teacher: req.user._id })
      .populate({ path: 'subject', select: 'name code' });

    const report = [];

    for (const assignment of assignments) {
      const feedbacks = await Feedback.find({ assignment: assignment._id });
      const feedbackIds = feedbacks.map((f) => f._id);

      const avgResult = await FeedbackResponse.aggregate([
        { $match: { feedback: { $in: feedbackIds } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } },
      ]);

      report.push({
        assignment: assignment._id,
        subject: assignment.subject,
        section: assignment.section,
        semester: assignment.semester,
        totalFeedbacks: feedbacks.length,
        avgRating: avgResult.length > 0 ? parseFloat(avgResult[0].avgRating.toFixed(2)) : 0,
      });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMySubjects,
  getMyStats,
  getAssignmentFeedback,
  getTeacherReport,
};
