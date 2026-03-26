import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import { UserAddOutlined, MailOutlined, LockOutlined, UserOutlined, PhoneOutlined, EnvironmentOutlined, TeamOutlined } from '@ant-design/icons';

const { Option } = Select;

const AddUser = ({ open, onClose, onUserAdded }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            form.resetFields();
        }
    }, [open, form]);

    // Hàm xử lý submit form thêm người dùng mới vào hệ thống
    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            const { addUser } = await import('../apis/userService');
            await addUser(values);

            message.success('Thêm người dùng thành công!');
            form.resetFields();
            onClose();
            onUserAdded();
        } catch (error) {
            if (error.errorFields) {
                message.warning('Vui lòng nhập đầy đủ thông tin!');
            } else {
                message.error('Thêm người dùng thất bại!');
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
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 -mx-6 -mt-6 px-8 py-6 rounded-t-2xl">
                <div className="flex items-center gap-3 text-white">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <UserAddOutlined className="text-2xl" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold m-0">Thêm người dùng mới</h2>
                        <p className="text-purple-100 text-sm m-0">Nhập thông tin người dùng bên dưới</p>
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
                                prefix={<MailOutlined className="text-purple-500" />}
                                placeholder="Nhập email"
                                className="h-11 rounded-lg"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Mật khẩu</span>}
                            name="password"
                            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                        >
                            <Input.Password
                                prefix={<LockOutlined className="text-purple-500" />}
                                placeholder="Nhập mật khẩu"
                                className="h-11 rounded-lg"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Họ tên</span>}
                            name="fullName"
                            rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                        >
                            <Input
                                prefix={<UserOutlined className="text-purple-500" />}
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
                                prefix={<PhoneOutlined className="text-purple-500" />}
                                placeholder="Nhập số điện thoại"
                                className="h-11 rounded-lg"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Địa chỉ</span>}
                            name="address"
                        >
                            <Input
                                prefix={<EnvironmentOutlined className="text-purple-500" />}
                                placeholder="Nhập địa chỉ"
                                className="h-11 rounded-lg"
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-gray-700 font-semibold">Vai trò</span>}
                            name="roleId"
                            rules={[{ required: true, message: 'Vui lòng chọn vai trò!' }]}
                        >
                            <Select
                                placeholder="Chọn vai trò"
                                className="h-11"
                                suffixIcon={<TeamOutlined className="text-purple-500" />}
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
                        className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-medium transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Đang xử lý...' : 'Xác nhận'}
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default AddUser;
