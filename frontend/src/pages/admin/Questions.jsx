import React, { useState, useEffect } from 'react';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';

const CATEGORIES = ['teaching', 'communication', 'knowledge', 'punctuality', 'overall'];

function QuestionModal({ question, onClose, onSave }) {
  const [form, setForm] = useState({
    text: question?.text || '',
    category: question?.category || 'overall',
    order: question?.order || 0,
    active: question?.active !== false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (question) {
        await api.put(`/admin/questions/${question._id}`, form);
      } else {
        await api.post('/admin/questions', form);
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
          <h3>{question ? 'Edit Question' : 'Add New Question'}</h3>
          <button onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Question Text *</label>
            <textarea
              name="text"
              value={form.text}
              onChange={handleChange}
              placeholder="Enter the feedback question..."
              rows={3}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Display Order</label>
              <input type="number" name="order" value={form.order} onChange={handleChange} min={0} />
            </div>
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox"
              name="active"
              id="active"
              checked={form.active}
              onChange={handleChange}
              style={{ width: 'auto' }}
            />
            <label htmlFor="active" style={{ marginBottom: 0 }}>Active (show in feedback forms)</label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (question ? 'Update' : 'Add Question')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const categoryColors = {
  teaching: 'badge-info',
  communication: 'badge-success',
  knowledge: 'badge-warning',
  punctuality: 'badge-secondary',
  overall: 'badge-danger',
};

export default function AdminQuestions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editQuestion, setEditQuestion] = useState(null);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/questions');
      setQuestions(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchQuestions(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this question?')) return;
    await api.delete(`/admin/questions/${id}`);
    fetchQuestions();
  };

  const handleToggle = async (q) => {
    await api.put(`/admin/questions/${q._id}`, { ...q, active: !q.active });
    fetchQuestions();
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Feedback Questions</h1>
          <p>Manage questions shown to students during feedback</p>
        </div>

        <div className="alert alert-info">
          These questions are rated 1–5 by students. Active questions appear in all feedback forms.
        </div>

        <div className="card">
          <div className="card-header">
            <span style={{ fontSize: 14, color: '#6b7280' }}>
              {questions.filter(q => q.active).length} active / {questions.length} total
            </span>
            <button className="btn btn-primary btn-sm" onClick={() => { setEditQuestion(null); setShowModal(true); }}>
              + Add Question
            </button>
          </div>

          {loading ? (
            <div className="loading"><div className="spinner" />Loading...</div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>Order</th>
                    <th>Question</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#9ca3af', padding: 40 }}>No questions yet. Add your first question.</td></tr>
                  ) : questions.map((q, i) => (
                    <tr key={q._id}>
                      <td style={{ textAlign: 'center', color: '#9ca3af', fontWeight: 600 }}>{q.order || i + 1}</td>
                      <td style={{ maxWidth: 400, lineHeight: 1.5 }}>{q.text}</td>
                      <td>
                        <span className={`badge ${categoryColors[q.category] || 'badge-secondary'}`}>
                          {q.category}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggle(q)}
                          className={`badge ${q.active ? 'badge-success' : 'badge-danger'}`}
                          style={{ border: 'none', cursor: 'pointer' }}
                        >
                          {q.active ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => { setEditQuestion(q); setShowModal(true); }}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showModal && (
          <QuestionModal
            question={editQuestion}
            onClose={() => setShowModal(false)}
            onSave={() => { setShowModal(false); fetchQuestions(); }}
          />
        )}
      </main>
    </div>
  );
}
