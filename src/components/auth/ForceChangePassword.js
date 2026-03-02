import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';

const ForceChangePassword = () => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        setLoading(true);
        try {
            const res = await API.post('/auth/force-change-password', {
                newPassword,
                confirmPassword,
            });

            const { token } = res.data.data;
            localStorage.setItem('attendease_token', token);
            updateUser({ mustChangePassword: false });

            navigate(user?.role === 'student' ? '/dashboard' : '/admin');
        } catch (err) {
            setError(err.response?.data?.message || 'Password change failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card" style={{ maxWidth: 480 }}>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <i className="fas fa-shield-alt" style={{ fontSize: '3rem', color: 'var(--warning)', marginBottom: 12 }}></i>
                    <h1 style={{ fontSize: '1.5rem' }}>Password Change Required</h1>
                    <p className="subtitle">
                        You must set a new password before accessing the system.
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger">
                        <i className="fas fa-exclamation-circle"></i> {error}
                    </div>
                )}

                <div className="alert alert-warning">
                    <i className="fas fa-info-circle"></i>
                    Your account was created with a temporary password. Please choose a secure password you will remember.
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>New Password *</label>
                        <input
                            type="password"
                            className="form-control"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Minimum 6 characters"
                            minLength={6}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Confirm New Password *</label>
                        <input
                            type="password"
                            className="form-control"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your new password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-success btn-lg"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Updating...' : <><i className="fas fa-lock"></i> Set New Password</>}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ForceChangePassword;