import React, { useState, useEffect } from 'react';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';

function WindowModal({ onClose, onSave }) {
  const now = new Date();
  const twoWeeksLater = new Date(now);
  twoWeeksLater.setDate(twoWeeksLater.getDate() + 14);

  const fmt = (d) => d.toISOString().slice(0, 16);

  const [form, setForm] = useState({
    semester: '',
    academicYear: '2024-2025',
    startDate: fmt(now),
    endDate: fmt(twoWeeksLater),
    label: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/admin/feedback-windows', form);
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create window');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Open Feedback Window</h3>
          <button onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Label (e.g. Mid-Semester Feedback)</label>
            <input name="label" value={form.label} onChange={handleChange} placeholder="Mid-Semester Feedback - Sem 3" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Semester *</label>
              <select name="semester" value={form.semester} onChange={handleChange} required>
                <option value="">Select</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Academic Year *</label>
              <input name="academicYear" value={form.academicYear} onChange={handleChange} placeholder="2024-2025" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Start Date & Time *</label>
              <input type="datetime-local" name="startDate" value={form.startDate} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>End Date & Time *</label>
              <input type="datetime-local" name="endDate" value={form.endDate} onChange={handleChange} required />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Open Window'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminFeedbackWindows() {
  const [windows, setWindows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchWindows = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/feedback-windows');
      setWindows(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchWindows(); }, []);

  const handleToggle = async (id) => {
    await api.put(`/admin/feedback-windows/${id}/toggle`);
    fetchWindows();
  };

  const formatDate = (d) => d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

  const isExpired = (w) => w.endDate && new Date(w.endDate) < new Date();

  const statusBadge = (w) => {
    if (!w.isOpen) return <span className="badge badge-danger">Closed</span>;
    if (isExpired(w)) return <span className="badge badge-warning">Expired</span>;
    return <span className="badge badge-success">Open</span>;
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Feedback Windows</h1>
          <p>Control when students can submit feedback</p>
        </div>

        <div className="alert alert-info">
          Students can only submit feedback when a window is <strong>Open</strong> and within the start–end date range for their semester.
        </div>

        <div className="card">
          <div className="card-header">
            <span style={{ fontSize: 14, color: '#6b7280' }}>
              {windows.filter(w => w.isOpen).length} open window(s)
            </span>
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              + Open New Window
            </button>
          </div>

          {loading ? (
            <div className="loading"><div className="spinner" />Loading...</div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Label</th>
                    <th>Semester</th>
                    <th>Academic Year</th>
                    <th>Start</th>
                    <th>End</th>
                    <th>Opened By</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {windows.length === 0 ? (
                    <tr><td colSpan={8} style={{ textAlign: 'center', color: '#9ca3af', padding: 40 }}>No feedback windows yet</td></tr>
                  ) : windows.map(w => (
                    <tr key={w._id}>
                      <td style={{ fontWeight: 500 }}>{w.label || '—'}</td>
                      <td><span className="badge badge-info">Sem {w.semester}</span></td>
                      <td style={{ fontSize: 13, color: '#6b7280' }}>{w.academicYear}</td>
                      <td style={{ fontSize: 13 }}>{formatDate(w.startDate)}</td>
                      <td style={{ fontSize: 13 }}>{formatDate(w.endDate)}</td>
                      <td style={{ fontSize: 13, color: '#6b7280' }}>{w.openedBy?.name || '—'}</td>
                      <td>{statusBadge(w)}</td>
                      <td>
                        <button
                          className={`btn btn-sm ${w.isOpen ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleToggle(w._id)}
                        >
                          {w.isOpen ? 'Close' : 'Reopen'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showModal && (
          <WindowModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchWindows(); }} />
        )}
      </main>
    </div>
  );
}
