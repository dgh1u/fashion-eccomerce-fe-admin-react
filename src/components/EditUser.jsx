import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import { EditOutlined, MailOutlined, UserOutlined, PhoneOutlined, EnvironmentOutlined, TeamOutlined } from '@ant-design/icons';

const { Option } = Select;

const EditUser = ({ open, onClose, userId, onUserUpdated }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && userId) {
            fetchUserData();
        }
    }, [open, userId]);

    // Hàm tải dữ liệu người dùng từ API và điền vào form
    const fetchUserData = async () => {
        try {
            const { getUserById } = await import('../apis/userService');
            const response = await getUserById(userId);
            const userData = response?.data || response?.result || response;

            form.setFieldsValue({
                email: userData.email,
                fullName: userData.fullName,
                address: userData.address,
                phone: userData.phone,
                roleId: userData.role?.roleId || userData.roleId,
            });
        } catch (error) {
            console.error('Error fetching user data:', error);
            message.error('Không thể tải dữ liệu người dùng!');
        }
    };

    // Hàm xử lý submit form cập nhật thông tin người dùng
    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const { updateUser } = await import('../apis/userService');

            await updateUser({
                id: userId,
                ...values,
            });

            message.success('Cập nhật người dùng thành công!');
            onClose();
            onUserUpdated();
        } catch (error) {
            if (error.errorFields) {
                message.warning('Vui lòng nhập đầy đủ thông tin!');
            } else {
                console.error('Update user failed:', error);
                message.error('Cập nhật thất bại!');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            width={800}
            centered
            className="modern-modal"
        >
            <div className="bg-gradient-to-r from-orange-500 to-red-600 -mx-6 -mt-6 px-8 py-6 rounded-t-2xl">
                <div className="flex items-center gap-3 text-white">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <EditOutlined className="text-2xl" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold m-0">Cập nhật người dùng</h2>
                        <p className="text-orange-100 text-sm m-0">Chỉnh sửa thông tin người dùng</p>
                    </div>
                </div>
            </div>

            <div className="px-8 py-6">
                <Form form={form} layout="vertical" className="space-y-4">
                    <div className="grid grid-cols-2 gap-6">
                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Email</span>}
                            name="email"
                            rules={[{ required: true, message: 'Vui lòng nhập email!' }, { type: 'email', message: 'Email không hợp lệ!' }]}
                        >
                            <Input
                                prefix={<MailOutlined className="text-orange-500" />}
                                placeholder="Nhập email"
                                className="h-11 rounded-lg"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Họ tên</span>}
                            name="fullName"
                            rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                        >
                            <Input
                                prefix={<UserOutlined className="text-orange-500" />}
                                placeholder="Nhập họ tên"
                                className="h-11 rounded-lg"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Số điện thoại</span>}
                            name="phone"
                            rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
                        >
                            <Input
                                prefix={<PhoneOutlined className="text-orange-500" />}
                                placeholder="Nhập số điện thoại"
                                className="h-11 rounded-lg"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Địa chỉ</span>}
                            name="address"
                        >
                            <Input
                                prefix={<EnvironmentOutlined className="text-orange-500" />}
                                placeholder="Nhập địa chỉ"
                                className="h-11 rounded-lg"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Vai trò</span>}
                            name="roleId"
                            rules={[{ required: true, message: 'Vui lòng chọn vai trò!' }]}
                            className="col-span-2"
                        >
                            <Select
                                placeholder="Chọn vai trò"
                                className="h-11"
                                suffixIcon={<TeamOutlined className="text-orange-500" />}
                            >
                                <Option value="ADMIN">👑 Admin</Option>
                                <Option value="CUSTOMER">👤 Người dùng</Option>
                            </Select>
                        </Form.Item>
                    </div>
                </Form>

                <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-lg font-medium transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Đang xử lý...' : 'Cập nhật'}
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default EditUser;
