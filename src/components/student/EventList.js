import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';

const EventList = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(null);
    const [filter, setFilter] = useState('all');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        try {
            const params = filter !== 'all' ? { status: filter } : {};
            const res = await API.get('/events', { params });
            setEvents(res.data.data.events);
        } catch (err) {
            setError('Failed to load events.');
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const handleRegister = async (eventId) => {
        setRegistering(eventId);
        setMessage('');
        setError('');
        try {
            await API.post(`/events/${eventId}/register`);
            setMessage('Successfully registered for event!');
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setRegistering(null);
        }
    };

    const statusBadge = (status) => {
        const map = {
            upcoming: 'badge-info',
            ongoing: 'badge-success',
            completed: 'badge-secondary',
            cancelled: 'badge-danger',
        };
        return <span className={`badge ${map[status] || 'badge-secondary'}`}>{status}</span>;
    };

    return (
        <div className="page-content">
            <div className="filter-bar">
                {['all', 'upcoming', 'ongoing', 'completed'].map((f) => (
                    <button
                        key={f}
                        className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setFilter(f)}
                        style={{ textTransform: 'capitalize' }}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {message && <div className="alert alert-success"><i className="fas fa-check-circle"></i> {message}</div>}
            {error && <div className="alert alert-danger"><i className="fas fa-times-circle"></i> {error}</div>}

            {loading ? (
                <div className="loading-spinner"><div className="spinner"></div></div>
            ) : events.length === 0 ? (
                <div className="empty-state-card">
                    <i className="fas fa-calendar-times"></i>
                    <p>No events found.</p>
                </div>
            ) : (
                <div className="event-cards">
                    {events.map((ev) => (
                        <div key={ev._id} className="event-card">
                            <div className="event-card-header">
                                <h3>{ev.title}</h3>
                                {statusBadge(ev.status)}
                            </div>
                            <div className="event-card-body">
                                <p><i className="fas fa-calendar"></i> {new Date(ev.eventDate).toLocaleDateString()}</p>
                                <p><i className="fas fa-clock"></i> {ev.startTime} – {ev.endTime}</p>
                                <p><i className="fas fa-map-marker-alt"></i> {ev.location}</p>
                                <p><i className="fas fa-building"></i> {ev.department}</p>
                                {ev.description && <p className="event-desc">{ev.description}</p>}
                            </div>
                            {ev.status !== 'completed' && ev.status !== 'cancelled' && (
                                <div className="event-card-footer">
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleRegister(ev._id)}
                                        disabled={registering === ev._id}
                                    >
                                        <i className="fas fa-user-plus"></i>
                                        {registering === ev._id ? 'Registering...' : 'Register'}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EventList;