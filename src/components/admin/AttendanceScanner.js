import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const AttendanceScanner = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [scanning, setScanning] = useState(false);
    const [lastScan, setLastScan] = useState(null);
    const [scanError, setScanError] = useState('');
    const [scanHistory, setScanHistory] = useState([]);
    const scannerRef = useRef(null);
    const processingRef = useRef(false);

    useEffect(() => {
        API.get('/events', { params: { status: 'ongoing' } })
            .then((res) => setEvents(res.data.data.events))
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (selectedEventId) {
            const ev = events.find((e) => e._id === selectedEventId);
            setSelectedEvent(ev || null);
        }
    }, [selectedEventId, events]);

    const handleScanSuccess = useCallback(async (decodedText) => {
        if (processingRef.current) return;
        processingRef.current = true;
        setScanError('');

        try {
            const res = await API.post('/attendance/scan', {
                qrData: decodedText,
                eventId: selectedEventId,
            });

            const result = {
                success: true,
                student: res.data.data.student,
                attendance: res.data.data.attendance,
                isAdminValidation: res.data.data.attendance.isAdminAttendance,
                time: new Date().toLocaleTimeString(),
            };

            setLastScan(result);
            setScanHistory((prev) => [result, ...prev.slice(0, 19)]);
        } catch (err) {
            const errResult = {
                success: false,
                message: err.response?.data?.message || 'Scan failed.',
                time: new Date().toLocaleTimeString(),
            };
            setScanError(errResult.message);
            setLastScan(errResult);
        } finally {
            setTimeout(() => { processingRef.current = false; }, 2000);
        }
    }, [selectedEventId]);

    useEffect(() => {
        if (!scanning || !selectedEventId) return;

        scannerRef.current = new Html5QrcodeScanner('qr-reader', {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            rememberLastUsedCamera: true,
        }, false);

        scannerRef.current.render(handleScanSuccess, (err) => {
            if (!err?.includes('No MultiFormat')) console.warn(err);
        });

        return () => {
            scannerRef.current?.clear().catch(() => {});
        };
    }, [scanning, selectedEventId, handleScanSuccess]);

    return (
        <div className="page-content">
            <div className="grid-2col">
                <div>
                    <div className="card">
                        <div className="card-header"><h3><i className="fas fa-camera"></i> QR Attendance Scanner</h3></div>
                        <div className="card-body">
                            <div className="form-group">
                                <label>Select Active Event *</label>
                                <select className="form-control" value={selectedEventId} onChange={(e) => { setSelectedEventId(e.target.value); setScanning(false); setScanHistory([]); }}>
                                    <option value="">-- Select an event --</option>
                                    {events.map((ev) => (
                                        <option key={ev._id} value={ev._id}>{ev.title}</option>
                                    ))}
                                </select>
                            </div>

                            {selectedEvent && (
                                <div style={{ marginBottom: 16, padding: 12, background: 'var(--surface)', borderRadius: 8 }}>
                                    <p><strong>{selectedEvent.title}</strong></p>
                                    <p style={{ color: 'var(--medium)', fontSize: '0.85rem' }}>
                                        {selectedEvent.location} • {selectedEvent.startTime}–{selectedEvent.endTime}
                                    </p>
                                    {selectedEvent.isLocked && (
                                        <span className="badge badge-missed"><i className="fas fa-lock"></i> Locked</span>
                                    )}
                                </div>
                            )}

                            {selectedEventId && !scanning && (
                                <button className="btn btn-success btn-lg" style={{ width: '100%' }} onClick={() => setScanning(true)}>
                                    <i className="fas fa-camera"></i> Start Scanning
                                </button>
                            )}

                            {scanning && (
                                <button className="btn btn-danger" style={{ width: '100%', marginBottom: 16 }} onClick={() => setScanning(false)}>
                                    <i className="fas fa-stop"></i> Stop Scanner
                                </button>
                            )}

                            {scanning && <div id="qr-reader"></div>}

                            {scanError && (
                                <div className="alert alert-danger" style={{ marginTop: 12 }}>
                                    <i className="fas fa-times-circle"></i> {scanError}
                                </div>
                            )}

                            {lastScan?.success && (
                                <div className="alert alert-success" style={{ marginTop: 12 }}>
                                    <i className="fas fa-check-circle"></i> <strong>{lastScan.student?.fullName}</strong>
                                    <br />{lastScan.student?.studentId} • {lastScan.student?.department}
                                    {lastScan.isAdminValidation && <><br /><span className="badge badge-info">Admin Validation</span></>}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header"><h3><i className="fas fa-history"></i> Scan History</h3></div>
                    <div className="card-body">
                        {scanHistory.length === 0 ? (
                            <p className="empty-state">No scans yet.</p>
                        ) : (
                            <div style={{ maxHeight: 480, overflowY: 'auto' }}>
                                {scanHistory.map((s, i) => (
                                    <div key={i} style={{
                                        padding: '10px 12px',
                                        borderRadius: 8,
                                        marginBottom: 8,
                                        background: s.success ? '#f0fdf4' : '#fff1f2',
                                        borderLeft: `3px solid ${s.success ? 'var(--success)' : 'var(--danger)'}`,
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <strong>{s.success ? s.student?.fullName : 'Scan Failed'}</strong>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--medium)' }}>{s.time}</span>
                                        </div>
                                        {s.success ? (
                                            <p style={{ fontSize: '0.82rem', color: 'var(--medium)', margin: 0 }}>
                                                {s.student?.studentId} • {s.student?.department}
                                                {s.isAdminValidation && ' 🛡️'}
                                            </p>
                                        ) : (
                                            <p style={{ fontSize: '0.82rem', color: 'var(--danger)', margin: 0 }}>{s.message}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceScanner;