import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
  PieChart, Pie, Cell,
} from 'recharts';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminReports() {
  const [stats, setStats] = useState(null);
  const [feedbackByDept, setFeedbackByDept] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/reports')
      .then(r => {
        setStats(r.data.stats);
        setFeedbackByDept(r.data.feedbackByDept.map(d => ({ name: d._id, count: d.count })));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="loading"><div className="spinner" />Loading reports...</div>
      </main>
    </div>
  );

  const coverageData = stats ? [
    { name: 'Students', value: stats.totalStudents },
    { name: 'Teachers', value: stats.totalTeachers },
    { name: 'Subjects', value: stats.totalSubjects },
    { name: 'Assignments', value: stats.totalAssignments },
    { name: 'Feedbacks', value: stats.totalFeedbacks },
  ] : [];

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>System Reports</h1>
          <p>Full analytics overview of feedback activity</p>
        </div>

        {/* Summary stats */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          {stats && [
            { label: 'Students', value: stats.totalStudents, color: '#4f46e5', bg: '#eff6ff' },
            { label: 'Teachers', value: stats.totalTeachers, color: '#10b981', bg: '#ecfdf5' },
            { label: 'Departments', value: stats.totalDepartments, color: '#f59e0b', bg: '#fffbeb' },
            { label: 'Subjects', value: stats.totalSubjects, color: '#06b6d4', bg: '#ecfeff' },
            { label: 'Total Feedbacks', value: stats.totalFeedbacks, color: '#8b5cf6', bg: '#f5f3ff' },
            { label: 'Assignments', value: stats.totalAssignments, color: '#ef4444', bg: '#fef2f2' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon" style={{ background: s.bg, color: s.color, width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700 }}>
                {s.value}
              </div>
              <div className="stat-info">
                <p>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="charts-grid">
          {/* Feedbacks by Department Bar Chart */}
          <div className="card">
            <div className="card-header"><h3>Feedbacks by Department</h3></div>
            {feedbackByDept.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={feedbackByDept} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Feedbacks" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state"><p>No feedback data yet</p></div>
            )}
          </div>

          {/* Pie chart */}
          <div className="card">
            <div className="card-header"><h3>Department Distribution</h3></div>
            {feedbackByDept.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={feedbackByDept}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="count"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {feedbackByDept.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state"><p>No data yet</p></div>
            )}
          </div>
        </div>

        {/* System overview radar */}
        <div className="card">
          <div className="card-header"><h3>System Overview</h3></div>
          {coverageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={coverageData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis tick={{ fontSize: 10 }} />
                <Radar name="Count" dataKey="value" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><p>No data yet</p></div>
          )}
        </div>

        {/* No feedback notice */}
        {stats?.totalFeedbacks === 0 && (
          <div className="alert alert-warning" style={{ marginTop: 16 }}>
            No feedback has been submitted yet. Make sure feedback windows are open and students are enrolled.
          </div>
        )}
      </main>
    </div>
  );
}
