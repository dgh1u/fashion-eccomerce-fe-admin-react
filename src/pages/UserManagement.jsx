import React, { useState, useEffect } from 'react';
import { Table, Input, Select, Button, Tag, message, Modal } from 'antd';
import { SearchOutlined, EyeOutlined, EditOutlined, PlusOutlined, LockOutlined, UnlockOutlined } from '@ant-design/icons';
import { getListUser, updateUser } from '../apis/userService';
import AddUser from '../components/AddUser';
import UserDetail from '../components/UserDetail';
import EditUser from '../components/EditUser';

const { Option } = Select;

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [selectedRole, setSelectedRole] = useState(null);
    const [showAddUserPopup, setShowAddUserPopup] = useState(false);
    const [showUserDetailPopup, setShowUserDetailPopup] = useState(false);
    const [showEditUserPopup, setShowEditUserPopup] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 6,
        total: 0,
        showTotal: (total) => `Tổng cộng: ${total} bản ghi`,
    });

    const columns = [
        { title: 'STT', key: 'stt', render: (_, __, index) => index + 1 + pagination.pageSize * (pagination.current - 1) },
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: 'Họ tên', dataIndex: 'fullName', key: 'fullName' },
        {
            title: 'Vai trò',
            key: 'role',
            render: (record) => {
                const roleId = record.role?.roleId;
                const colorMap = {
                    ADMIN: 'red',
                    CUSTOMER: 'blue',
                    EMPLOYEE: 'green',
                };
                const labelMap = {
                    ADMIN: 'Admin',
                    CUSTOMER: 'Người dùng',
                    EMPLOYEE: 'Nhân viên',
                };
                return (
                    <Tag color={colorMap[roleId] || 'default'}>
                        {labelMap[roleId] || 'Không có vai trò'}
                    </Tag>
                );
            },
        },
        { title: 'Địa chỉ', dataIndex: 'address', key: 'address' },
        { title: 'Số điện thoại', dataIndex: 'phone', key: 'phone' },
        {
            title: 'Hành động',
            key: 'action',
            width: 280,
            render: (record) => (
                <div className="flex gap-2">
                    <button
                        onClick={() => viewUser(record)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                        <EyeOutlined />
                        Xem
                    </button>
                    <button
                        onClick={() => editUser(record)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                        <EditOutlined />
                        Sửa
                    </button>
                    <button
                        onClick={() => toggleUserBlock(record)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 ${record.block ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} text-white rounded-lg transition-colors text-sm font-medium`}
                    >
                        {record.block ? <UnlockOutlined /> : <LockOutlined />}
                        {record.block ? 'Mở ' : 'Khóa'}
                    </button>
                </div>
            ),
        },
    ];

    // Hàm tải danh sách người dùng từ API với bộ lọc
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = {
                start: Math.max(pagination.current - 1, 0),
                limit: pagination.pageSize,
                keywords: searchText.trim(),
                roleId: selectedRole,
            };

            const res = await getListUser(params);

            if (res.data && res.data.items) {
                setUsers(res.data.items);
                setPagination((prev) => ({ ...prev, total: res.data.total || 0 }));
            } else {
                throw new Error('Dữ liệu API không hợp lệ');
            }
        } catch (error) {
            console.error('Lỗi API:', error);
            message.error(`Lỗi tải danh sách: ${error.message}`);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchUsers();
    }, [pagination.current, pagination.pageSize, selectedRole]);

    // Hàm xử lý khi thay đổi trang hoặc số lượng hiển thị
    const handleTableChange = (paginationObj) => {
        setPagination({
            ...pagination,
            current: Math.max(paginationObj.current, 1),
            pageSize: paginationObj.pageSize,
        });
    };

    // Hàm xử lý khi tìm kiếm người dùng
    const handleSearch = () => {
        setPagination({ ...pagination, current: 1 });
        fetchUsers();
    };

    // Hàm xử lý khi thay đổi bộ lọc
    const handleFilterChange = () => {
        setPagination({ ...pagination, current: 1 });
        fetchUsers();
    };

    // Hàm xử lý xem chi tiết người dùng
    const viewUser = (record) => {
        setSelectedUserId(record.id);
        setShowUserDetailPopup(true);
    };

    // Hàm xử lý chỉnh sửa thông tin người dùng
    const editUser = (record) => {
        setSelectedUserId(record.id);
        setShowEditUserPopup(true);
    };

    // Hàm mở popup thêm người dùng mới
    const openAddUserPopup = () => {
        setShowAddUserPopup(true);
    };

    // Hàm xử lý khóa hoặc mở khóa tài khoản người dùng
    const toggleUserBlock = async (record) => {
        const newBlockStatus = !record.block;
        const actionText = newBlockStatus ? 'khóa' : 'mở khóa';

        Modal.confirm({
            title: `Xác nhận ${actionText} tài khoản`,
            content: `Bạn có chắc chắn muốn ${actionText} tài khoản của "${record.fullName}"?`,
            okText: 'Xác nhận',
            cancelText: 'Hủy',
            onOk: async () => {
                try {
                    // Gửi đầy đủ thông tin user + cập nhật block
                    await updateUser({
                        id: record.id,
                        email: record.email,
                        fullName: record.fullName,
                        address: record.address,
                        phone: record.phone,
                        block: newBlockStatus,
                        roleId: record.role?.roleId || 'CUSTOMER',
                    });
                    message.success(`Đã ${actionText} tài khoản thành công`);
                    fetchUsers();
                } catch (error) {
                    console.error('Lỗi khi cập nhật trạng thái:', error);
                    message.error(`Không thể ${actionText} tài khoản`);
                }
            },
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-8 pt-16">
            <AddUser
                open={showAddUserPopup}
                onClose={() => setShowAddUserPopup(false)}
                onUserAdded={fetchUsers}
            />
            <UserDetail
                open={showUserDetailPopup}
                onClose={() => setShowUserDetailPopup(false)}
                userId={selectedUserId}
            />
            <EditUser
                open={showEditUserPopup}
                onClose={() => setShowEditUserPopup(false)}
                userId={selectedUserId}
                onUserUpdated={fetchUsers}
            />


            {/* Filters Card */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-6 border border-white/50 mb-8">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex gap-4 flex-wrap flex-1">
                        <Input
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            onPressEnter={handleSearch}
                            placeholder="Tìm kiếm theo họ tên..."
                            className="rounded-xl border-2 border-purple-200 focus:border-purple-500 hover:border-purple-300 transition-all"
                            style={{ width: 320, height: 46 }}
                            allowClear
                            prefix={<SearchOutlined className="text-purple-500 text-lg" />}
                        />

                        <Select
                            value={selectedRole}
                            onChange={(value) => {
                                setSelectedRole(value);
                                setPagination({ ...pagination, current: 1 });
                            }}
                            placeholder="Vai trò"
                            className="rounded-xl"
                            style={{ width: 180 }}
                            size="large"
                            allowClear
                        >
                            <Option value={null}>Tất cả vai trò</Option>
                            <Option value="ADMIN">👑 Admin</Option>
                            <Option value="CUSTOMER">👤 Người dùng</Option>

                        </Select>
                    </div>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openAddUserPopup}
                        className="h-12 px-8 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 border-none hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all font-semibold text-base"
                    >
                        Thêm người dùng
                    </Button>
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-white/50">
                <Table
                    columns={columns}
                    dataSource={users}
                    loading={loading}
                    pagination={{
                        ...pagination,
                        className: 'm-6',
                        showSizeChanger: true,
                        showTotal: (total) => (
                            <span className="text-gray-600 font-medium">
                                Tổng cộng <span className="text-purple-600 font-bold">{total}</span> người dùng
                            </span>
                        ),
                    }}
                    rowKey="id"
                    onChange={handleTableChange}
                    className="user-management-table"
                    rowClassName={(record, index) =>
                        index % 2 === 0 ? 'bg-purple-50/30' : 'bg-white'
                    }
                />
            </div>

            <style jsx global>{`
                .user-management-table .ant-table-thead > tr > th {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
                    color: white !important;
                    font-weight: 600 !important;
                    font-size: 14px !important;
                    padding: 18px 16px !important;
                    border: none !important;
                }
                .user-management-table .ant-table-tbody > tr:hover > td {
                    background: linear-gradient(to right, #faf5ff, #fce7f3) !important;
                }
                .user-management-table .ant-table-tbody > tr > td {
                    padding: 16px !important;
                    border-bottom: 1px solid #f3e8ff !important;
                }
                .user-management-table .ant-pagination-item-active {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
                    border-color: #667eea !important;
                }
                .user-management-table .ant-pagination-item-active a {
                    color: white !important;
                }
            `}</style>
        </div >
    );
};

export default UserManagement;
