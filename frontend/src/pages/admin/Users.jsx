import React, { useState, useEffect } from 'react';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';

const ROLES = ['student', 'teacher', 'hod', 'admin'];

function UserModal({ user, departments, onClose, onSave }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'student',
    userId: user?.userId || '',
    department: user?.department?._id || user?.department || '',
    semester: user?.semester || '',
    isActive: user?.isActive !== false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.password && !user) { setError('Password is required'); setLoading(false); return; }
      if (!payload.password) delete payload.password;
      if (!payload.department) delete payload.department;
      if (!payload.semester) delete payload.semester;
      if (!payload.userId) delete payload.userId;

      if (user) {
        await api.put(`/admin/users/${user._id}`, payload);
      } else {
        await api.post('/admin/users', payload);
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
          <h3>{user ? 'Edit User' : 'Add New User'}</h3>
          <button onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" required />
            </div>
            <div className="form-group">
              <label>User ID</label>
              <input name="userId" value={form.userId} onChange={handleChange} placeholder="STU001" />
            </div>
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="email@example.com" required />
          </div>
          <div className="form-group">
            <label>Password {user ? '(leave blank to keep)' : '*'}</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Role *</label>
              <select name="role" value={form.role} onChange={handleChange}>
                {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Department</label>
              <select name="department" value={form.department} onChange={handleChange}>
                <option value="">None</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          {form.role === 'student' && (
            <div className="form-group">
              <label>Semester</label>
              <select name="semester" value={form.semester} onChange={handleChange}>
                <option value="">Select semester</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
          )}
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input type="checkbox" name="isActive" id="isActive" checked={form.isActive} onChange={handleChange} style={{ width: 'auto' }} />
            <label htmlFor="isActive" style={{ marginBottom: 0 }}>Active account</label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (user ? 'Update User' : 'Create User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ImportModal({ onClose, onDone }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const { data } = await api.post('/admin/import-students', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(data);
      onDone();
    } catch (err) {
      setResult({ message: err.response?.data?.message || 'Import failed', errors: [] });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Import Students via CSV</h3>
          <button onClick={onClose}>✕</button>
        </div>
        <div className="alert alert-info" style={{ fontSize: 13 }}>
          CSV format: <strong>userId,name,email,password,department,semester</strong><br />
          Department should be the department code (e.g. CSE, ECE)
        </div>
        {result ? (
          <>
            <div className={`alert ${result.errors?.length > 0 ? 'alert-warning' : 'alert-success'}`}>
              {result.message}
            </div>
            {result.errors?.length > 0 && (
              <div style={{ maxHeight: 200, overflowY: 'auto', fontSize: 13 }}>
                {result.errors.map((e, i) => (
                  <div key={i} style={{ padding: '4px 0', color: '#dc2626' }}>
                    ✗ {e.record?.email || 'row'}: {e.error}
                  </div>
                ))}
              </div>
            )}
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={onClose}>Done</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select CSV File</label>
              <input type="file" accept=".csv" onChange={e => setFile(e.target.files[0])} required style={{ padding: '8px' }} />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading || !file}>
                {loading ? 'Importing...' : 'Import'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = roleFilter ? { role: roleFilter } : {};
      const [usersRes, deptRes] = await Promise.all([
        api.get('/admin/users', { params }),
        api.get('/admin/departments'),
      ]);
      setUsers(usersRes.data);
      setDepartments(deptRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    await api.delete(`/admin/users/${id}`);
    fetchUsers();
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const roleBadge = (role) => {
    const map = { admin: 'badge-danger', student: 'badge-info', teacher: 'badge-success', hod: 'badge-warning' };
    return <span className={`badge ${map[role] || 'badge-secondary'}`}>{role}</span>;
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>User Management</h1>
          <p>Manage all users — students, teachers, HODs and admins</p>
        </div>

        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                placeholder="Search name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14, outline: 'none', width: 220 }}
              />
              <select
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                style={{ padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14 }}
              >
                <option value="">All Roles</option>
                {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowImport(true)}>
                📥 Import CSV
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditUser(null); setShowModal(true); }}>
                + Add User
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading"><div className="spinner" /> Loading users...</div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={8} style={{ textAlign: 'center', color: '#9ca3af', padding: 40 }}>No users found</td></tr>
                  ) : filtered.map(u => (
                    <tr key={u._id}>
                      <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{u.userId || '—'}</td>
                      <td style={{ fontWeight: 500 }}>{u.name}</td>
                      <td style={{ color: '#6b7280', fontSize: 13 }}>{u.email}</td>
                      <td>{roleBadge(u.role)}</td>
                      <td>{u.department?.name || '—'}</td>
                      <td>{u.semester ? `Sem ${u.semester}` : '—'}</td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => { setEditUser(u); setShowModal(true); }}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div style={{ padding: '12px 0 0', fontSize: 13, color: '#9ca3af' }}>
            Showing {filtered.length} of {users.length} users
          </div>
        </div>

        {showModal && (
          <UserModal
            user={editUser}
            departments={departments}
            onClose={() => setShowModal(false)}
            onSave={() => { setShowModal(false); fetchUsers(); }}
          />
        )}
        {showImport && (
          <ImportModal onClose={() => setShowImport(false)} onDone={fetchUsers} />
        )}
      </main>
    </div>
  );
}
