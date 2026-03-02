import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const MyQRCode = () => {
    const { student } = useAuth();
    const [qrData, setQrData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchQR = async () => {
            try {
                const res = await API.get('/qr/my-code');
                setQrData(res.data.data);
            } catch (err) {
                setError('Failed to load QR code.');
            } finally {
                setLoading(false);
            }
        };
        fetchQR();
    }, []);

    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            const res = await API.post('/qr/regenerate-image');
            setQrData((prev) => ({ ...prev, qrCodeData: res.data.data.qrCodeData }));
        } catch (err) {
            setError('Failed to refresh QR code.');
        } finally {
            setRefreshing(false);
        }
    };

    const handleDownload = () => {
        if (!qrData?.qrCodeData) return;
        const a = document.createElement('a');
        a.href = qrData.qrCodeData;
        a.download = `qr-${student?.studentId || 'code'}.png`;
        a.click();
    };

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div className="page-content">
            <div className="card" style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
                <div className="card-header">
                    <h3><i className="fas fa-qrcode"></i> My Attendance QR Code</h3>
                </div>
                <div className="card-body">
                    {error && <div className="alert alert-danger">{error}</div>}

                    <div className="qr-wrapper" style={{ padding: 24 }}>
                        {qrData?.qrCodeData ? (
                            <img
                                src={qrData.qrCodeData}
                                alt="My QR Code"
                                style={{ width: 260, height: 260, borderRadius: 12, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                            />
                        ) : (
                            <div className="qr-placeholder">
                                <i className="fas fa-qrcode" style={{ fontSize: '6rem', color: 'var(--border)' }}></i>
                                <p>QR code not available</p>
                            </div>
                        )}
                    </div>

                    <div className="student-info-box" style={{ margin: '16px 0', background: 'var(--surface)', borderRadius: 8, padding: 16 }}>
                        <p><strong>{student?.fullName}</strong></p>
                        <p style={{ color: 'var(--medium)', fontSize: '0.9rem' }}>
                            {student?.studentId} • {student?.department}
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button className="btn btn-outline" onClick={handleRefresh} disabled={refreshing}>
                            <i className="fas fa-sync-alt"></i> {refreshing ? 'Refreshing...' : 'Refresh Image'}
                        </button>
                        <button className="btn btn-primary" onClick={handleDownload} disabled={!qrData?.qrCodeData}>
                            <i className="fas fa-download"></i> Download QR
                        </button>
                    </div>

                    <div className="alert" style={{ marginTop: 20, background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.85rem' }}>
                        <i className="fas fa-shield-alt"></i> Your QR token is permanent and unique — only the visual image can be refreshed.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyQRCode;