import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';
import ConfirmModal from '../layout/ConfirmModal';

const AppealReview = () => {
    const [appeals, setAppeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [modal, setModal] = useState(null);
    const [remarks, setRemarks] = useState('');
    const [processing, setProcessing] = useState(false);

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const res = await API.get('/appeals', { params: { status: filter } });
            setAppeals(res.data.data.appeals);
        } catch { } finally { setLoading(false); }
    }, [filter]);

    useEffect(() => { fetch(); }, [fetch]);

    const handleReview = async (status) => {
        setProcessing(true);
        try {
            await API.put(`/appeals/${modal._id}/review`, { status, adminRemarks: remarks });
            setModal(null); setRemarks('');
            fetch();
        } catch { } finally { setProcessing(false); }
    };

    const statusBadge = (s) => {
        const m = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger' };
        return <span className={`badge ${m[s]}`}>{s}</span>;
    };

    return (
        <div className="page-content">
            <div className="filter-bar">
                {['pending', 'approved', 'rejected'].map((f) => (
                    <button key={f} className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>{f}</button>
                ))}
            </div>
            <div className="card">
                <div className="card-header"><h3><i className="fas fa-gavel"></i> Appeals ({filter})</h3></div>
                <div className="card-body">
                    {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead><tr><th>Student</th><th>Event</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
                                <tbody>
                                    {appeals.map((ap) => (
                                        <tr key={ap._id}>
                                            <td><strong>{ap.student?.fullName}</strong><br /><small>{ap.student?.studentId}</small></td>
                                            <td>{ap.event?.title}</td>
                                            <td>{new Date(ap.createdAt).toLocaleDateString()}</td>
                                            <td>{statusBadge(ap.status)}</td>
                                            <td>{ap.status === 'pending' && (
                                                <button className="btn btn-primary btn-sm" onClick={() => { setModal(ap); setRemarks(''); }}>Review</button>
                                            )}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
            {modal && (
                <div className="modal-overlay" onClick={() => setModal(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Review Appeal</h2>
                        <p><strong>Student:</strong> {modal.student?.fullName} ({modal.student?.studentId})</p>
                        <p><strong>Event:</strong> {modal.event?.title}</p>
                        <p><strong>Reason:</strong> {modal.reason}</p>
                        <div className="form-group" style={{ marginTop: 16 }}>
                            <label>Admin Remarks</label>
                            <textarea className="form-control" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional remarks..." />
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-outline" onClick={() => setModal(null)}>Cancel</button>
                            <button className="btn btn-danger" onClick={() => handleReview('rejected')} disabled={processing}>Reject</button>
                            <button className="btn btn-success" onClick={() => handleReview('approved')} disabled={processing}>Approve</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppealReview;