import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../layout/ConfirmModal';

const BackupManager = () => {
    const { user } = useAuth();
    const [backups, setBackups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [restoreModal, setRestoreModal] = useState(null);
    const [restoring, setRestoring] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchBackups = useCallback(async () => {
        setLoading(true);
        try {
            const res = await API.get('/backup/list');
            setBackups(res.data.data);
        } catch { } finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchBackups(); }, [fetchBackups]);

    const handleCreate = async () => {
        setCreating(true); setError(''); setSuccess('');
        try {
            await API.post('/backup/create');
            setSuccess('Backup created successfully.');
            fetchBackups();
        } catch (err) {
            setError(err.response?.data?.message || 'Backup failed.');
        } finally { setCreating(false); }
    };

    const handleRestore = async () => {
        setRestoring(true);
        try {
            await API.post(`/backup/restore/${restoreModal._id}`, { confirmRestore: true });
            setSuccess('System restored successfully.');
            setRestoreModal(null);
            fetchBackups();
        } catch (err) {
            setError(err.response?.data?.message || 'Restore failed.');
        } finally { setRestoring(false); }
    };

    const formatBytes = (bytes) => {
        if (!bytes) return '—';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / 1048576).toFixed(2)} MB`;
    };

    return (
        <div className="page-content">
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                <button className="btn btn-primary" onClick={handleCreate} disabled={creating}>
                    {creating ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></div> Creating...</> : <><i className="fas fa-database"></i> Create Backup</>}
                </button>
            </div>

            <div className="card">
                <div className="card-header"><h3><i className="fas fa-database"></i> Backup History</h3></div>
                <div className="card-body">
                    {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : backups.length === 0 ? (
                        <p className="empty-state">No backups yet.</p>
                    ) : (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Filename</th>
                                        <th>Type</th>
                                        <th>Size</th>
                                        <th>Records</th>
                                        <th>Created</th>
                                        <th>Status</th>
                                        {user?.role === 'superadmin' && <th>Actions</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {backups.map((b) => (
                                        <tr key={b._id}>
                                            <td style={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>{b.filename}</td>
                                            <td><span className={`badge ${b.type === 'automatic' ? 'badge-info' : 'badge-secondary'}`}>{b.type}</span></td>
                                            <td>{formatBytes(b.size)}</td>
                                            <td style={{ fontSize: '0.82rem' }}>
                                                {b.recordCounts ? Object.entries(b.recordCounts).map(([k, v]) => `${k}: ${v}`).join(', ') : '—'}
                                            </td>
                                            <td style={{ fontSize: '0.82rem' }}>{new Date(b.createdAt).toLocaleString()}</td>
                                            <td>
                                                <span className={`badge ${b.status === 'completed' ? 'badge-success' : b.status === 'restored' ? 'badge-warning' : 'badge-danger'}`}>
                                                    {b.status}
                                                </span>
                                            </td>
                                            {user?.role === 'superadmin' && (
                                                <td>
                                                    <button className="btn btn-warning btn-sm" onClick={() => setRestoreModal(b)}>
                                                        <i className="fas fa-undo"></i> Restore
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={!!restoreModal}
                title="⚠️ Restore System"
                message={`This will OVERWRITE all current data with the backup from ${restoreModal ? new Date(restoreModal.createdAt).toLocaleString() : ''}. This cannot be undone. Are you absolutely sure?`}
                confirmText="Yes, Restore System"
                confirmClass="btn-danger"
                onConfirm={handleRestore}
                onCancel={() => setRestoreModal(null)}
                loading={restoring}
            />
        </div>
    );
};

export default BackupManager;