import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        email: '', password: '', confirmPassword: '',
        fullName: '', studentId: '', contactNumber: '',
        department: '', program: '', yearLevel: '', section: '',
        emergency: {
            contactName: '', relationship: '', contactNumber: '',
            medicalConditions: '', allergies: '',
        },
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('emergency.')) {
            const field = name.split('.')[1];
            setFormData((prev) => ({
                ...prev,
                emergency: { ...prev.emergency, [field]: value },
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        setLoading(true);
        try {
            await register(formData);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card" style={{ maxWidth: 680 }}>
                <h1>
                    <i className="fas fa-check-circle" style={{ color: 'var(--primary)', marginRight: 8 }}></i>
                    AttendEase
                </h1>
                <p className="subtitle">Create your student account</p>

                {error && <div className="alert alert-danger"><i className="fas fa-exclamation-circle"></i> {error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Email *</label>
                            <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Password *</label>
                            <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required minLength={6} />
                        </div>
                        <div className="form-group">
                            <label>Confirm Password *</label>
                            <input type="password" name="confirmPassword" className="form-control" value={formData.confirmPassword} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3><i className="fas fa-user"></i> Basic Information</h3>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Full Name *</label>
                                <input type="text" name="fullName" className="form-control" value={formData.fullName} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Student ID *</label>
                                <input type="text" name="studentId" className="form-control" value={formData.studentId} onChange={handleChange} required />
                                <p className="form-hint">Cannot be changed after registration</p>
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Contact Number</label>
                                <input type="text" name="contactNumber" className="form-control" value={formData.contactNumber} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Department *</label>
                                <input type="text" name="department" className="form-control" value={formData.department} onChange={handleChange} required />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Program *</label>
                                <input type="text" name="program" className="form-control" value={formData.program} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Year Level</label>
                                <select name="yearLevel" className="form-control" value={formData.yearLevel} onChange={handleChange}>
                                    <option value="">Select Year</option>
                                    <option value="1st Year">1st Year</option>
                                    <option value="2nd Year">2nd Year</option>
                                    <option value="3rd Year">3rd Year</option>
                                    <option value="4th Year">4th Year</option>
                                    <option value="5th Year">5th Year</option>
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Section</label>
                            <input type="text" name="section" className="form-control" value={formData.section} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3><i className="fas fa-first-aid"></i> Emergency Information</h3>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Emergency Contact Name</label>
                                <input type="text" name="emergency.contactName" className="form-control" value={formData.emergency.contactName} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Relationship</label>
                                <input type="text" name="emergency.relationship" className="form-control" value={formData.emergency.relationship} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Emergency Contact Number</label>
                            <input type="text" name="emergency.contactNumber" className="form-control" value={formData.emergency.contactNumber} onChange={handleChange} />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Medical Conditions</label>
                                <textarea name="emergency.medicalConditions" className="form-control" value={formData.emergency.medicalConditions} onChange={handleChange} rows={3} />
                            </div>
                            <div className="form-group">
                                <label>Allergies</label>
                                <textarea name="emergency.allergies" className="form-control" value={formData.emergency.allergies} onChange={handleChange} rows={3} />
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Creating Account...' : <><i className="fas fa-user-plus"></i> Create Account</>}
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;