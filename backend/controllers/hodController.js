const User = require('../models/User');
const TeacherAssignment = require('../models/TeacherAssignment');
const Feedback = require('../models/Feedback');
const FeedbackResponse = require('../models/FeedbackResponse');
const Subject = require('../models/Subject');
const Department = require('../models/Department');

// @desc    Get department analytics for HOD
// @route   GET /api/hod/analytics
// @access  HOD
const getDepartmentAnalytics = async (req, res) => {
  try {
    const departmentId = req.user.department._id || req.user.department;

    const totalTeachers = await User.countDocuments({ role: 'teacher', department: departmentId });
    const totalStudents = await User.countDocuments({ role: 'student', department: departmentId });
    const totalSubjects = await Subject.countDocuments({ department: departmentId });

    const assignments = await TeacherAssignment.find().populate({
      path: 'subject',
      match: { department: departmentId },
    });

    const validAssignments = assignments.filter((a) => a.subject !== null);
    const assignmentIds = validAssignments.map((a) => a._id);

    const totalFeedbacks = await Feedback.countDocuments({
      assignment: { $in: assignmentIds },
    });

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
      { $match: { 'feedbackDoc.assignment': { $in: assignmentIds } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } },
    ]);

    const avgRating = avgResult.length > 0 ? parseFloat(avgResult[0].avgRating.toFixed(2)) : 0;

    res.json({
      totalTeachers,
      totalStudents,
      totalSubjects,
      totalFeedbacks,
      avgRating,
      totalAssignments: validAssignments.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get teacher rankings for HOD's department
// @route   GET /api/hod/teacher-rankings
// @access  HOD
const getTeacherRankings = async (req, res) => {
  try {
    const departmentId = req.user.department._id || req.user.department;

    const teachers = await User.find({ role: 'teacher', department: departmentId }).select('name email');

    const rankings = [];

    for (const teacher of teachers) {
      const assignments = await TeacherAssignment.find({ teacher: teacher._id }).populate({
        path: 'subject',
        match: { department: departmentId },
      });

      const validAssignments = assignments.filter((a) => a.subject !== null);
      const assignmentIds = validAssignments.map((a) => a._id);

      const feedbackCount = await Feedback.countDocuments({ assignment: { $in: assignmentIds } });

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
        { $match: { 'feedbackDoc.assignment': { $in: assignmentIds } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } },
      ]);

      rankings.push({
        teacher: { _id: teacher._id, name: teacher.name, email: teacher.email },
        totalAssignments: validAssignments.length,
        totalFeedbacks: feedbackCount,
        avgRating: avgResult.length > 0 ? parseFloat(avgResult[0].avgRating.toFixed(2)) : 0,
      });
    }

    rankings.sort((a, b) => b.avgRating - a.avgRating);

    res.json(rankings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get subject-wise feedback for HOD
// @route   GET /api/hod/subject-feedback
// @access  HOD
const getSubjectFeedback = async (req, res) => {
  try {
    const departmentId = req.user.department._id || req.user.department;

    const subjects = await Subject.find({ department: departmentId });
    const result = [];

    for (const subject of subjects) {
      const assignments = await TeacherAssignment.find({ subject: subject._id });
      const assignmentIds = assignments.map((a) => a._id);

      const feedbackCount = await Feedback.countDocuments({ assignment: { $in: assignmentIds } });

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
        { $match: { 'feedbackDoc.assignment': { $in: assignmentIds } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } },
      ]);

      result.push({
        subject: { _id: subject._id, name: subject.name, code: subject.code, semester: subject.semester },
        feedbackCount,
        avgRating: avgResult.length > 0 ? parseFloat(avgResult[0].avgRating.toFixed(2)) : 0,
      });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Export department report
// @route   GET /api/hod/export
// @access  HOD
const exportReport = async (req, res) => {
  try {
    const departmentId = req.user.department._id || req.user.department;
    const department = await Department.findById(departmentId);

    const teachers = await User.find({ role: 'teacher', department: departmentId }).select('name email');
    const rows = [['Teacher Name', 'Email', 'Subject', 'Section', 'Semester', 'Feedbacks', 'Avg Rating']];

    for (const teacher of teachers) {
      const assignments = await TeacherAssignment.find({ teacher: teacher._id }).populate({
        path: 'subject',
        match: { department: departmentId },
        select: 'name code',
      });

      const validAssignments = assignments.filter((a) => a.subject !== null);

      for (const assignment of validAssignments) {
        const feedbacks = await Feedback.find({ assignment: assignment._id });
        const feedbackIds = feedbacks.map((f) => f._id);

        const avgResult = await FeedbackResponse.aggregate([
          { $match: { feedback: { $in: feedbackIds } } },
          { $group: { _id: null, avgRating: { $avg: '$rating' } } },
        ]);

        rows.push([
          teacher.name,
          teacher.email,
          assignment.subject.name,
          assignment.section,
          assignment.semester,
          feedbacks.length,
          avgResult.length > 0 ? avgResult[0].avgRating.toFixed(2) : '0',
        ]);
      }
    }

    const csv = rows.map((r) => r.join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${department.code}_report.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDepartmentAnalytics,
  getTeacherRankings,
  getSubjectFeedback,
  exportReport,
};
