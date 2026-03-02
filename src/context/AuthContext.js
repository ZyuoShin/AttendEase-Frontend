import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadUser = useCallback(async () => {
        const token = localStorage.getItem('attendease_token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const res = await API.get('/auth/me');
            setUser(res.data.data.user);
            setStudent(res.data.data.student);
        } catch (err) {
            localStorage.removeItem('attendease_token');
            localStorage.removeItem('attendease_user');
            setUser(null);
            setStudent(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    const login = async (email, password) => {
        const res = await API.post('/auth/login', { email, password });
        const { token, user: userData, student: studentData } = res.data.data;

        localStorage.setItem('attendease_token', token);
        localStorage.setItem('attendease_user', JSON.stringify(userData));

        setUser(userData);
        setStudent(studentData);
        return userData;
    };

    const register = async (formData) => {
        const res = await API.post('/auth/register', formData);
        const { token, user: userData, student: studentData } = res.data.data;

        localStorage.setItem('attendease_token', token);
        localStorage.setItem('attendease_user', JSON.stringify(userData));

        setUser(userData);
        setStudent(studentData);
        return userData;
    };

    const logout = () => {
        localStorage.removeItem('attendease_token');
        localStorage.removeItem('attendease_user');
        setUser(null);
        setStudent(null);
    };

    const updateUser = (data) => {
        setUser((prev) => ({ ...prev, ...data }));
        const stored = JSON.parse(localStorage.getItem('attendease_user') || '{}');
        localStorage.setItem('attendease_user', JSON.stringify({ ...stored, ...data }));
    };

    const updateStudent = (data) => {
        setStudent(data);
    };

    return (
        <AuthContext.Provider value={{
            user, student, loading,
            login, register, logout,
            updateUser, updateStudent, loadUser,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};