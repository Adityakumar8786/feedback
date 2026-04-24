import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminSubjects from './pages/admin/Subjects.jsx';
import AdminReports from './pages/admin/Reports.jsx';
import AdminAssignments from './pages/admin/Assignments.jsx';
import AdminQuestions from './pages/admin/Questions.jsx';
import AdminFeedbackWindows from './pages/admin/FeedbackWindows.jsx';

import StudentDashboard from './pages/student/Dashboard.jsx';
import StudentFeedback from './pages/student/Feedback.jsx';

import TeacherDashboard from './pages/teacher/Dashboard.jsx';

import HodDashboard from './pages/hod/Dashboard.jsx';

// ==================== AUTH CONTEXT ====================
export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = (userData) => {
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ==================== PROTECTED ROUTE ====================
function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
}

// ==================== APP ====================
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/subjects" element={<ProtectedRoute roles={['admin']}><AdminSubjects /></ProtectedRoute>} />
          <Route path="/admin/assignments" element={<ProtectedRoute roles={['admin']}><AdminAssignments /></ProtectedRoute>} />
          <Route path="/admin/questions" element={<ProtectedRoute roles={['admin']}><AdminQuestions /></ProtectedRoute>} />
          <Route path="/admin/feedback-windows" element={<ProtectedRoute roles={['admin']}><AdminFeedbackWindows /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><AdminReports /></ProtectedRoute>} />

          {/* Student */}
          <Route path="/student/dashboard" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/feedback/:id" element={<ProtectedRoute roles={['student']}><StudentFeedback /></ProtectedRoute>} />

          {/* Teacher */}
          <Route path="/teacher/dashboard" element={<ProtectedRoute roles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />

          {/* HOD */}
          <Route path="/hod/dashboard" element={<ProtectedRoute roles={['hod']}><HodDashboard /></ProtectedRoute>} />

          {/* Default redirect */}
          <Route path="/" element={<RoleRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const routes = {
    admin: '/admin/dashboard',
    student: '/student/dashboard',
    teacher: '/teacher/dashboard',
    hod: '/hod/dashboard',
  };
  return <Navigate to={routes[user.role] || '/login'} replace />;
}
