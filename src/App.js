import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import ForceChangePassword from './components/auth/ForceChangePassword';

import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import ConfirmModal from './components/layout/ConfirmModal';

import StudentDashboard from './components/student/StudentDashboard';
import MyQRCode from './components/student/MyQRCode';
import EventList from './components/student/EventList';
import AppealForm from './components/student/AppealForm';
import FeedbackForm from './components/student/FeedbackForm';
import ProfileEditor from './components/student/ProfileEditor';

import AdminDashboard from './components/admin/AdminDashboard';
import EventManager from './components/admin/EventManager';
import AttendanceScanner from './components/admin/AttendanceScanner';
import AppealReview from './components/admin/AppealReview';
import FeedbackAnalytics from './components/admin/FeedbackAnalytics';
import EmergencyPanel from './components/admin/EmergencyPanel';
import AuditLogViewer from './components/admin/AuditLogViewer';
import BackupManager from './components/admin/BackupManager';
import StudentManager from './components/admin/StudentManager';
import UserManager from './components/admin/UserManager';
import BulkUpload from './components/admin/BulkUpload';

const LoadingSpinner = () => (
    <div className="loading-spinner" style={{ height: '100vh' }}>
        <div className="spinner"></div>
    </div>
);

const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();

    if (loading) return <LoadingSpinner />;
    if (!user) return <Navigate to="/login" />;

    if (user.mustChangePassword) {
        return <Navigate to="/force-change-password" />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/login" />;
    }

    return children;
};

const AppLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="app-layout">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="main-content">
                <Navbar onMenuToggle={() => setSidebarOpen((o) => !o)} />
                <div onClick={() => setSidebarOpen(false)}>
                    {children}
                </div>
            </div>
        </div>
    );
};

const AppRoutes = () => {
    const { user, loading } = useAuth();

    if (loading) return <LoadingSpinner />;

    const getDefaultRoute = () => {
        if (!user) return '/login';
        if (user.mustChangePassword) return '/force-change-password';
        return user.role === 'student' ? '/dashboard' : '/admin';
    };

    return (
        <Routes>
            {/* Public */}
            <Route path="/login" element={
                !user ? <Login /> : <Navigate to={getDefaultRoute()} />
            } />
            <Route path="/register" element={
                !user ? <Register /> : <Navigate to={getDefaultRoute()} />
            } />
            <Route path="/forgot-password" element={
                !user ? <ForgotPassword /> : <Navigate to={getDefaultRoute()} />
            } />

            {/* Force change password - accessible when logged in but must change */}
            <Route path="/force-change-password" element={
                user && user.mustChangePassword
                    ? <ForceChangePassword />
                    : <Navigate to={getDefaultRoute()} />
            } />

            {/* Student */}
            <Route path="/dashboard" element={
                <ProtectedRoute roles={['student']}><AppLayout><StudentDashboard /></AppLayout></ProtectedRoute>
            } />
            <Route path="/my-qr" element={
                <ProtectedRoute roles={['student']}><AppLayout><MyQRCode /></AppLayout></ProtectedRoute>
            } />
            <Route path="/events" element={
                <ProtectedRoute roles={['student']}><AppLayout><EventList /></AppLayout></ProtectedRoute>
            } />
            <Route path="/appeals" element={
                <ProtectedRoute roles={['student']}><AppLayout><AppealForm /></AppLayout></ProtectedRoute>
            } />
            <Route path="/feedback" element={
                <ProtectedRoute roles={['student']}><AppLayout><FeedbackForm /></AppLayout></ProtectedRoute>
            } />
            <Route path="/profile" element={
                <ProtectedRoute roles={['student']}><AppLayout><ProfileEditor /></AppLayout></ProtectedRoute>
            } />

            {/* Admin */}
            <Route path="/admin" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><AdminDashboard /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/events" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><EventManager /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/scanner" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><AttendanceScanner /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/students" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><StudentManager /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/bulk-upload" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><BulkUpload /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/appeals" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><AppealReview /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/feedback" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><FeedbackAnalytics /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/emergency" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><EmergencyPanel /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/audit-logs" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><AuditLogViewer /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/backup" element={
                <ProtectedRoute roles={['admin', 'superadmin']}><AppLayout><BackupManager /></AppLayout></ProtectedRoute>
            } />
            <Route path="/admin/users" element={
                <ProtectedRoute roles={['superadmin']}><AppLayout><UserManager /></AppLayout></ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to={getDefaultRoute()} />} />
        </Routes>
    );
};

const App = () => (
    <Router>
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    </Router>
);

export default App;