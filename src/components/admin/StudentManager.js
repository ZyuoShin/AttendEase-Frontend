// File 63: StudentManager.js
import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';
import ConfirmModal from '../layout/ConfirmModal';

const StudentManager = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [deleteModal, setDeleteModal] = useState(null);

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const res = await API.get('/students/all', { params: { search, limit: 50 } });
            setStudents(res.data.data.students);
        } catch { } finally { setLoading(false); }
    }, [search]);

    useEffect(() => { const t = setTimeout(fetch, 400); return () => clearTimeout(t); }, [fetch]);

    const handleDelete = async () => {
        try { await API.delete(`/students/${deleteModal._id}`); setDeleteModal(null); fetch(); } catch { }
    };

    return (
        <div className="page-content">
            <div className="card">
                <div className="card-header">
                    <h3><i className="fas fa-users"></i> Student Management</h3>
                    <input className="form-control" style={{ width: 280 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or ID..." />
                </div>
                <div className="card-body">
                    {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead><tr><th>Name</th><th>Student ID</th><th>Department</th><th>Program</th><th>Actions</th></tr></thead>
                                <tbody>
                                    {students.map((s) => (
                                        <tr key={s._id}>
                                            <td><strong>{s.fullName}</strong></td>
                                            <td>{s.studentId}</td>
                                            <td>{s.department}</td>
                                            <td>{s.program}</td>
                                            <td><button className="btn btn-danger btn-sm" onClick={() => setDeleteModal(s)}><i className="fas fa-trash"></i></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
            <ConfirmModal isOpen={!!deleteModal} title="Deactivate Student" message={`Deactivate ${deleteModal?.fullName}?`} confirmText="Deactivate" confirmClass="btn-danger" onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} />
        </div>
    );
};
export default StudentManager;