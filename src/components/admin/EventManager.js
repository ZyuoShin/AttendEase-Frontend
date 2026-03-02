import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../layout/ConfirmModal';

const EventManager = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [deleteModal, setDeleteModal] = useState(null);
    const [completing, setCompleting] = useState(null);
    const [togglingId, setTogglingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const emptyForm = {
        title: '', description: '', eventDate: '',
        startTime: '', endTime: '', location: '',
        department: 'All', maxAttendees: 0,
    };
    const [form, setForm] = useState(emptyForm);

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        try {
            const params = filterStatus !== 'all' ? { status: filterStatus } : {};
            const res = await API.get('/events', { params });
            setEvents(res.data.data.events);
        } catch { }
        finally { setLoading(false); }
    }, [filterStatus]);

    useEffect(() => { fetchEvents(); }, [fetchEvents]);

    // Auto-clear messages
    useEffect(() => {
        if (success || error) {
            const t = setTimeout(() => { setSuccess(''); setError(''); }, 4000);
            return () => clearTimeout(t);
        }
    }, [success, error]);

    const handleEdit = (ev) => {
        setEditingEvent(ev);
        setForm({
            title: ev.title,
            description: ev.description || '',
            eventDate: ev.eventDate?.split('T')[0] || '',
            startTime: ev.startTime,
            endTime: ev.endTime,
            location: ev.location,
            department: ev.department,
            maxAttendees: ev.maxAttendees || 0,
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true); setError(''); setSuccess('');
        try {
            if (editingEvent) {
                await API.put(`/events/${editingEvent._id}`, form);
                setSuccess('Event updated successfully.');
            } else {
                await API.post('/events', form);
                setSuccess('Event created successfully.');
            }
            setShowForm(false);
            setEditingEvent(null);
            setForm(emptyForm);
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.message || 'Save failed.');
        } finally { setSaving(false); }
    };

    const handleDelete = async () => {
        try {
            await API.delete(`/events/${deleteModal._id}`);
            setSuccess('Event deleted.');
            setDeleteModal(null);
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.message || 'Delete failed.');
            setDeleteModal(null);
        }
    };

    const handleComplete = async () => {
        try {
            await API.put(`/events/${completing._id}`, { status: 'completed' });
            setSuccess(`"${completing.title}" marked as completed and locked.`);
            setCompleting(null);
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed.');
            setCompleting(null);
        }
    };

    const handleToggleScanning = async (ev) => {
        setTogglingId(ev._id);
        setError(''); setSuccess('');
        try {
            const res = await API.put(`/admin/events/${ev._id}/toggle-scanning`);
            setSuccess(res.data.message);
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.message || 'Toggle failed.');
        } finally { setTogglingId(null); }
    };

    const handleReopenScanning = async (ev) => {
        setTogglingId(ev._id);
        try {
            await API.post(`/events/${ev._id}/reopen-scanning`);
            setSuccess('Scanning reopened.');
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed.');
        } finally { setTogglingId(null); }
    };

    const handleTriggerMissed = async () => {
        try {
            const res = await API.post('/admin/trigger/mark-missed');
            setSuccess(res.data.message);
        } catch (err) {
            setError('Trigger failed.');
        }
    };

    const handleTriggerStatuses = async () => {
        try {
            const res = await API.post('/admin/trigger/update-statuses');
            setSuccess(`Status update done: ${res.data.data.movedToOngoing} → ongoing, ${res.data.data.autoCompleted} → completed`);
            fetchEvents();
        } catch (err) {
            setError('Trigger failed.');
        }
    };

    const statusBadge = (ev) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            <span className={`badge ${
                ev.status === 'completed' ? 'badge-secondary' :
                ev.status === 'ongoing' ? 'badge-success' :
                ev.status === 'upcoming' ? 'badge-info' : 'badge-danger'
            }`}>{ev.status}</span>
            {ev.isLocked && <span className="badge badge-missed"><i className="fas fa-lock"></i> Locked</span>}
            {ev.scanningActive && <span className="badge badge-success"><i className="fas fa-wifi"></i> Live</span>}
        </div>
    );

    const canToggleScanning = (ev) => {
        if (ev.status === 'cancelled') return false;
        if (ev.status === 'completed' && ev.isLocked) return user?.role === 'superadmin';
        return true;
    };

    return (
        <div className="page-content">
            {error && (
                <div className="alert alert-danger" style={{ position: 'sticky', top: 68, zIndex: 40 }}>
                    <i className="fas fa-exclamation-circle"></i> {error}
                </div>
            )}
            {success && (
                <div className="alert alert-success" style={{ position: 'sticky', top: 68, zIndex: 40 }}>
                    <i className="fas fa-check-circle"></i> {success}
                </div>
            )}

            {/* Top Action Bar */}
            <div className="action-bar">
                <div className="filter-bar" style={{ margin: 0 }}>
                    {['all', 'upcoming', 'ongoing', 'completed', 'cancelled'].map((f) => (
                        <button
                            key={f}
                            className={`btn btn-sm ${filterStatus === f ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => setFilterStatus(f)}
                            style={{ textTransform: 'capitalize' }}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {user?.role === 'superadmin' && (
                        <>
                            <button className="btn btn-outline btn-sm" onClick={handleTriggerStatuses} title="Manually run event status update">
                                <i className="fas fa-sync-alt"></i> Sync Statuses
                            </button>
                            <button className="btn btn-outline btn-sm" onClick={handleTriggerMissed} title="Manually mark missed attendances">
                                <i className="fas fa-user-times"></i> Mark Missed
                            </button>
                        </>
                    )}
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => { setShowForm(true); setEditingEvent(null); setForm(emptyForm); }}
                    >
                        <i className="fas fa-plus"></i> Create Event
                    </button>
                </div>
            </div>

            {/* Create/Edit Form */}
            {showForm && (
                <div className="card">
                    <div className="card-header">
                        <h3><i className={`fas ${editingEvent ? 'fa-edit' : 'fa-plus-circle'}`}></i> {editingEvent ? 'Edit Event' : 'Create New Event'}</h3>
                        <button className="btn btn-outline btn-sm" onClick={() => { setShowForm(false); setEditingEvent(null); }}>
                            <i className="fas fa-times"></i> Cancel
                        </button>
                    </div>
                    <div className="card-body">
                        <form onSubmit={handleSave}>
                            <div className="form-group">
                                <label>Title *</label>
                                <input className="form-control" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Event title" required />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea className="form-control" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Optional description..." />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Event Date *</label>
                                    <input type="date" className="form-control" value={form.eventDate} onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))} required />
                                </div>
                                <div className="form-group">
                                    <label>Start Time *</label>
                                    <input type="time" className="form-control" value={form.startTime} onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))} required />
                                </div>
                                <div className="form-group">
                                    <label>End Time *</label>
                                    <input type="time" className="form-control" value={form.endTime} onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))} required />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Location *</label>
                                    <input className="form-control" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Venue / location" required />
                                </div>
                                <div className="form-group">
                                    <label>Department</label>
                                    <input className="form-control" value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} placeholder="All / specific dept" />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Max Attendees <span style={{ color: 'var(--medium)', fontWeight: 400 }}>(0 = unlimited)</span></label>
                                <input type="number" className="form-control" style={{ maxWidth: 200 }} value={form.maxAttendees} onChange={(e) => setForm((f) => ({ ...f, maxAttendees: parseInt(e.target.value) || 0 }))} min={0} />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div> Saving...</> : <><i className="fas fa-save"></i> {editingEvent ? 'Save Changes' : 'Create Event'}</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Events Table */}
            <div className="card">
                <div className="card-header">
                    <h3><i className="fas fa-calendar-alt"></i> Events {events.length > 0 && <span style={{ color: 'var(--medium)', fontWeight: 400 }}>({events.length})</span>}</h3>
                </div>
                <div className="card-body" style={{ padding: 0 }}>
                    {loading ? (
                        <div className="loading-spinner"><div className="spinner"></div></div>
                    ) : events.length === 0 ? (
                        <div className="empty-state">
                            <i className="fas fa-calendar-times" style={{ fontSize: '2.5rem', display: 'block', marginBottom: 8 }}></i>
                            No events found.
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table */}
                            <div className="table-wrapper desktop-only">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Title</th>
                                            <th>Date & Time</th>
                                            <th>Location</th>
                                            <th>Dept</th>
                                            <th>Status</th>
                                            <th>Scanning</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {events.map((ev) => (
                                            <tr key={ev._id}>
                                                <td><strong>{ev.title}</strong></td>
                                                <td>
                                                    <div>{new Date(ev.eventDate).toLocaleDateString()}</div>
                                                    <div style={{ fontSize: '0.78rem', color: 'var(--medium)' }}>{ev.startTime} – {ev.endTime}</div>
                                                </td>
                                                <td>{ev.location}</td>
                                                <td><span style={{ fontSize: '0.82rem' }}>{ev.department}</span></td>
                                                <td>{statusBadge(ev)}</td>
                                                <td>
                                                    {canToggleScanning(ev) ? (
                                                        <button
                                                            className={`btn btn-sm ${ev.scanningActive ? 'btn-danger' : 'btn-success'}`}
                                                            onClick={() => handleToggleScanning(ev)}
                                                            disabled={togglingId === ev._id}
                                                            style={{ minWidth: 100 }}
                                                        >
                                                            {togglingId === ev._id ? (
                                                                <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }}></div> ...</>
                                                            ) : ev.scanningActive ? (
                                                                <><i className="fas fa-stop-circle"></i> Stop</>
                                                            ) : (
                                                                <><i className="fas fa-play-circle"></i> Start</>
                                                            )}
                                                        </button>
                                                    ) : (
                                                        <span style={{ fontSize: '0.8rem', color: 'var(--medium)' }}>—</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: 6 }}>
                                                        <button className="btn btn-outline btn-sm" onClick={() => handleEdit(ev)} title="Edit">
                                                            <i className="fas fa-edit"></i>
                                                        </button>
                                                        {ev.status !== 'completed' && ev.status !== 'cancelled' && (
                                                            <button className="btn btn-warning btn-sm" onClick={() => setCompleting(ev)} title="Mark Complete">
                                                                <i className="fas fa-flag-checkered"></i>
                                                            </button>
                                                        )}
                                                        {ev.status === 'completed' && ev.isLocked && user?.role === 'superadmin' && (
                                                            <button className="btn btn-info btn-sm" onClick={() => handleReopenScanning(ev)} title="Unlock" disabled={togglingId === ev._id}>
                                                                <i className="fas fa-unlock"></i>
                                                            </button>
                                                        )}
                                                        {user?.role === 'superadmin' && (
                                                            <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal(ev)} title="Delete">
                                                                <i className="fas fa-trash"></i>
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="mobile-only event-mobile-list">
                                {events.map((ev) => (
                                    <div key={ev._id} className="event-mobile-card">
                                        <div className="event-mobile-header">
                                            <div>
                                                <strong>{ev.title}</strong>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--medium)', marginTop: 2 }}>
                                                    {new Date(ev.eventDate).toLocaleDateString()} • {ev.startTime}–{ev.endTime}
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--medium)' }}>
                                                    <i className="fas fa-map-marker-alt"></i> {ev.location}
                                                </div>
                                            </div>
                                            <div>{statusBadge(ev)}</div>
                                        </div>
                                        <div className="event-mobile-actions">
                                            {canToggleScanning(ev) && (
                                                <button
                                                    className={`btn btn-sm ${ev.scanningActive ? 'btn-danger' : 'btn-success'}`}
                                                    onClick={() => handleToggleScanning(ev)}
                                                    disabled={togglingId === ev._id}
                                                    style={{ flex: 1 }}
                                                >
                                                    {ev.scanningActive ? <><i className="fas fa-stop-circle"></i> Stop Scanning</> : <><i className="fas fa-play-circle"></i> Start Scanning</>}
                                                </button>
                                            )}
                                            <button className="btn btn-outline btn-sm" onClick={() => handleEdit(ev)}><i className="fas fa-edit"></i></button>
                                            {ev.status !== 'completed' && ev.status !== 'cancelled' && (
                                                <button className="btn btn-warning btn-sm" onClick={() => setCompleting(ev)}><i className="fas fa-flag-checkered"></i></button>
                                            )}
                                            {user?.role === 'superadmin' && (
                                                <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal(ev)}><i className="fas fa-trash"></i></button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Modals */}
            <ConfirmModal
                isOpen={!!deleteModal}
                title="Delete Event"
                message={`Permanently delete "${deleteModal?.title}"? All attendance records for this event will remain but the event will be gone.`}
                confirmText="Delete Event"
                confirmClass="btn-danger"
                onConfirm={handleDelete}
                onCancel={() => setDeleteModal(null)}
            />
            <ConfirmModal
                isOpen={!!completing}
                title="Complete Event"
                message={`Mark "${completing?.title}" as completed? Scanning will be locked and absent students will be marked as Missed.`}
                confirmText="Mark Completed"
                confirmClass="btn-success"
                onConfirm={handleComplete}
                onCancel={() => setCompleting(null)}
            />
        </div>
    );
};

export default EventManager;