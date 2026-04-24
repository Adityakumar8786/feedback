const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('../models/User');
const Department = require('../models/Department');
const Subject = require('../models/Subject');
const TeacherAssignment = require('../models/TeacherAssignment');
const FeedbackQuestion = require('../models/FeedbackQuestion');
const FeedbackWindow = require('../models/FeedbackWindow');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany(),
      Department.deleteMany(),
      Subject.deleteMany(),
      TeacherAssignment.deleteMany(),
      FeedbackQuestion.deleteMany(),
      FeedbackWindow.deleteMany(),
    ]);
    console.log('Cleared existing data');

    // ==================== DEPARTMENTS ====================
    const departments = await Department.insertMany([
      { name: 'Computer Science', code: 'CSE' },
      { name: 'Electronics & Communication', code: 'ECE' },
      { name: 'Mechanical Engineering', code: 'ME' },
      { name: 'Civil Engineering', code: 'CE' },
    ]);
    console.log('Departments seeded');

    const cse = departments[0];
    const ece = departments[1];

    // ==================== USERS ====================
    const salt = await bcrypt.genSalt(10);

    // Admin
    const admin = await User.create({
      userId: 'ADMIN001',
      name: 'System Admin',
      email: 'admin@feedback.com',
      password: 'admin123',
      role: 'admin',
    });

    // HODs
    const hodCSE = await User.create({
      userId: 'HOD001',
      name: 'Dr. Ramesh Kumar',
      email: 'hod.cse@feedback.com',
      password: 'hod123',
      role: 'hod',
      department: cse._id,
    });

    const hodECE = await User.create({
      userId: 'HOD002',
      name: 'Dr. Priya Sharma',
      email: 'hod.ece@feedback.com',
      password: 'hod123',
      role: 'hod',
      department: ece._id,
    });

    // Teachers
    const teacher1 = await User.create({
      userId: 'TCH001',
      name: 'Prof. Anjali Singh',
      email: 'anjali.singh@feedback.com',
      password: 'teacher123',
      role: 'teacher',
      department: cse._id,
    });

    const teacher2 = await User.create({
      userId: 'TCH002',
      name: 'Prof. Vikram Patel',
      email: 'vikram.patel@feedback.com',
      password: 'teacher123',
      role: 'teacher',
      department: cse._id,
    });

    const teacher3 = await User.create({
      userId: 'TCH003',
      name: 'Prof. Meena Reddy',
      email: 'meena.reddy@feedback.com',
      password: 'teacher123',
      role: 'teacher',
      department: ece._id,
    });

    // Students
    const students = await User.insertMany([
      { userId: 'STU001', name: 'Aarav Mehta', email: 'aarav@student.com', password: 'student123', role: 'student', department: cse._id, semester: 3 },
      { userId: 'STU002', name: 'Priya Nair', email: 'priya@student.com', password: 'student123', role: 'student', department: cse._id, semester: 3 },
      { userId: 'STU003', name: 'Rohan Gupta', email: 'rohan@student.com', password: 'student123', role: 'student', department: cse._id, semester: 3 },
      { userId: 'STU004', name: 'Sneha Verma', email: 'sneha@student.com', password: 'student123', role: 'student', department: ece._id, semester: 5 },
      { userId: 'STU005', name: 'Karan Joshi', email: 'karan@student.com', password: 'student123', role: 'student', department: ece._id, semester: 5 },
    ]);
    console.log('Users seeded');

    // ==================== SUBJECTS ====================
    const subjects = await Subject.insertMany([
      { code: 'CS301', name: 'Data Structures', semester: 3, department: cse._id, credits: 4 },
      { code: 'CS302', name: 'Database Management Systems', semester: 3, department: cse._id, credits: 4 },
      { code: 'CS303', name: 'Operating Systems', semester: 3, department: cse._id, credits: 3 },
      { code: 'EC501', name: 'Digital Signal Processing', semester: 5, department: ece._id, credits: 4 },
      { code: 'EC502', name: 'Microprocessors', semester: 5, department: ece._id, credits: 3 },
    ]);
    console.log('Subjects seeded');

    // ==================== ASSIGNMENTS ====================
    const assignments = await TeacherAssignment.insertMany([
      { teacher: teacher1._id, subject: subjects[0]._id, section: 'A', semester: 3, academicYear: '2024-2025' },
      { teacher: teacher2._id, subject: subjects[1]._id, section: 'A', semester: 3, academicYear: '2024-2025' },
      { teacher: teacher1._id, subject: subjects[2]._id, section: 'A', semester: 3, academicYear: '2024-2025' },
      { teacher: teacher3._id, subject: subjects[3]._id, section: 'A', semester: 5, academicYear: '2024-2025' },
      { teacher: teacher3._id, subject: subjects[4]._id, section: 'A', semester: 5, academicYear: '2024-2025' },
    ]);
    console.log('Assignments seeded');

    // ==================== QUESTIONS ====================
    await FeedbackQuestion.insertMany([
      { text: 'How well does the teacher explain concepts?', category: 'teaching', order: 1 },
      { text: 'How effective is the teacher\'s communication?', category: 'communication', order: 2 },
      { text: 'How knowledgeable is the teacher about the subject?', category: 'knowledge', order: 3 },
      { text: 'How punctual and regular is the teacher?', category: 'punctuality', order: 4 },
      { text: 'How engaging are the classes?', category: 'teaching', order: 5 },
      { text: 'How helpful is the teacher outside class hours?', category: 'communication', order: 6 },
      { text: 'Overall rating for this teacher', category: 'overall', order: 7 },
    ]);
    console.log('Questions seeded');

    // ==================== FEEDBACK WINDOW ====================
    const now = new Date();
    const endDate = new Date(now);
    endDate.setDate(endDate.getDate() + 14);

    await FeedbackWindow.create({
      isOpen: true,
      startDate: now,
      endDate: endDate,
      semester: 3,
      academicYear: '2024-2025',
      openedBy: admin._id,
      label: 'Mid-Semester Feedback - Sem 3',
    });

    await FeedbackWindow.create({
      isOpen: true,
      startDate: now,
      endDate: endDate,
      semester: 5,
      academicYear: '2024-2025',
      openedBy: admin._id,
      label: 'Mid-Semester Feedback - Sem 5',
    });
    console.log('Feedback windows seeded');

    console.log('\n========================================');
    console.log('✅ SEED COMPLETE! Login credentials:');
    console.log('========================================');
    console.log('Admin:   admin@feedback.com   / admin123');
    console.log('HOD:     hod.cse@feedback.com / hod123');
    console.log('Teacher: anjali.singh@feedback.com / teacher123');
    console.log('Student: aarav@student.com    / student123');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
