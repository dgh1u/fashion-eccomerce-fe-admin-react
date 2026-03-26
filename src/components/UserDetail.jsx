import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Tag, message, Spin } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, EnvironmentOutlined, TeamOutlined } from '@ant-design/icons';

const UserDetail = ({ open, onClose, userId }) => {
    const [userDetail, setUserDetail] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && userId) {
            fetchUserDetail();
        }
    }, [open, userId]);

    // Hàm tải chi tiết thông tin người dùng từ API
    const fetchUserDetail = async () => {
        setLoading(true);
        try {
            const { getUserById } = await import('../apis/userService');
            const userData = await getUserById(userId);

            if (!userData) {
                throw new Error('Không tìm thấy dữ liệu người dùng');
            }

            setUserDetail(userData);
        } catch (error) {
            console.error('Error fetching user data:', error);
            message.error('Không thể tải dữ liệu người dùng!');
        } finally {
            setLoading(false);
        }
    };

    // Hàm trả về style và label tương ứng với vai trò
    const getRoleStyle = (roleId) => {
        const styles = {
            ADMIN: { color: 'red', label: '👑 Admin' },
            EMPLOYEE: { color: 'green', label: '💼 Nhân viên' },
            CUSTOMER: { color: 'blue', label: '👤 Người dùng' },
        };
        return styles[roleId] || { color: 'gray', label: 'Không có vai trò' };
    };

    const roleStyle = getRoleStyle(userDetail.role?.roleId);

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            width={700}
            centered
            className="modern-modal"
        >
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 -mx-6 -mt-6 px-8 py-6 rounded-t-2xl">
                <div className="flex items-center gap-3 text-white">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <UserOutlined className="text-2xl" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold m-0">Chi tiết người dùng</h2>
                        <p className="text-blue-100 text-sm m-0">Xem thông tin người dùng</p>
                    </div>
                </div>
            </div>

            <div className="px-8 py-6">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <Spin size="large" />
                    </div>
                ) : (
                    <>
                        {/* User Name Card */}
                        <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border border-blue-100">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                    {userDetail.fullName?.charAt(0)?.toUpperCase() || '?'}
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{userDetail.fullName || 'N/A'}</h3>
                                    <Tag color={roleStyle.color} className="text-sm">
                                        {roleStyle.label}
                                    </Tag>
                                </div>
                            </div>
                        </div>

                        {/* User Info Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-gray-50 rounded-xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <MailOutlined className="text-blue-500 text-lg" />
                                    <span className="text-gray-500 text-sm font-medium">Email</span>
                                </div>
                                <p className="text-gray-800 font-semibold">{userDetail.email || 'N/A'}</p>
                            </div>

                            <div className="p-4 bg-gray-50 rounded-xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <PhoneOutlined className="text-green-500 text-lg" />
                                    <span className="text-gray-500 text-sm font-medium">Số điện thoại</span>
                                </div>
                                <p className="text-gray-800 font-semibold">{userDetail.phone || 'N/A'}</p>
                            </div>

                            <div className="p-4 bg-gray-50 rounded-xl col-span-2">
                                <div className="flex items-center gap-2 mb-2">
                                    <EnvironmentOutlined className="text-red-500 text-lg" />
                                    <span className="text-gray-500 text-sm font-medium">Địa chỉ</span>
                                </div>
                                <p className="text-gray-800 font-semibold">{userDetail.address || 'N/A'}</p>
                            </div>
                        </div>

                        <div className="flex justify-end mt-8 pt-6 border-t border-gray-200">
                            <button
                                onClick={onClose}
                                className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg font-medium transition-all shadow-lg hover:shadow-xl"
                            >
                                Đóng
                            </button>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
};

export default UserDetail;
