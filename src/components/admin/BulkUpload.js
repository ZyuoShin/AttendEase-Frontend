import React, { useState, useRef } from 'react';
import API from '../../api/axios';

const BulkUpload = () => {
    const [file, setFile] = useState(null);
    const [results, setResults] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [sendingEmails, setSendingEmails] = useState(false);
    const [emailResults, setEmailResults] = useState(null);
    const [error, setError] = useState('');
    const [defaultDepartment, setDefaultDepartment] = useState('');
    const [defaultProgram, setDefaultProgram] = useState('');
    const fileRef = useRef(null);

    const handleUpload = async () => {
        if (!file) { setError('Please select an Excel file.'); return; }
        setError(''); setResults(null); setEmailResults(null);
        setUploading(true);
        try {
            const form = new FormData();
            form.append('file', file);
            if (defaultDepartment) form.append('defaultDepartment', defaultDepartment);
            if (defaultProgram) form.append('defaultProgram', defaultProgram);
            const res = await API.post('/students/bulk-upload', form, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setResults(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed.');
        } finally {
            setUploading(false);
        }
    };

    const handleSendEmails = async () => {
        if (!results?.createdStudents?.length) return;
        setSendingEmails(true);
        try {
            const res = await API.post('/students/bulk-send-credentials', {
                students: results.createdStudents,
            });
            setEmailResults(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Email sending failed.');
        } finally {
            setSendingEmails(false);
        }
    };

    return (
        <div className="page-content">
            <div className="card">
                <div className="card-header">
                    <h3><i className="fas fa-file-excel"></i> Bulk Student Upload</h3>
                </div>
                <div className="card-body">
                    <div className="alert" style={{ background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8' }}>
                        <i className="fas fa-info-circle"></i> <strong>Required Excel Columns:</strong> Student ID, First Name, Last Name, Email
                        <br />Optional: Department, Program, Year Level, Section, Contact Number
                    </div>

                    {error && <div className="alert alert-danger">{error}</div>}

                    <div className="form-row">
                        <div className="form-group">
                            <label>Default Department (for missing)</label>
                            <input className="form-control" value={defaultDepartment} onChange={(e) => setDefaultDepartment(e.target.value)} placeholder="e.g., College of Engineering" />
                        </div>
                        <div className="form-group">
                            <label>Default Program (for missing)</label>
                            <input className="form-control" value={defaultProgram} onChange={(e) => setDefaultProgram(e.target.value)} placeholder="e.g., BS Computer Science" />
                        </div>
                    </div>

                    <div className="upload-zone" onClick={() => fileRef.current?.click()}
                        style={{ border: '2px dashed var(--border)', borderRadius: 12, padding: 40, textAlign: 'center', cursor: 'pointer', marginBottom: 20 }}>
                        <i className="fas fa-upload" style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: 12 }}></i>
                        <p>{file ? file.name : 'Click or drag to upload Excel file (.xlsx, .xls)'}</p>
                        <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{ display: 'none' }}
                            onChange={(e) => setFile(e.target.files[0])} />
                    </div>

                    <button className="btn btn-primary btn-lg" onClick={handleUpload} disabled={uploading || !file}>
                        {uploading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></div> Uploading...</> : <><i className="fas fa-upload"></i> Upload & Process</>}
                    </button>

                    {results && (
                        <div style={{ marginTop: 24 }}>
                            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                                <div className="stat-card"><div className="stat-icon" style={{ background: '#dbeafe' }}><i className="fas fa-list" style={{ color: '#2563eb' }}></i></div><div className="stat-info"><h3>{results.total}</h3><p>Total Rows</p></div></div>
                                <div className="stat-card"><div className="stat-icon" style={{ background: '#d1fae5' }}><i className="fas fa-check" style={{ color: '#059669' }}></i></div><div className="stat-info"><h3>{results.created}</h3><p>Created</p></div></div>
                                <div className="stat-card"><div className="stat-icon" style={{ background: '#fee2e2' }}><i className="fas fa-times" style={{ color: '#dc2626' }}></i></div><div className="stat-info"><h3>{results.skipped}</h3><p>Skipped</p></div></div>
                            </div>

                            {results.errors.length > 0 && (
                                <div className="alert alert-warning" style={{ marginTop: 16 }}>
                                    <strong>Issues:</strong>
                                    <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                                        {results.errors.slice(0, 10).map((e, i) => <li key={i}>{e}</li>)}
                                    </ul>
                                </div>
                            )}

                            {results.created > 0 && !emailResults && (
                                <div style={{ marginTop: 20 }}>
                                    <p style={{ color: 'var(--medium)', marginBottom: 12 }}>
                                        <i className="fas fa-envelope"></i> {results.created} accounts created. Send credentials via email?
                                    </p>
                                    <button className="btn btn-success" onClick={handleSendEmails} disabled={sendingEmails}>
                                        {sendingEmails ? 'Sending Emails...' : <><i className="fas fa-paper-plane"></i> Send Temporary Passwords & Login Link</>}
                                    </button>
                                </div>
                            )}

                            {emailResults && (
                                <div className="alert alert-success" style={{ marginTop: 16 }}>
                                    <i className="fas fa-check-circle"></i> Emails sent: {emailResults.sent}/{emailResults.total}
                                    {emailResults.failed > 0 && ` (${emailResults.failed} failed)`}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BulkUpload;