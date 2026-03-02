import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';
import ConfirmModal from '../layout/ConfirmModal';

const UserManager = () => {
    const [users, setUsers] = useState([]);
    const [roleCounts, setRoleCounts] = useState({});
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [deleteModal, setDeleteModal] = useState(null);
    const [roleModal, setRoleModal] = useState(null);
    const [newRole, setNewRole] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showCreateAdmin, setShowCreateAdmin] = useState(false);
    const [adminForm, setAdminForm] = useState({ email: '', password: '' });

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await API.get('/admin/users', { params: { search, role: roleFilter, limit: 100 } });
            setUsers(res.data.data.users);
            setRoleCounts(res.data.data.roleCounts);
        } catch { } finally { setLoading(false); }
    }, [search, roleFilter]);

    useEffect(() => {
        const t = setTimeout(fetchUsers, 400);
        return () => clearTimeout(t);
    }, [fetchUsers]);

    const handleToggleStatus = async (userId) => {
        setProcessing(true);
        try {
            await API.put(`/admin/users/${userId}/toggle-status`);
            setSuccess('Status updated.');
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed.');
        } finally { setProcessing(false); }
    };

    const handleRoleChange = async () => {
        if (!newRole) return;
        setProcessing(true);
        try {
            await API.put(`/admin/users/${roleModal._id}/change-role`, { role: newRole });
            setSuccess(`Role changed to ${newRole}.`);
            setRoleModal(null);
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed.');
        } finally { setProcessing(false); }
    };

    const handleDelete = async () => {
        setProcessing(true);
        try {
            await API.delete(`/admin/users/${deleteModal._id}`);
            setSuccess('User deleted.');
            setDeleteModal(null);
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Delete failed.');
        } finally { setProcessing(false); }
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        setProcessing(true);
        setError('');
        try {
            await API.post('/admin/create-admin', adminForm);
            setSuccess('Admin account created.');
            setShowCreateAdmin(false);
            setAdminForm({ email: '', password: '' });
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create admin.');
        } finally { setProcessing(false); }
    };

    const roleBadge = (role) => {
        const map = { superadmin: 'badge-missed', admin: 'badge-warning', student: 'badge-info' };
        return <span className={`badge ${map[role] || 'badge-secondary'}`}>{role}</span>;
    };

    return (
        <div className="page-content">
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
                {[
                    { label: 'Total', value: roleCounts.total, color: '#dbeafe', iconColor: '#2563eb', icon: 'fa-users' },
                    { label: 'Students', value: roleCounts.students, color: '#d1fae5', iconColor: '#059669', icon: 'fa-user-graduate' },
                    { label: 'Admins', value: roleCounts.admins, color: '#fef3c7', iconColor: '#d97706', icon: 'fa-user-shield' },
                    { label: 'Active', value: roleCounts.active, color: '#f0fdf4', iconColor: '#16a34a', icon: 'fa-check-circle' },
                ].map((s) => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color }}>
                            <i className={`fas ${s.icon}`} style={{ color: s.iconColor }}></i>
                        </div>
                        <div className="stat-info"><h3>{s.value || 0}</h3><p>{s.label}</p></div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <input className="form-control" style={{ width: 260 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by email..." />
                <select className="form-control" style={{ width: 160 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                    <option value="">All Roles</option>
                    <option value="student">Students</option>
                    <option value="admin">Admins</option>
                    <option value="superadmin">SuperAdmins</option>
                </select>
                <button className="btn btn-primary" onClick={() => setShowCreateAdmin(true)}>
                    <i className="fas fa-user-plus"></i> Create Admin
                </button>
            </div>

            {showCreateAdmin && (
                <div className="card" style={{ marginBottom: 20 }}>
                    <div className="card-header">
                        <h3>Create Admin Account</h3>
                        <button className="btn btn-outline btn-sm" onClick={() => setShowCreateAdmin(false)}>Cancel</button>
                    </div>
                    <div className="card-body">
                        <form onSubmit={handleCreateAdmin}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Email *</label>
                                    <input type="email" className="form-control" value={adminForm.email} onChange={(e) => setAdminForm((f) => ({ ...f, email: e.target.value }))} required />
                                </div>
                                <div className="form-group">
                                    <label>Password *</label>
                                    <input type="password" className="form-control" value={adminForm.password} onChange={(e) => setAdminForm((f) => ({ ...f, password: e.target.value }))} minLength={6} required />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={processing}>
                                {processing ? 'Creating...' : <><i className="fas fa-user-plus"></i> Create Admin</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <div className="card">
                <div className="card-header"><h3><i className="fas fa-users-cog"></i> All Users</h3></div>
                <div className="card-body">
                    {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Student</th>
                                        <th>Status</th>
                                        <th>Must Change PW</th>
                                        <th>Joined</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr key={u._id}>
                                            <td>{u.email}</td>
                                            <td>{roleBadge(u.role)}</td>
                                            <td style={{ fontSize: '0.82rem' }}>{u.studentProfile?.fullName || '—'}</td>
                                            <td>
                                                <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                                                    {u.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td>
                                                {u.mustChangePassword && <span className="badge badge-warning">Yes</span>}
                                            </td>
                                            <td style={{ fontSize: '0.8rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <button
                                                        className={`btn btn-sm ${u.isActive ? 'btn-warning' : 'btn-success'}`}
                                                        onClick={() => handleToggleStatus(u._id)}
                                                        disabled={processing}
                                                        title={u.isActive ? 'Deactivate' : 'Activate'}
                                                    >
                                                        <i className={`fas ${u.isActive ? 'fa-ban' : 'fa-check'}`}></i>
                                                    </button>
                                                    <button
                                                        className="btn btn-outline btn-sm"
                                                        onClick={() => { setRoleModal(u); setNewRole(u.role); }}
                                                        title="Change Role"
                                                    >
                                                        <i className="fas fa-user-tag"></i>
                                                    </button>
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => setDeleteModal(u)}
                                                        title="Delete"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={!!deleteModal}
                title="Delete User"
                message={`Permanently delete "${deleteModal?.email}"? This also removes their student profile.`}
                confirmText="Delete Permanently"
                confirmClass="btn-danger"
                onConfirm={handleDelete}
                onCancel={() => setDeleteModal(null)}
                loading={processing}
            />

            {roleModal && (
                <div className="modal-overlay" onClick={() => setRoleModal(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Change Role</h2>
                        <p><strong>{roleModal.email}</strong></p>
                        <p style={{ color: 'var(--medium)', marginBottom: 16 }}>Current role: {roleModal.role}</p>
                        <div className="form-group">
                            <label>New Role</label>
                            <select className="form-control" value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                                <option value="student">Student</option>
                                <option value="admin">Admin</option>
                                <option value="superadmin">Super Admin</option>
                            </select>
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-outline" onClick={() => setRoleModal(null)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleRoleChange} disabled={processing || newRole === roleModal.role}>
                                {processing ? 'Changing...' : 'Change Role'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManager;