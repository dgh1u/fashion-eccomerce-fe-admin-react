import React, { useState, useEffect } from 'react';
import { Input, Pagination, message } from 'antd';
import { Search, PlusCircle, CheckCircle, XCircle } from 'lucide-react';
import { getListAction } from '../apis/actionService';
import { getProductsByUserId } from '../apis/productService';

export default function ActionManagement() {
    const [actions, setActions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterUserId, setFilterUserId] = useState('');
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 5,
        total: 0,
    });

    // Hàm tải danh sách hoạt động của người dùng và sản phẩm theo userId
    const fetchActions = async () => {
        setLoading(true);
        try {
            // Nếu chưa nhập userId, lấy tất cả action
            if (!filterUserId.trim()) {
                const params = {
                    start: pagination.current - 1,
                    limit: Math.min(pagination.pageSize, 50),
                };
                const res = await getListAction(params);
                const result = res.data.data || res.data;
                setActions(result.items || []);
                setPagination((prev) => ({
                    ...prev,
                    total: result.total || 0,
                }));
            } else {
                // Lấy tất cả bài đăng của user
                const productRes = await getProductsByUserId(filterUserId.trim(), {
                    start: 0,
                    limit: 50,
                });
                const productData = productRes.data.data || productRes.data;
                const productItems = productData.items || [];

                // Gom mảng productId
                const productIds = productItems.map((p) => p.id);
                // Chuyển thành chuỗi CSV
                const productIdsCsv = productIds.join(',');

                // Gọi getListAction với productIds kiểu CSV
                const actionParams = {
                    start: pagination.current - 1,
                    limit: Math.min(pagination.pageSize, 50),
                    productIds: productIdsCsv,
                };
                const actionRes = await getListAction(actionParams);
                const actionResult = actionRes.data.data || actionRes.data;
                setActions(actionResult.items || []);
                setPagination((prev) => ({
                    ...prev,
                    total: actionResult.total || 0,
                }));
            }
        } catch (error) {
            console.error('fetchActions error:', error);
            message.error('Không thể tải danh sách hoạt động');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActions();
    }, [pagination.current, pagination.pageSize]);

    // Hàm xử lý khi thay đổi bộ lọc
    const handleFilterChange = () => {
        setPagination({ ...pagination, current: 1 });
        fetchActions();
    };

    // Hàm xử lý khi chuyển trang
    const handlePageChange = (page) => {
        setPagination({ ...pagination, current: page });
    };

    // Hàm định dạng thời gian từ mảng sang chuỗi
    const formatTime = (arr) => {
        if (!Array.isArray(arr) || arr.length !== 6) return '';
        const [y, m, d, hh, mm, ss] = arr;
        return (
            `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ` +
            `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
        );
    };

    // Hàm trả về icon tương ứng với loại hoạt động
    const actionIcon = (type) => {
        const icons = {
            CREATE: PlusCircle,
            APPROVE: CheckCircle,
            BLOCK: XCircle,
        };
        return icons[type] || PlusCircle;
    };

    // Hàm trả về màu sắc tương ứng với loại hoạt động
    const actionColor = (type) => {
        const colors = {
            CREATE: 'bg-blue-500',
            APPROVE: 'bg-green-500',
            BLOCK: 'bg-red-500',
        };
        return colors[type] || 'bg-gray-500';
    };

    return (
        <div className="mx-auto">
            {/* Search Input */}
            <div className="flex items-center pt-6">
                <Input
                    value={filterUserId}
                    onChange={(e) => setFilterUserId(e.target.value)}
                    onInput={handleFilterChange}
                    placeholder="Nhập userId..."
                    allowClear
                    className="w-40 mx-20"
                    prefix={<Search className="w-4 h-4 text-gray-400" />}
                />
            </div>

            {/* Timeline */}
            <div className="px-10 pt-6">
                <ul className="relative border-l border-gray-200">
                    {actions.map((action) => {
                        const Icon = actionIcon(action.action);
                        return (
                            <li key={action.id} className="mb-8 ml-6 flex flex-col space-y-3">
                                <span
                                    className={`absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full ring-4 ring-white ${actionColor(
                                        action.action
                                    )}`}
                                >
                                    <Icon className="w-4 h-4 text-white" />
                                </span>

                                <div className="text-sm text-gray-500">{formatTime(action.time)}</div>

                                <p className="text-base">
                                    {action.action === 'CREATE' && (
                                        <>
                                            <strong>{action.fullName}</strong> đã tạo bài đăng{' '}
                                            <span className="text-teal-500">{action.productTitle}</span> (ID:{' '}
                                            <span className="text-amber-500">{action.productId}</span>) đang chờ kiểm duyệt.
                                        </>
                                    )}
                                    {action.action === 'APPROVE' && (
                                        <>
                                            <strong>ADMIN</strong> đã duyệt bài đăng{' '}
                                            <span className="text-teal-500">{action.productTitle}</span> (ID:{' '}
                                            <span className="text-amber-500">{action.productId}</span>).
                                        </>
                                    )}
                                    {action.action === 'BLOCK' && (
                                        <>
                                            <strong>ADMIN</strong> đã khóa bài đăng{' '}
                                            <span className="text-teal-500">{action.productTitle}</span> (ID:{' '}
                                            <span className="text-amber-500">{action.productId}</span>).
                                        </>
                                    )}
                                </p>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex justify-center">
                <Pagination
                    current={pagination.current}
                    pageSize={pagination.pageSize}
                    total={pagination.total}
                    showTotal={(total) => `Tổng cộng: ${total} bản ghi`}
                    onChange={handlePageChange}
                />
            </div>
        </div>
    );
}
