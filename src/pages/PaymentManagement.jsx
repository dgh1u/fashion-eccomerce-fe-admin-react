import React, { useState, useEffect } from 'react';
import { Table, Tag, Input, DatePicker, message } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getListPayment } from '../apis/paymentService';
import { getBankData } from '../components/bank-name/bankName';

export default function PaymentManagement() {
    const [paymentItems, setPaymentItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [searchUserId, setSearchUserId] = useState('');
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 6,
        total: 0,
        showTotal: (total) => `Tổng cộng: ${total} bản ghi`,
    });

    // Hàm tải danh sách thanh toán từ API với bộ lọc
    const fetchPayments = async () => {
        setLoading(true);
        try {
            const params = {
                start: Math.max(pagination.current - 1, 0),
                limit: pagination.pageSize,
                startDate: startDate ? startDate.format('YYYY-MM-DD') : null,
                endDate: endDate ? endDate.format('YYYY-MM-DD') : null,
                userId: searchUserId || null,
            };

            const res = await getListPayment(params);
            if (res.data && res.data.items) {
                setPaymentItems(res.data.items);
                setPagination((prev) => ({
                    ...prev,
                    total: res.data.total || 0,
                }));
            } else {
                throw new Error('Dữ liệu API không hợp lệ');
            }
        } catch (error) {
            console.error('Error fetching payments:', error);
            message.error('Không thể tải danh sách thanh toán');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
    }, [pagination.current, pagination.pageSize]);

    // Hàm xử lý khi thay đổi bộ lọc ngày
    const handleDateChange = () => {
        setPagination({ ...pagination, current: 1 });
        fetchPayments();
    };

    // Hàm xử lý khi thay đổi trang hoặc số lượng hiển thị
    const handleTableChange = (newPagination) => {
        setPagination({
            ...pagination,
            current: Math.max(newPagination.current, 1),
            pageSize: newPagination.pageSize,
        });
    };

    // Hàm định dạng số tiền theo định dạng Việt Nam
    const formatCurrency = (value) => {
        return `${value.toLocaleString()}₫`;
    };

    const totalDeposited = paymentItems
        .filter((item) => item.success)
        .reduce((sum, item) => sum + (item.amount || 0), 0);

    // Hàm vô hiệu hóa ngày bắt đầu không hợp lệ
    const disabledStartDate = (current) => {
        if (!endDate) return false;
        return current && current.isAfter(endDate, 'day');
    };

    // Hàm vô hiệu hóa ngày kết thúc không hợp lệ
    const disabledEndDate = (current) => {
        if (!startDate) return false;
        return current && current.isBefore(startDate, 'day');
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 10,
        },
        {
            title: 'UserID',
            dataIndex: 'userId',
            key: 'userId',
            width: 5,
        },
        {
            title: 'Mã giao dịch',
            dataIndex: 'orderCode',
            key: 'orderCode',
        },
        {
            title: 'Ngày nạp',
            dataIndex: 'transactionDateTime',
            key: 'transactionDateTime',
        },
        {
            title: 'Số tài khoản',
            dataIndex: 'counterAccountNumber',
            key: 'counterAccountNumber',
        },
        {
            title: 'Ngân hàng',
            dataIndex: 'counterAccountBankId',
            key: 'counterAccountBankId',
            render: (text) => {
                const bankData = getBankData(text);
                return (
                    <div className="flex items-center space-x-2">
                        {bankData.logo && <img src={bankData.logo} alt="Bank Logo" className="w-8" />}
                        <span className="text-gray-600">{bankData.name}</span>
                    </div>
                );
            },
        },
        {
            title: 'Số tiền nạp',
            dataIndex: 'amount',
            key: 'amount',
            render: (text) => formatCurrency(text),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'success',
            key: 'success',
            render: (success) => {
                const statusMap = {
                    true: { color: 'green', label: 'Thành công' },
                    false: { color: 'red', label: 'Thất bại' },
                };
                const status = statusMap[success];
                return <Tag color={status.color}>{status.label}</Tag>;
            },
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-violet-50 p-8 pt-16">
            {/* Header Section */}
            <div className="mb-8">


                {/* Filters Card */}
                <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-6 border border-white/50">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-4 flex-wrap">
                            <span className="text-gray-700 font-semibold">📅 Lọc theo ngày:</span>
                            <DatePicker
                                value={startDate}
                                onChange={(date) => {
                                    setStartDate(date);
                                    handleDateChange();
                                }}
                                placeholder="Từ ngày"
                                disabledDate={disabledStartDate}
                                className="rounded-xl border-2 border-blue-200"
                                size="large"
                            />
                            <ArrowRightOutlined className="text-blue-500 text-lg" />
                            <DatePicker
                                value={endDate}
                                onChange={(date) => {
                                    setEndDate(date);
                                    handleDateChange();
                                }}
                                placeholder="Đến ngày"
                                disabledDate={disabledEndDate}
                                className="rounded-xl border-2 border-blue-200"
                                size="large"
                            />
                            <span className="text-gray-700 font-semibold ml-4">👤 UserID:</span>
                            <Input
                                value={searchUserId}
                                onChange={(e) => setSearchUserId(e.target.value)}
                                onPressEnter={handleDateChange}
                                placeholder="Nhập UserID..."
                                allowClear
                                className="rounded-xl border-2 border-blue-200"
                                style={{ width: 160, height: 46 }}
                            />
                        </div>
                        <div className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg">
                            <div className="text-white/80 text-sm font-medium">Tổng doanh thu</div>
                            <div className="text-white text-2xl font-bold">{totalDeposited.toLocaleString()}₫</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-white/50">
                <Table
                    columns={columns}
                    dataSource={paymentItems}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        ...pagination,
                        className: 'm-6',
                        showSizeChanger: true,
                        showTotal: (total) => (
                            <span className="text-gray-600 font-medium">
                                Tổng cộng <span className="text-blue-600 font-bold">{total}</span> giao dịch
                            </span>
                        ),
                    }}
                    bordered={false}
                    onChange={handleTableChange}
                    className="payment-management-table"
                    rowClassName={(record, index) =>
                        index % 2 === 0 ? 'bg-blue-50/30' : 'bg-white'
                    }
                />
            </div>

            <style jsx global>{`
                .payment-management-table .ant-table-thead > tr > th {
                    background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%) !important;
                    color: white !important;
                    font-weight: 600 !important;
                    font-size: 14px !important;
                    padding: 18px 16px !important;
                    border: none !important;
                }
                .payment-management-table .ant-table-tbody > tr:hover > td {
                    background: linear-gradient(to right, #eff6ff, #f5f3ff) !important;
                }
                .payment-management-table .ant-table-tbody > tr > td {
                    padding: 16px !important;
                    border-bottom: 1px solid #dbeafe !important;
                }
                .payment-management-table .ant-pagination-item-active {
                    background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%) !important;
                    border-color: #3b82f6 !important;
                }
                .payment-management-table .ant-pagination-item-active a {
                    color: white !important;
                }
            `}</style>
        </div>
    );
}
