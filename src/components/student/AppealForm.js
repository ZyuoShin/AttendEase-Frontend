import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';

const AppealForm = () => {
    const [completedEvents, setCompletedEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [reason, setReason] = useState('');
    const [proof, setProof] = useState(null);
    const [myAppeals, setMyAppeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [tab, setTab] = useState('submit');

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [eventsRes, appealsRes] = await Promise.all([
                API.get('/events', { params: { status: 'completed' } }),
                API.get('/appeals/my-appeals'),
            ]);
            setCompletedEvents(eventsRes.data.data.events);
            setMyAppeals(appealsRes.data.data);
        } catch {
            setError('Failed to load data.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!selectedEventId || !reason.trim()) {
            setError('Please select an event and provide a reason.');
            return;
        }

        setSubmitting(true);
        try {
            const form = new FormData();
            form.append('eventId', selectedEventId);
            form.append('reason', reason);
            if (proof) form.append('proof', proof);

            await API.post('/appeals', form, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setSuccess('Appeal submitted successfully!');
            setSelectedEventId('');
            setReason('');
            setProof(null);
            fetchData();
            setTab('history');
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed.');
        } finally {
            setSubmitting(false);
        }
    };

    const statusBadge = (status) => {
        const map = {
            pending: 'badge-warning',
            approved: 'badge-success',
            rejected: 'badge-danger',
        };
        return <span className={`badge ${map[status] || 'badge-secondary'}`}>{status}</span>;
    };

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div className="page-content">
            <div className="tab-bar">
                <button className={`tab ${tab === 'submit' ? 'active' : ''}`} onClick={() => setTab('submit')}>
                    <i className="fas fa-plus-circle"></i> Submit Appeal
                </button>
                <button className={`tab ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
                    <i className="fas fa-history"></i> My Appeals ({myAppeals.length})
                </button>
            </div>

            {tab === 'submit' && (
                <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
                    <div className="card-header"><h3><i className="fas fa-file-alt"></i> Submit Attendance Appeal</h3></div>
                    <div className="card-body">
                        {error && <div className="alert alert-danger">{error}</div>}
                        {success && <div className="alert alert-success">{success}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Select Event *</label>
                                <select className="form-control" value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)} required>
                                    <option value="">-- Select a completed event --</option>
                                    {completedEvents.map((ev) => (
                                        <option key={ev._id} value={ev._id}>
                                            {ev.title} ({new Date(ev.eventDate).toLocaleDateString()})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Reason for Appeal *</label>
                                <textarea className="form-control" rows={5} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain why you were absent and why you believe your attendance should be reconsidered..." required />
                            </div>
                            <div className="form-group">
                                <label>Supporting Document (optional)</label>
                                <input type="file" className="form-control" accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" onChange={(e) => setProof(e.target.files[0])} />
                                <p className="form-hint">Allowed: images, PDF, Word documents. Max 5MB.</p>
                            </div>
                            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={submitting}>
                                {submitting ? 'Submitting...' : <><i className="fas fa-paper-plane"></i> Submit Appeal</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {tab === 'history' && (
                <div className="card">
                    <div className="card-header"><h3><i className="fas fa-history"></i> My Appeal History</h3></div>
                    <div className="card-body">
                        {myAppeals.length === 0 ? (
                            <p className="empty-state">No appeals submitted yet.</p>
                        ) : (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Event</th>
                                            <th>Date</th>
                                            <th>Status</th>
                                            <th>Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {myAppeals.map((ap) => (
                                            <tr key={ap._id}>
                                                <td>{ap.event?.title}</td>
                                                <td>{new Date(ap.createdAt).toLocaleDateString()}</td>
                                                <td>{statusBadge(ap.status)}</td>
                                                <td>{ap.adminRemarks || '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppealForm;