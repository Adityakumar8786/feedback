import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';
import { useAuth } from '../../App.jsx';

export default function StudentDashboard() {
  const [subjects, setSubjects] = useState([]);
  const [history, setHistory] = useState([]);
  const [windowStatus, setWindowStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('subjects');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [subRes, winRes, histRes] = await Promise.all([
          api.get('/student/subjects'),
          api.get('/student/feedback-window'),
          api.get('/student/history'),
        ]);
        setSubjects(subRes.data);
        setWindowStatus(winRes.data);
        setHistory(histRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const submitted = subjects.filter(s => s.feedbackSubmitted).length;
  const pending = subjects.filter(s => !s.feedbackSubmitted).length;

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '—';

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Welcome, {user?.name?.split(' ')[0]} 👋</h1>
          <p>Your feedback dashboard — Semester {user?.semester || '—'}</p>
        </div>

        {/* Feedback window status banner */}
        {windowStatus && (
          <div className={`alert ${windowStatus.isOpen ? 'alert-success' : 'alert-warning'}`} style={{ marginBottom: 20 }}>
            {windowStatus.isOpen ? (
              <>
                🟢 <strong>Feedback window is open!</strong>{' '}
                {windowStatus.window?.label && <span>{windowStatus.window.label} — </span>}
                Deadline: {formatDate(windowStatus.window?.endDate)}
              </>
            ) : (
              <>🔴 <strong>Feedback window is currently closed.</strong> Please check back later.</>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-icon blue" style={{ fontSize: 22 }}>📚</div>
            <div className="stat-info"><h4>{subjects.length}</h4><p>Total Subjects</p></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green" style={{ fontSize: 22 }}>✅</div>
            <div className="stat-info"><h4>{submitted}</h4><p>Submitted</p></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow" style={{ fontSize: 22 }}>⏳</div>
            <div className="stat-info"><h4>{pending}</h4><p>Pending</p></div>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'subjects' ? 'active' : ''}`} onClick={() => setTab('subjects')}>
            My Subjects
          </button>
          <button className={`tab ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
            Submission History
          </button>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" />Loading your subjects...</div>
        ) : tab === 'subjects' ? (
          <div>
            {subjects.length === 0 ? (
              <div className="card">
                <div className="empty-state">
                  <p>No subjects assigned for your semester/department yet.</p>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {subjects.map(s => (
                  <div key={s._id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 20 }}>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                      <div style={{
                        width: 48, height: 48, borderRadius: 12,
                        background: s.feedbackSubmitted ? '#ecfdf5' : '#eff6ff',
                        color: s.feedbackSubmitted ? '#10b981' : '#4f46e5',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 20, fontWeight: 700, flexShrink: 0,
                      }}>
                        {s.feedbackSubmitted ? '✓' : '?'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>{s.subject?.name}</div>
                        <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                          <span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '1px 6px', borderRadius: 4, marginRight: 8 }}>
                            {s.subject?.code}
                          </span>
                          {s.teacher?.name} &bull; Section {s.section} &bull; {s.subject?.department?.name}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                      {s.feedbackSubmitted ? (
                        <span className="badge badge-success">✓ Submitted</span>
                      ) : windowStatus?.isOpen ? (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => navigate(`/student/feedback/${s._id}`)}
                        >
                          Give Feedback →
                        </button>
                      ) : (
                        <span className="badge badge-secondary">Window Closed</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="card">
            {history.length === 0 ? (
              <div className="empty-state"><p>No feedback submitted yet.</p></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Teacher</th>
                      <th>Section</th>
                      <th>Submitted At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map(h => (
                      <tr key={h._id}>
                        <td style={{ fontWeight: 500 }}>{h.assignment?.subject?.name} <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#9ca3af' }}>({h.assignment?.subject?.code})</span></td>
                        <td>{h.assignment?.teacher?.name}</td>
                        <td>Section {h.assignment?.section}</td>
                        <td style={{ fontSize: 13, color: '#6b7280' }}>
                          {new Date(h.submittedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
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
