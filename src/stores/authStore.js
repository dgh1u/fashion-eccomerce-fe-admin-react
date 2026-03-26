
import { create } from 'zustand';

import { persist } from 'zustand/middleware';

import { loginUser, logoutUser, getAvatar } from '../apis/authService';

/**
 * Store quản lý trạng thái xác thực người dùng trong ứng dụng
 * Sử dụng Zustand với middleware persist để lưu trữ vào localStorage
 * Store này quản lý: thông tin user, token, trạng thái đăng nhập, và avatar
 */
export const useAuthStore = create(
    persist(
        (set, get) => ({
            // Thông tin người dùng sau khi đăng nhập (bao gồm id, email, fullName, role...)
            user: null,
            // Token JWT để xác thực các API request
            token: '',
            // Trạng thái đăng nhập: true nếu đã đăng nhập, false nếu chưa
            isAuthenticated: false,
            // Avatar người dùng dưới dạng base64 string
            avatar: '',

            /**
             * Hàm xử lý đăng nhập người dùng
             * @param {string} email - Email đăng nhập
             * @param {string} password - Mật khẩu
             * @returns {Promise} Trả về thông tin người dùng nếu thành công
             * @throws {Error} Ném lỗi nếu email/password không đúng hoặc có lỗi kết nối
             * 
             * Quy trình:
             * 1. Kiểm tra email và password có được cung cấp
             * 2. Gọi API loginUser để xác thực
             * 3. Lưu thông tin user, token vào store
             * 4. Gọi API getAvatar để lấy avatar (nếu có)
             * 5. Cập nhật avatar vào store
             */
            login: async (email, password) => {
                // Kiểm tra email và password có được cung cấp không
                if (!email || !password) {
                    return;
                }
                try {
                    // Gọi API đăng nhập
                    const response = await loginUser(email, password);
                    // Kiểm tra response có hợp lệ và có token không
                    if (!response || !response.token) {
                        throw new Error('Email hoặc mật khẩu không chính xác');
                    }

                    // Cập nhật thông tin người dùng, token và trạng thái đăng nhập vào store
                    set({
                        user: response,
                        token: response.token,
                        isAuthenticated: true,
                    });

                    // Gọi API getAvatar để lấy avatar từ server
                    // Sử dụng try-catch riêng để không ảnh hưởng đến quá trình đăng nhập nếu avatar lỗi
                    try {
                        const avatarRes = await getAvatar();
                        // Chuyển đổi avatar sang định dạng base64 và lưu vào store
                        set({ avatar: `data:image/png;base64,${avatarRes.data}` });
                    } catch (avatarError) {
                        // Log cảnh báo nếu không tải được avatar, nhưng không làm gián đoạn đăng nhập
                        console.warn('Failed to load avatar:', avatarError);
                    }

                    return response;
                } catch (error) {
                    // Xử lý các lỗi từ API hoặc lỗi kết nối
                    if (error.response) {
                        console.error(error.response.data.message || 'Đăng nhập thất bại.');
                    } else {
                        console.error('Lỗi kết nối hoặc lỗi không xác định:', error.message);
                    }
                    // Reset lại state về trạng thái chưa đăng nhập khi có lỗi
                    set({
                        user: null,
                        token: '',
                        isAuthenticated: false,
                    });
                    throw error;
                }
            },

            /**
             * Hàm xử lý đăng xuất người dùng
             * 
             * Quy trình:
             * 1. Gọi API logoutUser để thông báo server (optional)
             * 2. Xóa tất cả thông tin user, token, avatar khỏi store
             * 3. Xóa dữ liệu persist trong localStorage
             * 4. Log thông báo đăng xuất thành công
             * 
             * Sử dụng finally để đảm bảo dữ liệu luôn được xóa dù API có lỗi hay không
             */
            logout: async () => {
                try {
                    // Gọi API đăng xuất (nếu server có endpoint logout)
                    await logoutUser();
                } catch (error) {
                    // Nếu API logout lỗi, vẫn tiếp tục xóa session local
                    console.warn('Logout API failed, proceeding to clear session.');
                } finally {
                    // Luôn xóa thông tin đăng nhập trong store (dù API có lỗi hay không)
                    set({
                        user: null,
                        token: '',
                        isAuthenticated: false,
                        avatar: '',
                    });
                    // Xóa dữ liệu persist trong localStorage
                    localStorage.removeItem('auth-storage');
                    console.log('User logged out successfully.');
                }
            },

            /**
             * Hàm cập nhật avatar trong store
             * @param {string} newAvatar - Avatar mới (base64 string hoặc URL)
             * Sử dụng khi muốn thay đổi avatar sau khi user đã cập nhật ảnh đại diện
             */
            setAvatar: (newAvatar) => set({ avatar: newAvatar }),

            /**
             * Các hàm legacy để tương thích với code cũ
             * Được giữ lại để đảm bảo các component cũ vẫn hoạt động
             */

            /**
             * Hàm set thông tin xác thực (legacy)
             * @param {string} token - JWT token
             * @param {object} user - Thông tin người dùng
             */
            setAuth: (token, user) => set({
                token,
                user,
                isAuthenticated: true
            }),

            /**
             * Hàm xóa thông tin xác thực (legacy)
             * Tương tự logout nhưng không gọi API
             */
            clearAuth: () => set({
                token: null,
                user: null,
                isAuthenticated: false,
                avatar: '',
            }),
        }),
        {
            // Tên key lưu trữ trong localStorage
            // Toàn bộ state của store sẽ được lưu vào localStorage với key 'auth-storage'
            // Giúp duy trì trạng thái đăng nhập khi user refresh trang hoặc đóng/mở browser
            name: 'auth-storage',
        }
    )
);
