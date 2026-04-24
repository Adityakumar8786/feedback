const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect, authorize } = require('../middleware/auth');
const {
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getSubjects, createSubject, updateSubject, deleteSubject,
  getUsers, createUser, updateUser, deleteUser,
  getAssignments, createAssignment, deleteAssignment,
  getFeedbackWindows, createFeedbackWindow, toggleFeedbackWindow,
  getQuestions, createQuestion, updateQuestion, deleteQuestion,
  getAdminReport,
  importStudentsCSV,
} = require('../controllers/adminController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, fileFilter: (req, file, cb) => {
  if (path.extname(file.originalname) !== '.csv') {
    return cb(new Error('Only CSV files are allowed'));
  }
  cb(null, true);
}});

router.use(protect, authorize('admin'));

// Departments
router.get('/departments', getDepartments);
router.post('/departments', createDepartment);
router.put('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

// Subjects
router.get('/subjects', getSubjects);
router.post('/subjects', createSubject);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

// Users
router.get('/users', getUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Assignments
router.get('/assignments', getAssignments);
router.post('/assignments', createAssignment);
router.delete('/assignments/:id', deleteAssignment);

// Feedback Windows
router.get('/feedback-windows', getFeedbackWindows);
router.post('/feedback-windows', createFeedbackWindow);
router.put('/feedback-windows/:id/toggle', toggleFeedbackWindow);

// Questions
router.get('/questions', getQuestions);
router.post('/questions', createQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);

// Reports
router.get('/reports', getAdminReport);

// CSV Import
router.post('/import-students', upload.single('file'), importStudentsCSV);

module.exports = router;
