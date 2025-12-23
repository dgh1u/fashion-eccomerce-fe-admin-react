import axios from 'axios';

const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

// Add request interceptor
instance.interceptors.request.use(
    (config) => {
        // Get token from Zustand persist storage
        const authStorage = localStorage.getItem('auth-storage');
        if (authStorage) {
            try {
                const { state } = JSON.parse(authStorage);
                if (state?.token) {
                    config.headers.Authorization = `Bearer ${state.token}`;
                }
            } catch (error) {
                console.error('Failed to parse auth storage:', error);
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Add response interceptor
instance.interceptors.response.use(
    (response) => response?.data,
    (error) => Promise.reject(error.response?.data)
);

export default instance;
