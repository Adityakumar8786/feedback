import React, { useState, useEffect } from 'react';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';

function SubjectModal({ subject, departments, onClose, onSave }) {
  const [form, setForm] = useState({
    code: subject?.code || '',
    name: subject?.name || '',
    semester: subject?.semester || '',
    department: subject?.department?._id || subject?.department || '',
    credits: subject?.credits || 3,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (subject) {
        await api.put(`/admin/subjects/${subject._id}`, form);
      } else {
        await api.post('/admin/subjects', form);
      }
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
          <h3>{subject ? 'Edit Subject' : 'Add New Subject'}</h3>
          <button onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Subject Code *</label>
              <input name="code" value={form.code} onChange={handleChange} placeholder="CS301" required />
            </div>
            <div className="form-group">
              <label>Credits</label>
              <input type="number" name="credits" value={form.credits} onChange={handleChange} min={1} max={6} />
            </div>
          </div>
          <div className="form-group">
            <label>Subject Name *</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Data Structures" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Department *</label>
              <select name="department" value={form.department} onChange={handleChange} required>
                <option value="">Select department</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Semester *</label>
              <select name="semester" value={form.semester} onChange={handleChange} required>
                <option value="">Select semester</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (subject ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeptModal({ dept, onClose, onSave }) {
  const [form, setForm] = useState({ name: dept?.name || '', code: dept?.code || '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (dept) {
        await api.put(`/admin/departments/${dept._id}`, form);
      } else {
        await api.post('/admin/departments', form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 400 }}>
        <div className="modal-header">
          <h3>{dept ? 'Edit Department' : 'Add Department'}</h3>
          <button onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Department Name *</label>
            <input name="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Computer Science" required />
          </div>
          <div className="form-group">
            <label>Code *</label>
            <input name="code" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="CSE" required />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('subjects');
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [editSubject, setEditSubject] = useState(null);
  const [editDept, setEditDept] = useState(null);
  const [deptFilter, setDeptFilter] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [s, d] = await Promise.all([api.get('/admin/subjects'), api.get('/admin/departments')]);
      setSubjects(s.data);
      setDepartments(d.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDeleteSubject = async (id) => {
    if (!confirm('Delete this subject?')) return;
    await api.delete(`/admin/subjects/${id}`);
    fetchData();
  };

  const handleDeleteDept = async (id) => {
    if (!confirm('Delete this department?')) return;
    await api.delete(`/admin/departments/${id}`);
    fetchData();
  };

  const filteredSubjects = deptFilter
    ? subjects.filter(s => s.department?._id === deptFilter)
    : subjects;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Subjects & Departments</h1>
          <p>Manage academic subjects and departments</p>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'subjects' ? 'active' : ''}`} onClick={() => setTab('subjects')}>Subjects ({subjects.length})</button>
          <button className={`tab ${tab === 'departments' ? 'active' : ''}`} onClick={() => setTab('departments')}>Departments ({departments.length})</button>
        </div>

        {tab === 'subjects' && (
          <div className="card">
            <div className="card-header">
              <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14 }}>
                <option value="">All Departments</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditSubject(null); setShowSubjectModal(true); }}>
                + Add Subject
              </button>
            </div>
            {loading ? (
              <div className="loading"><div className="spinner" />Loading...</div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th><th>Name</th><th>Department</th><th>Semester</th><th>Credits</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubjects.length === 0 ? (
                      <tr><td colSpan={6} style={{ textAlign: 'center', color: '#9ca3af', padding: 40 }}>No subjects found</td></tr>
                    ) : filteredSubjects.map(s => (
                      <tr key={s._id}>
                        <td><span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 8px', borderRadius: 4, fontSize: 13 }}>{s.code}</span></td>
                        <td style={{ fontWeight: 500 }}>{s.name}</td>
                        <td>{s.department?.name || '—'}</td>
                        <td><span className="badge badge-info">Sem {s.semester}</span></td>
                        <td>{s.credits} cr</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => { setEditSubject(s); setShowSubjectModal(true); }}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteSubject(s._id)}>Delete</button>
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

        {tab === 'departments' && (
          <div className="card">
            <div className="card-header">
              <span style={{ fontSize: 14, color: '#6b7280' }}>{departments.length} departments</span>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditDept(null); setShowDeptModal(true); }}>
                + Add Department
              </button>
            </div>
            {loading ? (
              <div className="loading"><div className="spinner" />Loading...</div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr><th>Code</th><th>Name</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {departments.map(d => (
                      <tr key={d._id}>
                        <td><span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 8px', borderRadius: 4, fontSize: 13 }}>{d.code}</span></td>
                        <td style={{ fontWeight: 500 }}>{d.name}</td>
                        <td><span className={`badge ${d.isActive ? 'badge-success' : 'badge-danger'}`}>{d.isActive ? 'Active' : 'Inactive'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => { setEditDept(d); setShowDeptModal(true); }}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteDept(d._id)}>Delete</button>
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

        {showSubjectModal && (
          <SubjectModal subject={editSubject} departments={departments} onClose={() => setShowSubjectModal(false)} onSave={() => { setShowSubjectModal(false); fetchData(); }} />
        )}
        {showDeptModal && (
          <DeptModal dept={editDept} onClose={() => setShowDeptModal(false)} onSave={() => { setShowDeptModal(false); fetchData(); }} />
        )}
      </main>
    </div>
  );
}
