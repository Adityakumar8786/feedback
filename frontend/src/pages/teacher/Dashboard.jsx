import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';
import { useAuth } from '../../App.jsx';

function RatingBar({ value }) {
  const pct = ((value / 5) * 100).toFixed(0);
  const color = value >= 4 ? '#10b981' : value >= 3 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ flex: 1, height: 8, background: '#f3f4f6', borderRadius: 100, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 100 }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color, minWidth: 30 }}>{value}</span>
    </div>
  );
}

export default function TeacherDashboard() {
  const [stats, setStats] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [report, setReport] = useState([]);
  const [selected, setSelected] = useState(null);
  const [assignmentDetail, setAssignmentDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [statsRes, subRes, repRes] = await Promise.all([
          api.get('/teacher/stats'),
          api.get('/teacher/subjects'),
          api.get('/teacher/report'),
        ]);
        setStats(statsRes.data);
        setSubjects(subRes.data);
        setReport(repRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const handleSelectAssignment = async (assignmentId) => {
    if (selected === assignmentId) { setSelected(null); setAssignmentDetail(null); return; }
    setSelected(assignmentId);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/teacher/assignment/${assignmentId}/feedback`);
      setAssignmentDetail(data);
    } catch (err) { console.error(err); }
    finally { setDetailLoading(false); }
  };

  const ratingColor = (r) => r >= 4 ? '#10b981' : r >= 3 ? '#f59e0b' : '#ef4444';

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="loading"><div className="spinner" />Loading dashboard...</div>
      </main>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Welcome, {user?.name?.split(' ')[0]} 👋</h1>
          <p>Your teaching feedback overview</p>
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          {[
            { label: 'Subjects Assigned', value: stats?.totalAssignments || 0, color: 'indigo', emoji: '📚' },
            { label: 'Total Feedbacks', value: stats?.totalFeedbacks || 0, color: 'blue', emoji: '📝' },
            { label: 'Avg Rating', value: stats?.avgRating ? `${stats.avgRating}/5` : 'N/A', color: 'green', emoji: '⭐' },
            { label: 'Total Responses', value: stats?.totalResponses || 0, color: 'yellow', emoji: '✍️' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className={`stat-icon ${s.color}`} style={{ fontSize: 22 }}>{s.emoji}</div>
              <div className="stat-info"><h4>{s.value}</h4><p>{s.label}</p></div>
            </div>
          ))}
        </div>

        {/* Per-subject report */}
        <div className="charts-grid" style={{ marginBottom: 24 }}>
          <div className="card">
            <div className="card-header"><h3>Ratings by Subject</h3></div>
            {report.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={report.map(r => ({ name: r.subject?.code || '?', rating: r.avgRating }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => [`${v}/5`, 'Avg Rating']} />
                  <Bar dataKey="rating" fill="#4f46e5" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state"><p>No feedback data yet</p></div>
            )}
          </div>

          <div className="card">
            <div className="card-header"><h3>Subject Summary</h3></div>
            {report.length === 0 ? (
              <div className="empty-state"><p>No data yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {report.map(r => (
                  <div key={r.assignment}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{r.subject?.name}</span>
                      <span style={{ fontSize: 12, color: ratingColor(r.avgRating), fontWeight: 600 }}>{r.avgRating}/5</span>
                    </div>
                    <RatingBar value={r.avgRating} />
                    <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>{r.totalFeedbacks} response(s)</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* My Subjects with expandable feedback detail */}
        <div className="card">
          <div className="card-header"><h3>My Subjects</h3></div>
          {subjects.length === 0 ? (
            <div className="empty-state"><p>No subjects assigned yet.</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {subjects.map(s => {
                const rep = report.find(r => r.assignment === s._id);
                const isOpen = selected === s._id;
                return (
                  <div key={s._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <div
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0', cursor: 'pointer' }}
                      onClick={() => handleSelectAssignment(s._id)}
                    >
                      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#eff6ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                          {s.subject?.code?.slice(0,3)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{s.subject?.name}</div>
                          <div style={{ fontSize: 12, color: '#9ca3af' }}>
                            {s.subject?.code} &bull; Sec {s.section} &bull; Sem {s.semester}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {rep && (
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 700, color: ratingColor(rep.avgRating) }}>{rep.avgRating}/5</div>
                            <div style={{ fontSize: 11, color: '#9ca3af' }}>{rep.totalFeedbacks} responses</div>
                          </div>
                        )}
                        <span style={{ color: '#9ca3af', fontSize: 18 }}>{isOpen ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {isOpen && (
                      <div style={{ paddingBottom: 16 }}>
                        {detailLoading ? (
                          <div className="loading" style={{ padding: 20 }}><div className="spinner" />Loading...</div>
                        ) : assignmentDetail ? (
                          <div style={{ background: '#f9fafb', borderRadius: 10, padding: 16 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                              {assignmentDetail.ratingDetails.map(rd => (
                                <div key={rd.questionId}>
                                  <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{rd.questionText}</div>
                                  <RatingBar value={rd.avgRating} />
                                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{rd.responseCount} responses</div>
                                </div>
                              ))}
                            </div>
                            {assignmentDetail.comments.length > 0 && (
                              <div>
                                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>Student Comments:</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
                                  {assignmentDetail.comments.map((c, i) => (
                                    <div key={i} style={{ background: '#fff', padding: '10px 14px', borderRadius: 8, fontSize: 13, borderLeft: '3px solid #4f46e5', color: '#374151' }}>
                                      "{c.comment}"
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            {assignmentDetail.totalResponses === 0 && (
                              <div className="alert alert-info" style={{ margin: 0 }}>No feedback received for this subject yet.</div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
