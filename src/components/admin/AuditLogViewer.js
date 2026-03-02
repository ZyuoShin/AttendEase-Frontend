import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const AuditLogViewer = () => {
    const { user } = useAuth();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ action: '', startDate: '', endDate: '' });
    const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page: pagination.page, limit: 50, ...filter };
            const res = await API.get('/admin/audit-logs', { params });
            setLogs(res.data.data.logs);
            setPagination((p) => ({ ...p, ...res.data.data.pagination }));
        } catch { } finally { setLoading(false); }
    }, [pagination.page, filter]);

    useEffect(() => { fetchLogs(); }, [fetchLogs]);

    const actionColor = (action) => {
        if (action.includes('LOGIN')) return '#dbeafe';
        if (action.includes('DELETE') || action.includes('FAILED') || action.includes('BLOCKED')) return '#fee2e2';
        if (action.includes('CREATE') || action.includes('COMPLETED')) return '#d1fae5';
        if (action.includes('UPDATE') || action.includes('CHANGED')) return '#fef3c7';
        return '#f3f4f6';
    };

    return (
        <div className="page-content">
            <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-body">
                    <div className="form-row">
                        <div className="form-group">
                            <label>Filter by Action</label>
                            <input className="form-control" value={filter.action} onChange={(e) => setFilter((f) => ({ ...f, action: e.target.value }))} placeholder="e.g. LOGIN_SUCCESS" />
                        </div>
                        <div className="form-group">
                            <label>From</label>
                            <input type="date" className="form-control" value={filter.startDate} onChange={(e) => setFilter((f) => ({ ...f, startDate: e.target.value }))} />
                        </div>
                        <div className="form-group">
                            <label>To</label>
                            <input type="date" className="form-control" value={filter.endDate} onChange={(e) => setFilter((f) => ({ ...f, endDate: e.target.value }))} />
                        </div>
                    </div>
                    {user?.role !== 'superadmin' && (
                        <div className="alert alert-warning" style={{ marginTop: 0 }}>
                            <i className="fas fa-info-circle"></i> You are viewing your own logs only. SuperAdmin can view all logs.
                        </div>
                    )}
                </div>
            </div>

            <div className="card">
                <div className="card-header"><h3><i className="fas fa-history"></i> Audit Logs ({pagination.total})</h3></div>
                <div className="card-body">
                    {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead><tr><th>Time</th><th>User</th><th>Role</th><th>Action</th><th>Target</th>{user?.role === 'superadmin' && <th>IP</th>}</tr></thead>
                                <tbody>
                                    {logs.map((log) => (
                                        <tr key={log._id}>
                                            <td style={{ fontSize: '0.8rem' }}>{new Date(log.createdAt).toLocaleString()}</td>
                                            <td style={{ fontSize: '0.82rem' }}>{log.userEmail}</td>
                                            <td><span className="badge badge-info">{log.role}</span></td>
                                            <td><span style={{ background: actionColor(log.action), padding: '2px 8px', borderRadius: 4, fontSize: '0.78rem', fontFamily: 'monospace' }}>{log.action}</span></td>
                                            <td style={{ fontSize: '0.82rem' }}>{log.targetType}</td>
                                            {user?.role === 'superadmin' && <td style={{ fontSize: '0.78rem', color: 'var(--medium)' }}>{log.ipAddress}</td>}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AuditLogViewer;