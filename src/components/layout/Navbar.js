import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const pageTitles = {
    '/dashboard': 'Student Dashboard',
    '/my-qr': 'My QR Code',
    '/events': 'Events',
    '/appeals': 'My Appeals',
    '/feedback': 'Event Feedback',
    '/profile': 'Edit Profile',
    '/admin': 'Admin Dashboard',
    '/admin/events': 'Manage Events',
    '/admin/scanner': 'QR Scanner',
    '/admin/students': 'Students',
    '/admin/bulk-upload': 'Bulk Upload',
    '/admin/appeals': 'Appeal Review',
    '/admin/feedback': 'Feedback Analytics',
    '/admin/emergency': 'Emergency Panel',
    '/admin/audit-logs': 'Audit Logs',
    '/admin/backup': 'Backup & Restore',
    '/admin/users': 'User Management',
};

const Navbar = ({ onMenuToggle }) => {
    const { user, student } = useAuth();
    const title = pageTitles[window.location.pathname] || 'AttendEase';

    return (
        <div className="navbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                    className="hamburger-btn"
                    onClick={onMenuToggle}
                    aria-label="Toggle menu"
                >
                    <i className="fas fa-bars"></i>
                </button>
                <h1>{title}</h1>
            </div>
            <div className="user-badge">
                <i className="fas fa-user-circle"></i>
                <span className="user-badge-text">
                    {student ? student.fullName : user?.email}
                    <span className={`badge ${user?.role === 'superadmin' ? 'badge-missed' : user?.role === 'admin' ? 'badge-warning' : 'badge-info'}`} style={{ marginLeft: 8 }}>
                        {user?.role}
                    </span>
                </span>
            </div>
        </div>
    );
};

export default Navbar;