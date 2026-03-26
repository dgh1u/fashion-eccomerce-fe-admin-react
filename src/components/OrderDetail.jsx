import React, { useState, useEffect } from 'react';
import { Modal, Tag, Button, Spin, message, Select } from 'antd';
import { ShoppingCartOutlined, UserOutlined, TeamOutlined, FileTextOutlined, StopOutlined } from '@ant-design/icons';
import { Package } from 'lucide-react';
import dayjs from 'dayjs';

const OrderDetail = ({ open, onClose, orderId, onOrderCancelled }) => {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    useEffect(() => {
        if (open && orderId) {
            fetchOrderDetail();
        } else if (!open) {
            setOrder(null);
        }
    }, [open, orderId]);

    // Hàm tải chi tiết đơn hàng từ API
    const fetchOrderDetail = async () => {
        setLoading(true);
        try {
            const { getOrderById } = await import('../apis/orderService');
            const res = await getOrderById(orderId);
            if (res.data) {
                setOrder(res.data);
                // Load images for products
                await loadOrderItemImages(res.data);
            }
        } catch (error) {
            console.error('Lỗi khi lấy chi tiết đơn hàng:', error);
            message.error('Có lỗi xảy ra khi tải chi tiết đơn hàng!');
        } finally {
            setLoading(false);
        }
    };

    // Hàm tải hình ảnh của từng sản phẩm trong đơn hàng
    const loadOrderItemImages = async (orderData) => {
        if (!orderData?.orderItems) return;

        const { getImageByProduct } = await import('../apis/imageService');

        const updatedItems = await Promise.all(
            orderData.orderItems.map(async (item) => {
                if (item.productId) {
                    try {
                        const imgRes = await getImageByProduct(item.productId);
                        console.log(`Full response for product ${item.productId}:`, imgRes);

                        // Handle different response structures
                        let images = [];
                        if (Array.isArray(imgRes)) {
                            images = imgRes;
                        } else if (imgRes.data && Array.isArray(imgRes.data)) {
                            images = imgRes.data;
                        } else if (imgRes.data?.data && Array.isArray(imgRes.data.data)) {
                            images = imgRes.data.data;
                        }

                        console.log(`Processed images for product ${item.productId}:`, images);
                        if (images.length > 0) {
                            return { ...item, productImage: images[0] };
                        }
                    } catch (error) {
                        console.error(`Failed to load image for product ${item.productId}:`, error);
                    }
                }
                return item;
            })
        );

        setOrder({ ...orderData, orderItems: updatedItems });
    };

    // Hàm hiển thị xác nhận trước khi hủy đơn hàng
    const confirmCancelOrder = () => {
        Modal.confirm({
            title: 'Xác nhận hủy đơn hàng',
            content: `Bạn có chắc chắn muốn hủy đơn hàng #${order.orderCode}?`,
            okText: 'Xác nhận',
            cancelText: 'Hủy',
            onOk: handleCancelOrder,
        });
    };

    // Hàm xử lý hủy đơn hàng
    const handleCancelOrder = async () => {
        try {
            const { cancelOrder } = await import('../apis/orderService');
            await cancelOrder(order.id);
            message.success('Hủy đơn hàng thành công!');
            if (onOrderCancelled) onOrderCancelled();
            onClose();
        } catch (error) {
            console.error('Lỗi khi hủy đơn hàng:', error);
            message.error('Có lỗi xảy ra khi hủy đơn hàng!');
        }
    };

    // Hàm xử lý thay đổi trạng thái đơn hàng
    const handleStatusChange = async (newStatus) => {
        setUpdatingStatus(true);
        try {
            const { updateOrderStatus } = await import('../apis/orderService');
            await updateOrderStatus(order.id, newStatus);
            message.success('Cập nhật trạng thái đơn hàng thành công!');
            // Refresh order detail
            await fetchOrderDetail();
            if (onOrderCancelled) onOrderCancelled(); // Refresh list
        } catch (error) {
            console.error('Lỗi khi cập nhật trạng thái:', error);
            message.error('Có lỗi xảy ra khi cập nhật trạng thái!');
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Hàm định dạng số tiền theo định dạng Việt Nam
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    // Hàm định dạng ngày giờ
    const formatDateTime = (dateTime) => {
        if (!dateTime) return 'N/A';
        return dayjs(dateTime).format('DD/MM/YYYY HH:mm');
    };

    // Hàm trả về màu sắc tương ứng với trạng thái đơn hàng
    const getStatusColor = (status) => {
        const statusColors = {
            pending: 'orange',
            paid: 'green',
            cancelled: 'red',
        };
        return statusColors[status] || 'default';
    };

    // Hàm trả về văn bản hiển thị tương ứng với trạng thái đơn hàng
    const getStatusText = (status) => {
        const statusTexts = {
            pending: 'Chờ thanh toán',
            paid: 'Đã thanh toán',
            cancelled: 'Đã hủy',
        };
        return statusTexts[status] || status;
    };

    // Hàm xử lý khi ảnh bị lỗi tải
    const handleImageError = (e) => {
        e.target.style.display = 'none';
    };

    return (
        <Modal
            open={open}
            onCancel={onClose}
            title="Chi tiết đơn hàng"
            footer={null}
            width={900}
            destroyOnHidden
        >
            {loading ? (
                <div className="flex justify-center py-8">
                    <Spin size="large" />
                </div>
            ) : order ? (
                <div className="space-y-6">
                    {/* Thông tin cơ bản đơn hàng */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            <ShoppingCartOutlined className="text-blue-500" />
                            Thông tin đơn hàng
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Mã đơn hàng</p>
                                <p className="font-mono text-lg font-semibold text-blue-600">#{order.orderCode}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-2">Trạng thái</p>
                                <Select
                                    value={order.status}
                                    onChange={handleStatusChange}
                                    loading={updatingStatus}
                                    disabled={updatingStatus}
                                    className="w-full"
                                    options={[
                                        { value: 'pending', label: 'Chờ thanh toán' },
                                        { value: 'paid', label: 'Đã thanh toán' },
                                        { value: 'cancelled', label: 'Đã hủy' },
                                    ]}
                                />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Ngày đặt hàng</p>
                                <p className="font-medium">{formatDateTime(order.createdAt)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Tổng tiền</p>
                                <p className="font-semibold text-lg text-green-600">{formatCurrency(order.totalAmount)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Thông tin người dùng */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            <UserOutlined className="text-green-500" />
                            Thông tin người dùng
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Tên người dùng</p>
                                <p className="font-medium">{order.customerName}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Số điện thoại</p>
                                <p className="font-medium">{order.customerPhone}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm text-gray-500">Địa chỉ giao hàng</p>
                                <p className="font-medium">{order.shippingAddress}</p>
                            </div>
                        </div>
                    </div>

                    {/* Thông tin người đặt */}
                    {order.userFullName && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                <TeamOutlined className="text-purple-500" />
                                Thông tin người đặt
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">Tên người đặt</p>
                                    <p className="font-medium">{order.userFullName}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Email</p>
                                    <p className="font-medium">{order.userEmail}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">User ID</p>
                                    <p className="font-medium text-blue-500">#{order.userId}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Danh sách sản phẩm */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            <Package className="text-orange-500 w-5 h-5" />
                            Danh sách sản phẩm
                        </h3>
                        <div className="space-y-3">
                            {order.orderItems?.map((item) => (
                                <div key={item.id} className="bg-white p-4 rounded-lg border">
                                    <div className="flex items-start gap-4">
                                        {/* Hình ảnh sản phẩm */}
                                        <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                                            {item.productImage ? (
                                                <img
                                                    src={item.productImage}
                                                    alt={item.productTitle}
                                                    onError={handleImageError}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <Package className="text-2xl text-gray-400" />
                                            )}
                                        </div>

                                        {/* Thông tin sản phẩm */}
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium text-gray-900 mb-1 truncate" title={item.productTitle}>
                                                {item.productTitle}
                                            </h4>

                                            <div className="flex items-center gap-4 text-sm">
                                                <div className="flex items-center gap-1">
                                                    <span className="text-gray-500">Size:</span>
                                                    <Tag size="small" color="blue">{item.sizeName}</Tag>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <span className="text-gray-500">SL:</span>
                                                    <span className="font-medium">{item.quantity}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Giá tiền */}
                                        <div className="text-right">
                                            <p className="text-sm text-gray-500 mt-1">Thành tiền</p>
                                            <p className="font-semibold text-green-600">{formatCurrency(item.totalPrice)}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Tổng kết */}
                        <div className="border-t mt-4 pt-4">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-medium">Tổng cộng:</span>
                                <span className="text-xl font-bold text-green-600">
                                    {formatCurrency(order.totalAmount)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Ghi chú */}
                    {order.notes && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                <FileTextOutlined className="text-gray-500" />
                                Ghi chú
                            </h3>
                            <p className="text-gray-700">{order.notes}</p>
                        </div>
                    )}

                    {/* Hành động */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button onClick={onClose}>Đóng</Button>
                    </div>
                </div>
            ) : (
                <div className="text-center py-8">
                    <p className="text-gray-500">Không tìm thấy thông tin đơn hàng</p>
                </div>
            )}
        </Modal>
    );
};

export default OrderDetail;
