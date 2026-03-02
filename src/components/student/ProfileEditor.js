import React, { useState } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const ProfileEditor = () => {
    const { student, updateStudent } = useAuth();
    const [formData, setFormData] = useState({
        department: student?.department || '',
        program: student?.program || '',
        yearLevel: student?.yearLevel || '',
        section: student?.section || '',
        contactNumber: student?.contactNumber || '',
        emergency: {
            contactName: student?.emergency?.contactName || '',
            relationship: student?.emergency?.relationship || '',
            contactNumber: student?.emergency?.contactNumber || '',
            medicalConditions: student?.emergency?.medicalConditions || '',
            allergies: student?.emergency?.allergies || '',
        },
    });
    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [tab, setTab] = useState('profile');
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('emergency.')) {
            const field = name.split('.')[1];
            setFormData((prev) => ({ ...prev, emergency: { ...prev.emergency, [field]: value } }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        setSaving(true);
        try {
            const res = await API.put('/students/profile', formData);
            updateStudent(res.data.data);
            setSuccess('Profile updated successfully!');
        } catch (err) {
            setError(err.response?.data?.message || 'Update failed.');
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        if (passwords.newPassword !== passwords.confirmPassword) {
            setError('New passwords do not match.');
            return;
        }
        setChangingPassword(true);
        try {
            await API.post('/auth/change-password', {
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword,
            });
            setSuccess('Password changed successfully!');
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setError(err.response?.data?.message || 'Password change failed.');
        } finally {
            setChangingPassword(false);
        }
    };

    return (
        <div className="page-content">
            <div className="tab-bar">
                <button className={`tab ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
                    <i className="fas fa-user-edit"></i> Edit Profile
                </button>
                <button className={`tab ${tab === 'password' ? 'active' : ''}`} onClick={() => setTab('password')}>
                    <i className="fas fa-lock"></i> Change Password
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {tab === 'profile' && (
                <div className="card">
                    <div className="card-header">
                        <h3>Student Profile — <span style={{ color: 'var(--medium)', fontSize: '0.9rem' }}>ID: {student?.studentId} (cannot change)</span></h3>
                    </div>
                    <div className="card-body">
                        <form onSubmit={handleSaveProfile}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Department</label>
                                    <input name="department" className="form-control" value={formData.department} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Program</label>
                                    <input name="program" className="form-control" value={formData.program} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Year Level</label>
                                    <select name="yearLevel" className="form-control" value={formData.yearLevel} onChange={handleChange}>
                                        <option value="">Select Year</option>
                                        {['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'].map((y) => (
                                            <option key={y} value={y}>{y}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Section</label>
                                    <input name="section" className="form-control" value={formData.section} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Contact Number</label>
                                <input name="contactNumber" className="form-control" value={formData.contactNumber} onChange={handleChange} />
                            </div>

                            <h4 style={{ marginTop: 24, marginBottom: 12 }}><i className="fas fa-first-aid"></i> Emergency Information</h4>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Contact Name</label>
                                    <input name="emergency.contactName" className="form-control" value={formData.emergency.contactName} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Relationship</label>
                                    <input name="emergency.relationship" className="form-control" value={formData.emergency.relationship} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Emergency Contact Number</label>
                                <input name="emergency.contactNumber" className="form-control" value={formData.emergency.contactNumber} onChange={handleChange} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Medical Conditions</label>
                                    <textarea name="emergency.medicalConditions" className="form-control" rows={3} value={formData.emergency.medicalConditions} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Allergies</label>
                                    <textarea name="emergency.allergies" className="form-control" rows={3} value={formData.emergency.allergies} onChange={handleChange} />
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? 'Saving...' : <><i className="fas fa-save"></i> Save Profile</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {tab === 'password' && (
                <div className="card" style={{ maxWidth: 440, margin: '0 auto' }}>
                    <div className="card-header"><h3><i className="fas fa-lock"></i> Change Password</h3></div>
                    <div className="card-body">
                        <form onSubmit={handleChangePassword}>
                            <div className="form-group">
                                <label>Current Password *</label>
                                <input type="password" className="form-control" value={passwords.currentPassword} onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))} required />
                            </div>
                            <div className="form-group">
                                <label>New Password *</label>
                                <input type="password" className="form-control" value={passwords.newPassword} onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))} minLength={6} required />
                            </div>
                            <div className="form-group">
                                <label>Confirm New Password *</label>
                                <input type="password" className="form-control" value={passwords.confirmPassword} onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))} required />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={changingPassword} style={{ width: '100%' }}>
                                {changingPassword ? 'Changing...' : <><i className="fas fa-key"></i> Change Password</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfileEditor;