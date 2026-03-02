import axios from 'axios';

const API = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('attendease_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            const { status, data } = error.response;

            if (status === 401 && data?.code !== 'MUST_CHANGE_PASSWORD') {
                localStorage.removeItem('attendease_token');
                localStorage.removeItem('attendease_user');
                if (window.location.pathname !== '/login' &&
                    window.location.pathname !== '/forgot-password') {
                    window.location.href = '/login';
                }
            }

            if (status === 403 && data?.code === 'MUST_CHANGE_PASSWORD') {
                if (window.location.pathname !== '/force-change-password') {
                    window.location.href = '/force-change-password';
                }
            }
        }
        return Promise.reject(error);
    }
);

export default API;