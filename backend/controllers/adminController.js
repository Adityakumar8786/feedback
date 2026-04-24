const User = require('../models/User');
const Department = require('../models/Department');
const Subject = require('../models/Subject');
const TeacherAssignment = require('../models/TeacherAssignment');
const FeedbackWindow = require('../models/FeedbackWindow');
const Feedback = require('../models/Feedback');
const FeedbackResponse = require('../models/FeedbackResponse');
const FeedbackQuestion = require('../models/FeedbackQuestion');
const csv = require('csv-parse');
const fs = require('fs');

// ==================== DEPARTMENTS ====================

const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createDepartment = async (req, res) => {
  try {
    const { name, code } = req.body;
    const department = await Department.create({ name, code });
    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!department) return res.status(404).json({ message: 'Department not found' });
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) return res.status(404).json({ message: 'Department not found' });
    res.json({ message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== SUBJECTS ====================

const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().populate('department', 'name code').sort({ code: 1 });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createSubject = async (req, res) => {
  try {
    const subject = await Subject.create(req.body);
    await subject.populate('department', 'name code');
    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('department', 'name code');
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    res.json({ message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== USERS ====================

const getUsers = async (req, res) => {
  try {
    const { role, department } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (department) filter.department = department;

    const users = await User.find(filter)
      .populate('department', 'name code')
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, semester, userId } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const user = await User.create({ userId, name, email, password, role, department, semester });
    await user.populate('department', 'name code');
    res.status(201).json({
      _id: user._id,
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      semester: user.semester,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .select('-password')
      .populate('department', 'name code');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== ASSIGNMENTS ====================

const getAssignments = async (req, res) => {
  try {
    const assignments = await TeacherAssignment.find()
      .populate('teacher', 'name email')
      .populate({ path: 'subject', populate: { path: 'department', select: 'name' } })
      .sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createAssignment = async (req, res) => {
  try {
    const assignment = await TeacherAssignment.create(req.body);
    await assignment.populate('teacher', 'name email');
    await assignment.populate({ path: 'subject', populate: { path: 'department', select: 'name' } });
    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteAssignment = async (req, res) => {
  try {
    const assignment = await TeacherAssignment.findByIdAndDelete(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json({ message: 'Assignment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== FEEDBACK WINDOW ====================

const getFeedbackWindows = async (req, res) => {
  try {
    const windows = await FeedbackWindow.find()
      .populate('openedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(windows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createFeedbackWindow = async (req, res) => {
  try {
    const { semester, academicYear, startDate, endDate, label } = req.body;
    const window = await FeedbackWindow.create({
      semester,
      academicYear,
      startDate,
      endDate,
      label,
      isOpen: true,
      openedBy: req.user._id,
    });
    res.status(201).json(window);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const toggleFeedbackWindow = async (req, res) => {
  try {
    const window = await FeedbackWindow.findById(req.params.id);
    if (!window) return res.status(404).json({ message: 'Feedback window not found' });
    window.isOpen = !window.isOpen;
    await window.save();
    res.json(window);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== FEEDBACK QUESTIONS ====================

const getQuestions = async (req, res) => {
  try {
    const questions = await FeedbackQuestion.find().sort({ order: 1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createQuestion = async (req, res) => {
  try {
    const question = await FeedbackQuestion.create(req.body);
    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const question = await FeedbackQuestion.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await FeedbackQuestion.findByIdAndDelete(req.params.id);
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json({ message: 'Question deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== REPORTS ====================

const getAdminReport = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalDepartments = await Department.countDocuments();
    const totalSubjects = await Subject.countDocuments();
    const totalFeedbacks = await Feedback.countDocuments();
    const totalAssignments = await TeacherAssignment.countDocuments();

    // Feedback per department
    const feedbackByDept = await Feedback.aggregate([
      {
        $lookup: {
          from: 'teacherassignments',
          localField: 'assignment',
          foreignField: '_id',
          as: 'assignment',
        },
      },
      { $unwind: '$assignment' },
      {
        $lookup: {
          from: 'subjects',
          localField: 'assignment.subject',
          foreignField: '_id',
          as: 'subject',
        },
      },
      { $unwind: '$subject' },
      {
        $lookup: {
          from: 'departments',
          localField: 'subject.department',
          foreignField: '_id',
          as: 'department',
        },
      },
      { $unwind: '$department' },
      {
        $group: {
          _id: '$department.name',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      stats: {
        totalStudents,
        totalTeachers,
        totalDepartments,
        totalSubjects,
        totalFeedbacks,
        totalAssignments,
      },
      feedbackByDept,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== CSV IMPORT ====================

const importStudentsCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No CSV file uploaded' });
    }

    const results = [];
    const errors = [];

    const fileContent = fs.readFileSync(req.file.path, 'utf8');

    const records = await new Promise((resolve, reject) => {
      csv.parse(fileContent, { columns: true, skip_empty_lines: true }, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });

    for (const record of records) {
      try {
        const { name, email, password, userId, department, semester } = record;
        if (!name || !email || !password) {
          errors.push({ record, error: 'Missing required fields' });
          continue;
        }

        const exists = await User.findOne({ email });
        if (exists) {
          errors.push({ record, error: 'Email already exists' });
          continue;
        }

        const user = await User.create({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim(),
          role: 'student',
          userId: userId ? userId.trim() : undefined,
          department: department || undefined,
          semester: semester ? parseInt(semester) : undefined,
        });

        results.push({ name: user.name, email: user.email });
      } catch (err) {
        errors.push({ record, error: err.message });
      }
    }

    fs.unlinkSync(req.file.path);

    res.json({
      message: `Import complete. ${results.length} students imported, ${errors.length} failed.`,
      imported: results,
      errors,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getAssignments,
  createAssignment,
  deleteAssignment,
  getFeedbackWindows,
  createFeedbackWindow,
  toggleFeedbackWindow,
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getAdminReport,
  importStudentsCSV,
};
