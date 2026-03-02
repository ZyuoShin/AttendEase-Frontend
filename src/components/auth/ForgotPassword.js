import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../api/axios';

const ForgotPassword = () => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [studentId, setStudentId] = useState('');
    const [resetCode, setResetCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showFallbackCode, setShowFallbackCode] = useState('');
    const navigate = useNavigate();

    const handleRequestReset = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!email && !studentId) {
            setError('Please provide your email or Student ID.');
            return;
        }

        setLoading(true);
        try {
            const res = await API.post('/auth/forgot-password', {
                email: email || undefined,
                studentId: studentId || undefined,
            });

            setMessage(res.data.message || 'Reset code sent.');
            if (res.data.resetCode) {
                setShowFallbackCode(res.data.resetCode);
            }
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Request failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!email || !resetCode) {
            setError('Email and reset code are required.');
            return;
        }

        setLoading(true);
        try {
            await API.post('/auth/verify-reset-code', { email, resetCode });
            setMessage('Code verified! Set your new password.');
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid code.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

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
            await API.post('/auth/reset-password', { email, resetCode, newPassword });
            setMessage('Password reset successful!');
            setStep(4);
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed.');
        } finally {
            setLoading(false);
        }
    };

    const stepIndicator = [1, 2, 3, 4].map((s) => (
        <div key={s} style={{
            width: 32, height: 32, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.8rem', fontWeight: 600,
            background: step >= s ? 'var(--primary)' : 'var(--border)',
            color: step >= s ? '#fff' : 'var(--medium)',
            transition: 'all 0.3s ease',
        }}>
            {s === 4 ? '✓' : s}
        </div>
    ));

    return (
        <div className="auth-container">
            <div className="auth-card" style={{ maxWidth: 480 }}>
                <h1><i className="fas fa-key" style={{ color: 'var(--primary)', marginRight: 8 }}></i> Reset Password</h1>

                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, margin: '20px 0' }}>
                    {stepIndicator}
                </div>

                {error && <div className="alert alert-danger"><i className="fas fa-exclamation-circle"></i> {error}</div>}
                {message && <div className="alert alert-success"><i className="fas fa-check-circle"></i> {message}</div>}

                {step === 1 && (
                    <form onSubmit={handleRequestReset}>
                        <p className="subtitle">Enter your email or Student ID to receive a reset code.</p>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" />
                        </div>
                        <div style={{ textAlign: 'center', color: 'var(--medium)', margin: '12px 0' }}>— OR —</div>
                        <div className="form-group">
                            <label>Student ID</label>
                            <input type="text" className="form-control" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="e.g., 2024-00001" />
                        </div>
                        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                            {loading ? 'Requesting...' : <><i className="fas fa-paper-plane"></i> Get Reset Code</>}
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleVerifyCode}>
                        <p className="subtitle">Enter the 6-digit code sent to your email.</p>
                        {showFallbackCode && (
                            <div className="alert alert-warning" style={{ textAlign: 'center' }}>
                                <strong>Fallback Code:</strong>
                                <div style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '0.3em', color: 'var(--primary)', margin: '8px 0' }}>
                                    {showFallbackCode}
                                </div>
                                <small>Email service may be unavailable. Use this code.</small>
                            </div>
                        )}
                        <div className="form-group">
                            <label>Email Address</label>
                            <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Reset Code</label>
                            <input type="text" className="form-control" value={resetCode} onChange={(e) => setResetCode(e.target.value)} placeholder="6-digit code" maxLength={6} required style={{ fontSize: '1.3rem', letterSpacing: '0.2em', textAlign: 'center' }} />
                        </div>
                        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                            {loading ? 'Verifying...' : <><i className="fas fa-check-circle"></i> Verify Code</>}
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleResetPassword}>
                        <p className="subtitle">Set your new password.</p>
                        <div className="form-group">
                            <label>New Password</label>
                            <input type="password" className="form-control" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required />
                        </div>
                        <div className="form-group">
                            <label>Confirm New Password</label>
                            <input type="password" className="form-control" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-success btn-lg" style={{ width: '100%' }} disabled={loading}>
                            {loading ? 'Resetting...' : <><i className="fas fa-lock"></i> Reset Password</>}
                        </button>
                    </form>
                )}

                {step === 4 && (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <i className="fas fa-check-circle" style={{ fontSize: '4rem', color: 'var(--success)', marginBottom: 16 }}></i>
                        <h2>Password Reset!</h2>
                        <p style={{ color: 'var(--medium)', marginBottom: 24 }}>Your password has been changed.</p>
                        <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')} style={{ width: '100%' }}>
                            <i className="fas fa-sign-in-alt"></i> Go to Login
                        </button>
                    </div>
                )}

                {step !== 4 && (
                    <div className="auth-footer">
                        Remember your password? <Link to="/login">Sign in</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;