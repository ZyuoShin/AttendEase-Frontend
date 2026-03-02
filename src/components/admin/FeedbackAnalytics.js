import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';

const StarDisplay = ({ value }) => (
    <span>
        {[1, 2, 3, 4, 5].map((s) => (
            <i key={s} className="fas fa-star" style={{ color: s <= Math.round(value) ? '#f59e0b' : '#e5e7eb', fontSize: '0.9rem' }}></i>
        ))}
        <span style={{ marginLeft: 6, fontSize: '0.85rem', color: 'var(--medium)' }}>{Number(value).toFixed(1)}</span>
    </span>
);

const FeedbackAnalytics = () => {
    const [events, setEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        API.get('/events', { params: { status: 'completed' } })
            .then((res) => setEvents(res.data.data.events))
            .catch(() => {});
    }, []);

    const fetchFeedback = useCallback(async () => {
        if (!selectedEventId) return;
        setLoading(true); setError('');
        try {
            const res = await API.get(`/feedback/event/${selectedEventId}`);
            setData(res.data.data);
        } catch {
            setError('Failed to load feedback.');
        } finally { setLoading(false); }
    }, [selectedEventId]);

    useEffect(() => { fetchFeedback(); }, [fetchFeedback]);

    return (
        <div className="page-content">
            <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-body">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Select Completed Event</label>
                        <select className="form-control" value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
                            <option value="">-- Select Event --</option>
                            {events.map((ev) => (
                                <option key={ev._id} value={ev._id}>
                                    {ev.title} ({new Date(ev.eventDate).toLocaleDateString()})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {loading && <div className="loading-spinner"><div className="spinner"></div></div>}

            {data && !loading && (
                <>
                    <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#ede9fe' }}><i className="fas fa-comments" style={{ color: '#7c3aed' }}></i></div>
                            <div className="stat-info"><h3>{data.summary.total}</h3><p>Total Feedback</p></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#fef3c7' }}><i className="fas fa-star" style={{ color: '#d97706' }}></i></div>
                            <div className="stat-info"><h3>{data.summary.avgOverall}</h3><p>Overall Avg</p></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#d1fae5' }}><i className="fas fa-microphone" style={{ color: '#059669' }}></i></div>
                            <div className="stat-info"><h3>{data.summary.avgSpeaker}</h3><p>Speaker Avg</p></div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#dbeafe' }}><i className="fas fa-sitemap" style={{ color: '#2563eb' }}></i></div>
                            <div className="stat-info"><h3>{data.summary.avgOrganization}</h3><p>Organization Avg</p></div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header"><h3><i className="fas fa-list"></i> Individual Feedback</h3></div>
                        <div className="card-body">
                            {data.feedbacks.length === 0 ? (
                                <p className="empty-state">No feedback submitted yet.</p>
                            ) : (
                                <div className="table-wrapper">
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th>Student</th>
                                                <th>Overall</th>
                                                <th>Speaker</th>
                                                <th>Organization</th>
                                                <th>Comments</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.feedbacks.map((fb) => (
                                                <tr key={fb._id}>
                                                    <td>
                                                        <strong>{fb.student?.fullName}</strong>
                                                        {fb.isAnonymous && <span className="badge badge-secondary" style={{ marginLeft: 6 }}>Anon</span>}
                                                    </td>
                                                    <td><StarDisplay value={fb.overallRating} /></td>
                                                    <td><StarDisplay value={fb.speakerRating} /></td>
                                                    <td><StarDisplay value={fb.organizationRating} /></td>
                                                    <td style={{ maxWidth: 240, fontSize: '0.82rem', color: 'var(--medium)' }}>
                                                        {fb.comments || '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default FeedbackAnalytics;