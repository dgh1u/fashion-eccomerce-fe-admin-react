import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { loginUser, logoutUser, getAvatar } from '../apis/authService';

export const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            token: '',
            isAuthenticated: false,
            avatar: '',

            // Đăng nhập: gọi loginUser, sau đó gọi getAvatar để lấy avatar từ API
            login: async (email, password) => {
                if (!email || !password) {
                    return;
                }
                try {
                    const response = await loginUser(email, password);
                    if (!response || !response.token) {
                        throw new Error('Email hoặc mật khẩu không chính xác');
                    }

                    // Cập nhật thông tin người dùng
                    set({
                        user: response,
                        token: response.token,
                        isAuthenticated: true,
                    });

                    // Gọi API getAvatar để lấy avatar từ server và cập nhật store
                    try {
                        const avatarRes = await getAvatar();
                        set({ avatar: `data:image/png;base64,${avatarRes.data}` });
                    } catch (avatarError) {
                        console.warn('Failed to load avatar:', avatarError);
                    }

                    return response;
                } catch (error) {
                    if (error.response) {
                        console.error(error.response.data.message || 'Đăng nhập thất bại.');
                    } else {
                        console.error('Lỗi kết nối hoặc lỗi không xác định:', error.message);
                    }
                    set({
                        user: null,
                        token: '',
                        isAuthenticated: false,
                    });
                    throw error;
                }
            },

            // Đăng xuất
            logout: async () => {
                try {
                    await logoutUser();
                } catch (error) {
                    console.warn('Logout API failed, proceeding to clear session.');
                } finally {
                    set({
                        user: null,
                        token: '',
                        isAuthenticated: false,
                        avatar: '',
                    });
                    localStorage.removeItem('auth-storage');
                    console.log('User logged out successfully.');
                }
            },

            // Hàm cập nhật avatar trong store (nếu cần update sau này)
            setAvatar: (newAvatar) => set({ avatar: newAvatar }),

            // Legacy methods for compatibility
            setAuth: (token, user) => set({
                token,
                user,
                isAuthenticated: true
            }),

            clearAuth: () => set({
                token: null,
                user: null,
                isAuthenticated: false,
                avatar: '',
            }),
        }),
        {
            name: 'auth-storage',
        }
    )
);
