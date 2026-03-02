import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const isActive = (path) => location.pathname === path ? 'active' : '';

    const studentNav = [
        { path: '/dashboard', icon: 'fa-chart-line', label: 'Dashboard' },
        { path: '/my-qr', icon: 'fa-qrcode', label: 'My QR Code' },
        { path: '/events', icon: 'fa-calendar-alt', label: 'Events' },
        { path: '/appeals', icon: 'fa-file-alt', label: 'My Appeals' },
        { path: '/feedback', icon: 'fa-star', label: 'Feedback' },
        { path: '/profile', icon: 'fa-user-edit', label: 'Profile' },
    ];
    const adminNav = [
        { path: '/admin', icon: 'fa-tachometer-alt', label: 'Dashboard' },
        { path: '/admin/events', icon: 'fa-calendar-plus', label: 'Manage Events' },
        { path: '/admin/scanner', icon: 'fa-camera', label: 'QR Scanner' },
        { path: '/admin/students', icon: 'fa-users', label: 'Students' },
        { path: '/admin/bulk-upload', icon: 'fa-file-excel', label: 'Bulk Upload' },
        { path: '/admin/appeals', icon: 'fa-gavel', label: 'Appeals' },
        { path: '/admin/feedback', icon: 'fa-chart-bar', label: 'Feedback Analytics' },
        { path: '/admin/emergency', icon: 'fa-ambulance', label: 'Emergency Panel' },
        { path: '/admin/audit-logs', icon: 'fa-history', label: 'Audit Logs' },
        { path: '/admin/backup', icon: 'fa-database', label: 'Backup & Restore' },
    ];
    const superAdminExtras = [
        { path: '/admin/users', icon: 'fa-users-cog', label: 'User Management' },
    ];

    const navItems = user?.role === 'student' ? studentNav
        : user?.role === 'superadmin' ? [...adminNav, ...superAdminExtras]
        : adminNav;

    const handleNav = (path) => {
        navigate(path);
        onClose?.();
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
        onClose?.();
    };

    const portalLabel = user?.role === 'superadmin' ? 'Super Admin Portal'
        : user?.role === 'admin' ? 'Admin Portal' : 'Student Portal';

    return (
        <>
            {/* Mobile overlay backdrop */}
            {isOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={onClose}
                />
            )}
            <div className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h2><i className="fas fa-check-circle" style={{ marginRight: 8 }}></i>AttendEase</h2>
                    <p>{portalLabel}</p>
                </div>
                <nav className="sidebar-nav">
                    <div className="sidebar-section">
                        <div className="sidebar-section-title">Navigation</div>
                        {navItems.map((item) => (
                            <button
                                key={item.path}
                                className={`nav-item ${isActive(item.path)}`}
                                onClick={() => handleNav(item.path)}
                            >
                                <i className={`fas ${item.icon}`}></i>
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <div className="sidebar-section">
                        <div className="sidebar-section-title">Account</div>
                        <button className="nav-item" onClick={handleLogout}>
                            <i className="fas fa-sign-out-alt"></i>
                            Logout
                        </button>
                    </div>
                </nav>
            </div>
        </>
    );
};

export default Sidebar;