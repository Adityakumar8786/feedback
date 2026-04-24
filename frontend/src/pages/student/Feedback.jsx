import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../../layouts/Sidebar.jsx';
import api from '../../services/api.js';

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(star => (
        <span
          key={star}
          className={`star ${star <= (hover || value) ? 'filled' : 'empty'}`}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          title={['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][star]}
        >
          ★
        </span>
      ))}
      {value > 0 && (
        <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 6, alignSelf: 'center' }}>
          {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][value]}
        </span>
      )}
    </div>
  );
}

export default function StudentFeedback() {
  const { id } = useParams(); // assignment id
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [assignment, setAssignment] = useState(null);
  const [ratings, setRatings] = useState({});
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [qRes, subRes] = await Promise.all([
          api.get('/student/questions'),
          api.get('/student/subjects'),
        ]);
        setQuestions(qRes.data);
        const found = subRes.data.find(s => s._id === id);
        if (!found) {
          setError('Assignment not found.');
          setLoading(false);
          return;
        }
        if (found.feedbackSubmitted) {
          setError('You have already submitted feedback for this subject.');
          setLoading(false);
          return;
        }
        setAssignment(found);
        // Init all ratings to 0
        const init = {};
        qRes.data.forEach(q => { init[q._id] = 0; });
        setRatings(init);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load feedback form.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleRating = (questionId, value) => {
    setRatings(prev => ({ ...prev, [questionId]: value }));
  };

  const allRated = questions.every(q => (ratings[q._id] || 0) > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!allRated) {
      setError('Please rate all questions before submitting.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const responses = Object.entries(ratings).map(([questionId, rating]) => ({ questionId, rating }));
      await api.post('/student/feedback', {
        assignmentId: id,
        responses,
        comment: comment.trim(),
      });
      setSuccess(true);
      setTimeout(() => navigate('/student/dashboard'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="loading"><div className="spinner" />Loading feedback form...</div>
      </main>
    </div>
  );

  if (success) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div style={{ maxWidth: 560, margin: '80px auto', textAlign: 'center' }}>
          <div style={{ fontSize: 72, marginBottom: 16 }}>🎉</div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Feedback Submitted!</h2>
          <p style={{ color: '#6b7280' }}>Thank you. Your feedback has been recorded. Redirecting to dashboard...</p>
        </div>
      </main>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <button
            onClick={() => navigate('/student/dashboard')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            ← Back to Dashboard
          </button>
          <h1>Submit Feedback</h1>
          <p>Your ratings are anonymous and help improve teaching quality</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
            {error.includes('already') && (
              <button className="btn btn-secondary btn-sm" style={{ marginLeft: 12 }} onClick={() => navigate('/student/dashboard')}>
                Back to Dashboard
              </button>
            )}
          </div>
        )}

        {assignment && !error && (
          <form onSubmit={handleSubmit}>
            {/* Subject info card */}
            <div className="card" style={{ marginBottom: 20, borderLeft: '4px solid #4f46e5' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{assignment.subject?.name}</h3>
                  <div style={{ fontSize: 14, color: '#6b7280' }}>
                    <span style={{ fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 8px', borderRadius: 4, marginRight: 8 }}>{assignment.subject?.code}</span>
                    {assignment.subject?.department?.name} &bull; Section {assignment.section} &bull; Semester {assignment.semester}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600 }}>{assignment.teacher?.name}</div>
                  <div style={{ fontSize: 13, color: '#9ca3af' }}>Your Teacher</div>
                </div>
              </div>
            </div>

            {/* Questions */}
            <div className="feedback-card">
              <h4>Rate your teacher (1 = Poor, 5 = Excellent)</h4>
              {questions.map((q, i) => (
                <div key={q._id} className="rating-group">
                  <div className="rating-label">
                    <strong>Q{i + 1}.</strong> {q.text}
                    <span>{q.category}</span>
                  </div>
                  <StarRating
                    value={ratings[q._id] || 0}
                    onChange={(val) => handleRating(q._id, val)}
                  />
                </div>
              ))}
            </div>

            {/* Comment */}
            <div className="card" style={{ marginTop: 16 }}>
              <h4 style={{ fontWeight: 600, marginBottom: 12, fontSize: 15 }}>Additional Comments (optional)</h4>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Share any additional thoughts about the teaching, course content, or suggestions for improvement..."
                rows={4}
                maxLength={500}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14, resize: 'vertical', outline: 'none', fontFamily: 'inherit' }}
              />
              <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4, textAlign: 'right' }}>{comment.length}/500</div>
            </div>

            {/* Progress indicator */}
            <div className="card" style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>Rating Progress</span>
                <span style={{ fontSize: 13, color: '#6b7280' }}>
                  {Object.values(ratings).filter(v => v > 0).length} / {questions.length} rated
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${questions.length ? (Object.values(ratings).filter(v => v > 0).length / questions.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            {!allRated && (
              <div className="alert alert-warning" style={{ marginTop: 16 }}>
                Please rate all {questions.length} questions to submit.
              </div>
            )}

            <div style={{ marginTop: 20, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/student/dashboard')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting || !allRated}>
                {submitting ? 'Submitting...' : '✓ Submit Feedback'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
