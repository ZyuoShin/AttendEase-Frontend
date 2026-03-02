import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const StatusBadge = ({ status }) => {
    const map = {
        present: { label: 'Present', cls: 'badge-success' },
        late: { label: 'Late', cls: 'badge-warning' },
        absent: { label: 'Absent', cls: 'badge-danger' },
        missed: { label: 'Missed', cls: 'badge-missed' },
        excused: { label: 'Excused', cls: 'badge-info' },
    };
    const b = map[status] || { label: status, cls: 'badge-secondary' };
    return <span className={`badge ${b.cls}`}>{b.label}</span>;
};

const EventStatusBadge = ({ status }) => {
    const map = {
        upcoming: { label: 'Upcoming', cls: 'badge-info' },
        ongoing: { label: 'Active', cls: 'badge-success' },
        completed: { label: 'Completed', cls: 'badge-secondary' },
        cancelled: { label: 'Cancelled', cls: 'badge-danger' },
    };
    const b = map[status] || { label: status, cls: 'badge-secondary' };
    return <span className={`badge ${b.cls}`}>{b.label}</span>;
};

const StudentDashboard = () => {
    const { student } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await API.get('/students/dashboard');
                setData(res.data.data);
            } catch (err) {
                setError('Failed to load dashboard.');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;
    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!data) return null;

    const { analytics } = data;

    return (
        <div className="page-content">
            <div className="welcome-banner">
                <h2>Welcome back, {student?.fullName?.split(' ')[0]}! 👋</h2>
                <p>{student?.department} — {student?.program}</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#ede9fe' }}>
                        <i className="fas fa-calendar-check" style={{ color: '#7c3aed' }}></i>
                    </div>
                    <div className="stat-info">
                        <h3>{analytics.totalEvents}</h3>
                        <p>Total Events</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#d1fae5' }}>
                        <i className="fas fa-check-circle" style={{ color: '#059669' }}></i>
                    </div>
                    <div className="stat-info">
                        <h3>{analytics.presentCount}</h3>
                        <p>Present</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#fee2e2' }}>
                        <i className="fas fa-times-circle" style={{ color: '#dc2626' }}></i>
                    </div>
                    <div className="stat-info">
                        <h3>{analytics.missedCount + analytics.absentCount}</h3>
                        <p>Missed / Absent</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#dbeafe' }}>
                        <i className="fas fa-percentage" style={{ color: '#2563eb' }}></i>
                    </div>
                    <div className="stat-info">
                        <h3>{analytics.attendancePercentage}%</h3>
                        <p>Attendance Rate</p>
                    </div>
                </div>
            </div>

            <div className="grid-2col">
                <div className="card">
                    <div className="card-header">
                        <h3><i className="fas fa-history"></i> Recent Attendance</h3>
                    </div>
                    <div className="card-body">
                        {analytics.recentAttendance.length === 0 ? (
                            <p className="empty-state">No attendance records yet.</p>
                        ) : (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Event</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {analytics.recentAttendance.map((a) => (
                                            <tr key={a._id}>
                                                <td>{a.event?.title || 'Unknown Event'}</td>
                                                <td><StatusBadge status={a.status} /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3><i className="fas fa-calendar-alt"></i> Upcoming Events</h3>
                    </div>
                    <div className="card-body">
                        {analytics.upcomingEvents.length === 0 ? (
                            <p className="empty-state">No upcoming events.</p>
                        ) : (
                            <div className="event-list-mini">
                                {analytics.upcomingEvents.map((ev) => (
                                    <div key={ev._id} className="event-item-mini">
                                        <div>
                                            <strong>{ev.title}</strong>
                                            <p>{new Date(ev.eventDate).toLocaleDateString()} • {ev.location}</p>
                                        </div>
                                        <EventStatusBadge status={ev.status} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;