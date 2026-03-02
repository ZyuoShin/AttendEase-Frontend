import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';

const EmergencyPanel = () => {
    const [events, setEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        API.get('/events', { params: { status: 'ongoing' } })
            .then((res) => setEvents(res.data.data.events))
            .catch(() => {});
    }, []);

    const fetchEmergency = useCallback(async () => {
        if (!selectedEventId) return;
        setLoading(true); setError('');
        try {
            const res = await API.get(`/emergency/event/${selectedEventId}`);
            setData(res.data.data);
        } catch {
            setError('Failed to load emergency data.');
        } finally { setLoading(false); }
    }, [selectedEventId]);

    useEffect(() => { fetchEmergency(); }, [fetchEmergency]);

    return (
        <div className="page-content">
            <div className="alert" style={{ background: '#fff1f2', border: '1px solid #fecdd3', color: '#9f1239', marginBottom: 20 }}>
                <i className="fas fa-ambulance"></i> <strong>Emergency Access Panel</strong> — All accesses are logged in the audit system.
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-body">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Select Active Event</label>
                        <select className="form-control" value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
                            <option value="">-- Select Event --</option>
                            {events.map((ev) => (
                                <option key={ev._id} value={ev._id}>{ev.title} — {ev.location}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {loading && <div className="loading-spinner"><div className="spinner"></div></div>}

            {data && !loading && (
                <div className="card">
                    <div className="card-header">
                        <h3><i className="fas fa-users"></i> {data.totalAttendees} Attendees — {data.event?.title}</h3>
                    </div>
                    <div className="card-body">
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Student ID</th>
                                        <th>Contact</th>
                                        <th>Emergency Contact</th>
                                        <th>Medical Notes</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.attendees.map((a, i) => (
                                        <tr key={i}>
                                            <td><strong>{a.fullName}</strong><br /><small>{a.department}</small></td>
                                            <td>{a.studentId}</td>
                                            <td>{a.contactNumber || '—'}</td>
                                            <td>
                                                {a.emergency?.contactName ? (
                                                    <>
                                                        <strong>{a.emergency.contactName}</strong>
                                                        <br /><small>{a.emergency.relationship}</small>
                                                        <br /><small>{a.emergency.contactNumber}</small>
                                                    </>
                                                ) : '—'}
                                            </td>
                                            <td style={{ fontSize: '0.82rem', color: 'var(--medium)' }}>
                                                {a.emergency?.medicalConditions || a.emergency?.allergies || '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmergencyPanel;