import React, { useState, useEffect } from 'react';
import API from '../../api/axios';

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get('/admin/dashboard')
            .then((res) => setData(res.data.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;
    if (!data) return <div className="alert alert-danger">Failed to load dashboard.</div>;

    const stats = [
        { label: 'Total Students', value: data.totalStudents, icon: 'fa-users', color: '#ede9fe', iconColor: '#7c3aed' },
        { label: 'Total Events', value: data.totalEvents, icon: 'fa-calendar-alt', color: '#dbeafe', iconColor: '#2563eb' },
        { label: 'Attendances', value: data.totalAttendance, icon: 'fa-check-circle', color: '#d1fae5', iconColor: '#059669' },
        { label: 'Missed Absences', value: data.missedAttendances, icon: 'fa-times-circle', color: '#fee2e2', iconColor: '#dc2626' },
        { label: 'Pending Appeals', value: data.pendingAppeals, icon: 'fa-gavel', color: '#fef3c7', iconColor: '#d97706' },
        { label: 'Completed Events', value: data.completedEvents, icon: 'fa-flag-checkered', color: '#f0fdf4', iconColor: '#16a34a' },
    ];

    return (
        <div className="page-content">
            <div className="stats-grid">
                {stats.map((s) => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color }}>
                            <i className={`fas ${s.icon}`} style={{ color: s.iconColor }}></i>
                        </div>
                        <div className="stat-info">
                            <h3>{s.value}</h3>
                            <p>{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card">
                <div className="card-header"><h3><i className="fas fa-calendar-check"></i> Recent Events</h3></div>
                <div className="card-body">
                    <div className="table-wrapper">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Event</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Attendees</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.recentEvents.map((ev) => (
                                    <tr key={ev._id}>
                                        <td>{ev.title}</td>
                                        <td>{new Date(ev.eventDate).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`badge ${
                                                ev.status === 'completed' ? 'badge-secondary' :
                                                ev.status === 'ongoing' ? 'badge-success' :
                                                ev.status === 'upcoming' ? 'badge-info' : 'badge-danger'
                                            }`}>{ev.status}</span>
                                            {ev.isLocked && <span className="badge badge-missed" style={{ marginLeft: 4 }}>Locked</span>}
                                        </td>
                                        <td>{ev.attendeeCount || 0}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;