import React, { useState, useEffect } from 'react';
import { Table, Input, Select, Button, Tag, message, Modal, DatePicker, Tooltip } from 'antd';
import { SearchOutlined, EyeOutlined, UserOutlined, StopOutlined } from '@ant-design/icons';
import { getAllOrders } from '../apis/orderService';
import OrderDetail from '../components/OrderDetail';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';

dayjs.extend(relativeTime);
dayjs.locale('vi');

const { Option } = Select;
const { RangePicker } = DatePicker;

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [dateRange, setDateRange] = useState([null, null]);
    const [showOrderDetailPopup, setShowOrderDetailPopup] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
        showTotal: (total) => `Tổng cộng: ${total} đơn hàng`,
    });

    // Hàm định dạng số tiền theo định dạng Việt Nam
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    // Hàm định dạng ngày giờ sang chuỗi
    const formatDateTime = (dateString) => {
        return dayjs(dateString).format('DD/MM/YYYY HH:mm');
    };

    // Hàm tính toán thời gian tương đối (mấy giờ trước, mấy ngày trước)
    const getTimeAgo = (dateString) => {
        return dayjs(dateString).fromNow();
    };

    // Hàm trả về màu sắc tương ứng với trạng thái đơn hàng
    const getStatusColor = (status) => {
        const colorMap = {
            pending: 'orange',
            paid: 'green',
            cancelled: 'red',
        };
        return colorMap[status] || 'default';
    };

    // Hàm trả về văn bản hiển thị tương ứng với trạng thái đơn hàng
    const getStatusText = (status) => {
        const textMap = {
            pending: 'Chờ thanh toán',
            paid: 'Đã thanh toán',
            cancelled: 'Đã hủy',
        };
        return textMap[status] || status;
    };

    const columns = [
        { title: 'STT', key: 'stt', render: (_, __, index) => index + 1 + pagination.pageSize * (pagination.current - 1), width: 60 },
        {
            title: 'Mã đơn hàng',
            key: 'orderCode',
            render: (record) => (
                <span className="font-mono text-blue-600 font-semibold">#{record.orderCode}</span>
            ),
            width: 120,
        },
        {
            title: 'Thông tin khách hàng',
            key: 'customer',
            render: (record) => (
                <div className="space-y-1">
                    <div className="font-medium">{record.customerName}</div>
                    <div className="text-sm text-gray-500">{record.customerPhone}</div>
                    <div className="text-xs text-gray-400 max-w-xs truncate" title={record.shippingAddress}>
                        {record.shippingAddress}
                    </div>
                </div>
            ),
            width: 200,
        },
        {
            title: 'Người đặt',
            key: 'user',
            render: (record) => (
                <div className="space-y-1">
                    <div className="font-medium">{record.userFullName || 'N/A'}</div>
                    <div className="text-sm text-gray-500">{record.userEmail || 'N/A'}</div>
                    <div className="text-xs text-blue-500">ID: {record.userId}</div>
                </div>
            ),
            width: 180,
        },
        {
            title: 'Tổng tiền',
            key: 'totalAmount',
            render: (record) => (
                <span className="font-semibold text-green-600">{formatCurrency(record.totalAmount)}</span>
            ),
            width: 120,
        },
        {
            title: 'Trạng thái',
            key: 'status',
            render: (record) => (
                <Tag color={getStatusColor(record.status)}>{getStatusText(record.status)}</Tag>
            ),
            width: 130,
        },
        {
            title: 'Ngày tạo',
            key: 'createdAt',
            render: (record) => (
                <div className="space-y-1">
                    <div className="text-sm">{formatDateTime(record.createdAt)}</div>
                    <div className="text-xs text-gray-400">{getTimeAgo(record.createdAt)}</div>
                </div>
            ),
            width: 150,
        },
        {
            title: 'Ghi chú',
            key: 'notes',
            render: (record) => (
                <div className="max-w-xs">
                    {record.notes ? (
                        <span className="text-sm text-gray-600" title={record.notes}>
                            {record.notes.length > 50 ? record.notes.substring(0, 50) + '...' : record.notes}
                        </span>
                    ) : (
                        <span className="text-gray-400 italic">Không có ghi chú</span>
                    )}
                </div>
            ),
            width: 150,
        },
        {
            title: 'Hành động',
            key: 'action',
            width: 100,
            render: (record) => (
                <button
                    onClick={() => viewOrder(record)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium"
                    title="Xem chi tiết"
                >
                    <EyeOutlined />
                    Xem
                </button>
            ),
        },
    ];

    // Hàm tải danh sách đơn hàng từ API với bộ lọc
    const fetchOrders = async () => {
        setLoading(true);
        try {
            const params = {
                start: Math.max(pagination.current - 1, 0),
                limit: pagination.pageSize,
            };

            if (searchText.trim()) {
                params.keywords = searchText.trim();
            }

            if (selectedStatus) {
                params.status = selectedStatus;
            }

            if (selectedUserId) {
                params.userId = selectedUserId;
            }

            if (dateRange[0] && dateRange[1]) {
                params.startDate = dateRange[0].format('YYYY-MM-DD');
                params.endDate = dateRange[1].format('YYYY-MM-DD');
            }

            const res = await getAllOrders(params);

            if (res.data && res.data.items) {
                setOrders(res.data.items);
                setPagination((prev) => ({ ...prev, total: res.data.total || 0 }));
            } else {
                throw new Error('Dữ liệu API không hợp lệ');
            }
        } catch (error) {
            console.error('Lỗi API:', error);
            message.error(`Lỗi tải danh sách đơn hàng: ${error.message}`);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchOrders();
    }, [pagination.current, pagination.pageSize, selectedStatus, dateRange]);

    // Hàm xử lý khi thay đổi trang hoặc số lượng hiển thị
    const handleTableChange = (paginationObj) => {
        setPagination({
            ...pagination,
            current: Math.max(paginationObj.current, 1),
            pageSize: paginationObj.pageSize,
        });
    };

    // Hàm xử lý khi tìm kiếm đơn hàng
    const handleSearch = () => {
        setPagination({ ...pagination, current: 1 });
        fetchOrders();
    };

    // Hàm xử lý khi thay đổi bộ lọc
    const handleFilterChange = () => {
        setPagination({ ...pagination, current: 1 });
        fetchOrders();
    };

    // Hàm xử lý khi thay đổi khoảng thời gian lọc
    const handleDateRangeChange = (dates) => {
        setDateRange(dates || [null, null]);
        setPagination({ ...pagination, current: 1 });
    };

    // Hàm xử lý xem chi tiết đơn hàng
    const viewOrder = (record) => {
        setSelectedOrderId(record.id);
        setShowOrderDetailPopup(true);
    };

    // Hàm xử lý sau khi đơn hàng bị hủy để tải lại danh sách
    const handleOrderCancelled = () => {
        fetchOrders();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50 p-8 pt-16">
            <OrderDetail
                open={showOrderDetailPopup}
                onClose={() => setShowOrderDetailPopup(false)}
                orderId={selectedOrderId}
                onOrderCancelled={handleOrderCancelled}
            />

            {/* Filters Card */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-6 border border-white/50 mb-8">
                <div className="flex gap-4 flex-wrap">
                    <Input
                        value={searchText}
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            handleSearch();
                        }}
                        placeholder="Tìm theo mã đơn hàng..."
                        className="rounded-xl border-2 border-rose-200 focus:border-rose-500 hover:border-rose-300 transition-all"
                        style={{ width: 280, height: 46 }}
                        allowClear
                        prefix={<SearchOutlined className="text-rose-500 text-lg" />}
                    />

                    <Select
                        value={selectedStatus}
                        onChange={(value) => {
                            setSelectedStatus(value);
                            setPagination({ ...pagination, current: 1 });
                        }}
                        placeholder="Trạng thái"
                        style={{ width: 180 }}
                        size="large"
                        allowClear
                    >
                        <Option value={null}>Tất cả</Option>
                        <Option value="pending">⏳ Chờ thanh toán</Option>
                        <Option value="paid">✅ Đã thanh toán</Option>
                        <Option value="cancelled">❌ Đã hủy</Option>
                    </Select>

                    <Input
                        value={selectedUserId}
                        onChange={(e) => {
                            setSelectedUserId(e.target.value);
                            handleFilterChange();
                        }}
                        placeholder="User ID..."
                        className="rounded-xl border-2 border-rose-200"
                        style={{ width: 120, height: 46 }}
                        allowClear
                        prefix={<UserOutlined className="text-rose-500" />}
                    />

                    <RangePicker
                        value={dateRange}
                        onChange={handleDateRangeChange}
                        format="DD/MM/YYYY"
                        placeholder={['Từ ngày', 'Đến ngày']}
                        className="rounded-xl border-2 border-rose-200"
                        style={{ height: 46 }}
                        size="large"
                    />
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-white/50">
                <Table
                    columns={columns}
                    dataSource={orders}
                    loading={loading}
                    pagination={{
                        ...pagination,
                        className: 'm-6',
                        showSizeChanger: true,
                        showTotal: (total) => (
                            <span className="text-gray-600 font-medium">
                                Tổng cộng <span className="text-rose-600 font-bold">{total}</span> đơn hàng
                            </span>
                        ),
                    }}
                    rowKey="id"
                    onChange={handleTableChange}
                    scroll={{ x: 1200 }}
                    className="order-management-table"
                    rowClassName={(record, index) =>
                        index % 2 === 0 ? 'bg-rose-50/30' : 'bg-white'
                    }
                />
            </div>

            <style>{`
                .order-management-table .ant-table-thead > tr > th {
                    background: linear-gradient(135deg, #f43f5e 0%, #fb923c 100%) !important;
                    color: white !important;
                    font-weight: 600 !important;
                    font-size: 14px !important;
                    padding: 18px 16px !important;
                    border: none !important;
                }
                .order-management-table .ant-table-tbody > tr:hover > td {
                    background: linear-gradient(to right, #fff1f2, #ffedd5) !important;
                }
                .order-management-table .ant-table-tbody > tr > td {
                    padding: 16px !important;
                    border-bottom: 1px solid #fecdd3 !important;
                }
                .order-management-table .ant-pagination-item-active {
                    background: linear-gradient(135deg, #f43f5e 0%, #fb923c 100%) !important;
                    border-color: #f43f5e !important;
                }
                .order-management-table .ant-pagination-item-active a {
                    color: white !important;
                }
            `}</style>
        </div >
    );
};

export default OrderManagement;
