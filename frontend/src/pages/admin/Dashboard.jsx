import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [feedbackByDept, setFeedbackByDept] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/reports')
      .then(r => {
        setStats(r.data.stats);
        setFeedbackByDept(r.data.feedbackByDept.map(d => ({ name: d._id, value: d.count })));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statCards = stats ? [
    { label: 'Total Students', value: stats.totalStudents, icon: 'blue', emoji: '🎓' },
    { label: 'Total Teachers', value: stats.totalTeachers, icon: 'indigo', emoji: '👨‍🏫' },
    { label: 'Departments', value: stats.totalDepartments, icon: 'green', emoji: '🏛️' },
    { label: 'Subjects', value: stats.totalSubjects, icon: 'yellow', emoji: '📚' },
    { label: 'Feedbacks', value: stats.totalFeedbacks, icon: 'cyan', emoji: '📝' },
    { label: 'Assignments', value: stats.totalAssignments, icon: 'red', emoji: '📋' },
  ] : [];

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>System overview and analytics</p>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /> Loading...</div>
        ) : (
          <>
            <div className="stats-grid">
              {statCards.map((s) => (
                <div className="stat-card" key={s.label}>
                  <div className={`stat-icon ${s.icon}`} style={{ fontSize: 24 }}>{s.emoji}</div>
                  <div className="stat-info">
                    <h4>{s.value}</h4>
                    <p>{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="charts-grid">
              <div className="card">
                <div className="card-header"><h3>Feedbacks by Department</h3></div>
                {feedbackByDept.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={feedbackByDept}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Feedbacks" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="empty-state"><p>No feedback data yet</p></div>
                )}
              </div>

              <div className="card">
                <div className="card-header"><h3>Distribution</h3></div>
                {feedbackByDept.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={feedbackByDept} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {feedbackByDept.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="empty-state"><p>No feedback data yet</p></div>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header"><h3>Quick Actions</h3></div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {[
                  { label: '+ Add User', href: '/admin/users' },
                  { label: '+ Add Subject', href: '/admin/subjects' },
                  { label: '+ Assign Teacher', href: '/admin/assignments' },
                  { label: '🔓 Open Feedback Window', href: '/admin/feedback-windows' },
                  { label: '📊 View Reports', href: '/admin/reports' },
                ].map(a => (
                  <a key={a.href} href={a.href} className="btn btn-secondary">{a.label}</a>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
