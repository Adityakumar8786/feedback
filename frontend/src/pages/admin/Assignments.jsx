import React, { useState, useEffect } from 'react';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';

function AssignmentModal({ teachers, subjects, onClose, onSave }) {
  const [form, setForm] = useState({ teacher: '', subject: '', section: 'A', semester: '', academicYear: '2024-2025' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/admin/assignments', form);
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Assign Teacher to Subject</h3>
          <button onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Teacher *</label>
            <select name="teacher" value={form.teacher} onChange={handleChange} required>
              <option value="">Select teacher</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.name} ({t.email})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Subject *</label>
            <select name="subject" value={form.subject} onChange={handleChange} required>
              <option value="">Select subject</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.code} - {s.name}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Section *</label>
              <select name="section" value={form.section} onChange={handleChange}>
                {['A','B','C','D'].map(s => <option key={s} value={s}>Section {s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Semester *</label>
              <select name="semester" value={form.semester} onChange={handleChange} required>
                <option value="">Select</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Academic Year *</label>
            <input name="academicYear" value={form.academicYear} onChange={handleChange} placeholder="2024-2025" required />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Assigning...' : 'Assign Teacher'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [a, t, s] = await Promise.all([
        api.get('/admin/assignments'),
        api.get('/admin/users', { params: { role: 'teacher' } }),
        api.get('/admin/subjects'),
      ]);
      setAssignments(a.data);
      setTeachers(t.data);
      setSubjects(s.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Remove this assignment?')) return;
    await api.delete(`/admin/assignments/${id}`);
    fetchData();
  };

  const filtered = assignments.filter(a =>
    a.teacher?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.subject?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.subject?.code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Teacher Assignments</h1>
          <p>Assign teachers to subjects and sections</p>
        </div>

        <div className="card">
          <div className="card-header">
            <input
              placeholder="Search teacher or subject..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14, outline: 'none', width: 260 }}
            />
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              + New Assignment
            </button>
          </div>

          {loading ? (
            <div className="loading"><div className="spinner" />Loading...</div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Teacher</th>
                    <th>Subject</th>
                    <th>Department</th>
                    <th>Section</th>
                    <th>Semester</th>
                    <th>Academic Year</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={8} style={{ textAlign: 'center', color: '#9ca3af', padding: 40 }}>No assignments found</td></tr>
                  ) : filtered.map(a => (
                    <tr key={a._id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{a.teacher?.name}</div>
                        <div style={{ fontSize: 12, color: '#9ca3af' }}>{a.teacher?.email}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{a.subject?.name}</div>
                        <div style={{ fontSize: 12, color: '#9ca3af', fontFamily: 'monospace' }}>{a.subject?.code}</div>
                      </td>
                      <td>{a.subject?.department?.name || '—'}</td>
                      <td><span className="badge badge-secondary">Section {a.section}</span></td>
                      <td><span className="badge badge-info">Sem {a.semester}</span></td>
                      <td style={{ fontSize: 13, color: '#6b7280' }}>{a.academicYear}</td>
                      <td><span className={`badge ${a.isActive ? 'badge-success' : 'badge-danger'}`}>{a.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a._id)}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div style={{ padding: '12px 0 0', fontSize: 13, color: '#9ca3af' }}>
            {filtered.length} assignment(s)
          </div>
        </div>

        {showModal && (
          <AssignmentModal
            teachers={teachers}
            subjects={subjects}
            onClose={() => setShowModal(false)}
            onSave={() => { setShowModal(false); fetchData(); }}
          />
        )}
      </main>
    </div>
  );
}
