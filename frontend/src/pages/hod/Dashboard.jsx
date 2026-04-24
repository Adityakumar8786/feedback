import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';
import { useAuth } from '../../App.jsx';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6'];

function RatingBadge({ value }) {
  const color = value >= 4 ? '#10b981' : value >= 3 ? '#f59e0b' : '#ef4444';
  const bg = value >= 4 ? '#ecfdf5' : value >= 3 ? '#fffbeb' : '#fef2f2';
  return (
    <span style={{ background: bg, color, padding: '3px 10px', borderRadius: 100, fontWeight: 700, fontSize: 13 }}>
      {value > 0 ? `${value}/5` : 'N/A'}
    </span>
  );
}

export default function HodDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [rankings, setRankings] = useState([]);
  const [subjectFeedback, setSubjectFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [exporting, setExporting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [aRes, rRes, sRes] = await Promise.all([
          api.get('/hod/analytics'),
          api.get('/hod/teacher-rankings'),
          api.get('/hod/subject-feedback'),
        ]);
        setAnalytics(aRes.data);
        setRankings(rRes.data);
        setSubjectFeedback(sRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await api.get('/hod/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `department_report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) { console.error(err); }
    finally { setExporting(false); }
  };

  const rankIcon = (i) => ['🥇', '🥈', '🥉'][i] || `#${i + 1}`;

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="loading"><div className="spinner" />Loading HOD dashboard...</div>
      </main>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>HOD Dashboard</h1>
            <p>{user?.department?.name || 'Department'} Analytics</p>
          </div>
          <button className="btn btn-secondary" onClick={handleExport} disabled={exporting}>
            {exporting ? 'Exporting...' : '⬇ Export CSV'}
          </button>
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          {analytics && [
            { label: 'Teachers', value: analytics.totalTeachers, emoji: '👨‍🏫', color: 'indigo' },
            { label: 'Students', value: analytics.totalStudents, emoji: '🎓', color: 'blue' },
            { label: 'Subjects', value: analytics.totalSubjects, emoji: '📚', color: 'green' },
            { label: 'Feedbacks', value: analytics.totalFeedbacks, emoji: '📝', color: 'yellow' },
            { label: 'Dept Avg Rating', value: analytics.avgRating ? `${analytics.avgRating}/5` : 'N/A', emoji: '⭐', color: 'cyan' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className={`stat-icon ${s.color}`} style={{ fontSize: 22 }}>{s.emoji}</div>
              <div className="stat-info"><h4>{s.value}</h4><p>{s.label}</p></div>
            </div>
          ))}
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>Overview</button>
          <button className={`tab ${tab === 'rankings' ? 'active' : ''}`} onClick={() => setTab('rankings')}>Teacher Rankings</button>
          <button className={`tab ${tab === 'subjects' ? 'active' : ''}`} onClick={() => setTab('subjects')}>Subject Feedback</button>
        </div>

        {tab === 'overview' && (
          <div>
            <div className="charts-grid">
              <div className="card">
                <div className="card-header"><h3>Teacher Performance</h3></div>
                {rankings.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={rankings.map(r => ({ name: r.teacher.name.split(' ')[1] || r.teacher.name, rating: r.avgRating }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v) => [`${v}/5`, 'Avg Rating']} />
                      <Bar dataKey="rating" radius={[4,4,0,0]}>
                        {rankings.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="empty-state"><p>No data yet</p></div>
                )}
              </div>

              <div className="card">
                <div className="card-header"><h3>Subject Ratings</h3></div>
                {subjectFeedback.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={subjectFeedback.map(s => ({ name: s.subject.code, rating: s.avgRating }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v) => [`${v}/5`, 'Avg Rating']} />
                      <Bar dataKey="rating" fill="#06b6d4" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="empty-state"><p>No data yet</p></div>
                )}
              </div>
            </div>

            {analytics?.totalFeedbacks === 0 && (
              <div className="alert alert-warning">
                No feedback has been submitted in your department yet.
              </div>
            )}
          </div>
        )}

        {tab === 'rankings' && (
          <div className="card">
            <div className="card-header"><h3>Teacher Rankings by Average Rating</h3></div>
            {rankings.length === 0 ? (
              <div className="empty-state"><p>No teachers found in your department.</p></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Teacher</th>
                      <th>Assignments</th>
                      <th>Feedbacks</th>
                      <th>Avg Rating</th>
                      <th>Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankings.map((r, i) => (
                      <tr key={r.teacher._id}>
                        <td>
                          <span style={{ fontSize: 20 }}>{rankIcon(i)}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{r.teacher.name}</div>
                          <div style={{ fontSize: 12, color: '#9ca3af' }}>{r.teacher.email}</div>
                        </td>
                        <td>{r.totalAssignments}</td>
                        <td>{r.totalFeedbacks}</td>
                        <td><RatingBadge value={r.avgRating} /></td>
                        <td style={{ width: 140 }}>
                          <div style={{ height: 8, background: '#f3f4f6', borderRadius: 100, overflow: 'hidden' }}>
                            <div style={{
                              width: `${(r.avgRating / 5) * 100}%`,
                              height: '100%',
                              background: r.avgRating >= 4 ? '#10b981' : r.avgRating >= 3 ? '#f59e0b' : '#ef4444',
                              borderRadius: 100,
                            }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'subjects' && (
          <div className="card">
            <div className="card-header"><h3>Subject-wise Feedback Summary</h3></div>
            {subjectFeedback.length === 0 ? (
              <div className="empty-state"><p>No subjects found in your department.</p></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Subject</th>
                      <th>Semester</th>
                      <th>Feedbacks</th>
                      <th>Avg Rating</th>
                      <th>Rating Bar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjectFeedback.sort((a, b) => b.avgRating - a.avgRating).map(s => (
                      <tr key={s.subject._id}>
                        <td><span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 8px', borderRadius: 4, fontSize: 13 }}>{s.subject.code}</span></td>
                        <td style={{ fontWeight: 500 }}>{s.subject.name}</td>
                        <td><span className="badge badge-info">Sem {s.subject.semester}</span></td>
                        <td>{s.feedbackCount}</td>
                        <td><RatingBadge value={s.avgRating} /></td>
                        <td style={{ width: 140 }}>
                          <div style={{ height: 8, background: '#f3f4f6', borderRadius: 100, overflow: 'hidden' }}>
                            <div style={{
                              width: `${(s.avgRating / 5) * 100}%`,
                              height: '100%',
                              background: s.avgRating >= 4 ? '#10b981' : s.avgRating >= 3 ? '#f59e0b' : '#ef4444',
                              borderRadius: 100,
                            }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
