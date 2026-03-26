import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Input, Select, Button, Tag, message, Modal } from 'antd';
import { SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { getListProduct, deleteProduct } from '../apis/productService';
import ProductDetail from '../components/ProductDetail';

const { Option } = Select;

const ProductManagement = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [selectedFirstClass, setSelectedFirstClass] = useState(null);
    const [selectedDel, setSelectedDel] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 6,
        total: 0,
        showTotal: (total) => `Tổng cộng: ${total} bản ghi`,
    });
    const [showProductDetailPopup, setShowProductDetailPopup] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState(null);

    const columns = [
        { title: 'STT', key: 'stt', render: (_, __, index) => index + 1 + pagination.pageSize * (pagination.current - 1) },
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: 'Tiêu đề', dataIndex: 'title', key: 'title' },
        {
            title: 'Loại hình',
            key: 'firstClass',
            render: (record) => {
                const firstClass = record.criteriaDTO?.firstClass;
                const colorMap = {
                    QUAN_AO: 'green',
                    TUI_XACH: 'blue',
                    PHU_KIEN: 'orange',
                };
                const labelMap = {
                    QUAN_AO: 'Quần áo',
                    TUI_XACH: 'Túi xách',
                    PHU_KIEN: 'Phụ kiện',
                };
                return (
                    <Tag color={colorMap[firstClass] || 'default'}>
                        {labelMap[firstClass] || 'Không xác định'}
                    </Tag>
                );
            },
        },
        {
            title: 'Phân loại',
            key: 'secondClass',
            render: (record) => record.criteriaDTO?.secondClass || '',
        },
        {
            title: 'Ngày tạo',
            key: 'createAt',
            render: (record) => record.createAt ? record.createAt.replace('T', ' ') : 'Không có dữ liệu',
        },
        {
            title: 'Người đăng',
            key: 'user',
            render: (record) => record.userDTO?.fullName || 'Không có thông tin',
        },
        {
            title: 'Hiển thị',
            key: 'del',
            render: (record) => (
                <Tag color={record.del ? 'red' : 'green'}>
                    {record.del ? 'Bị ẩn' : 'Hiển thị'}
                </Tag>
            ),
        },
        {
            title: 'Hành động',
            key: 'action',
            width: 240,
            render: (record) => (
                <div className="flex gap-2">
                    <button
                        onClick={() => viewProduct(record)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                        <EyeOutlined />
                        Xem
                    </button>
                    <button
                        onClick={() => editProduct(record)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                        <EditOutlined />
                        Sửa
                    </button>
                    <button
                        onClick={() => confirmDelete(record)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                        <DeleteOutlined />
                        Xóa
                    </button>
                </div>
            ),
        },
    ];

    // Hàm tải danh sách sản phẩm từ API với bộ lọc
    const fetchProducts = async () => {
        setLoading(true);
        try {
            const params = {
                start: Math.max(pagination.current - 1, 0),
                limit: pagination.pageSize,
                keywords: searchText.trim(),
            };

            if (selectedUserId) params.userId = selectedUserId;
            if (selectedDel) params.del = selectedDel;
            if (selectedFirstClass) params.firstClass = selectedFirstClass;

            const res = await getListProduct(params);

            if (res.data && res.data.items) {
                setProducts(res.data.items);
                setPagination((prev) => ({ ...prev, total: res.data.total || 0 }));
            } else {
                throw new Error('Dữ liệu API không hợp lệ');
            }
        } catch (error) {
            console.error('Lỗi API:', error);
            message.error(`Lỗi tải danh sách bài viết: ${error.message}`);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchProducts();
    }, [pagination.current, pagination.pageSize, selectedFirstClass, selectedDel]);

    // Hàm xử lý khi thay đổi trang hoặc số lượng hiển thị
    const handleTableChange = (paginationObj) => {
        setPagination({
            ...pagination,
            current: Math.max(paginationObj.current, 1),
            pageSize: paginationObj.pageSize,
        });
    };

    // Hàm xử lý khi tìm kiếm sản phẩm
    const handleSearch = () => {
        setPagination({ ...pagination, current: 1 });
        fetchProducts();
    };

    // Hàm xử lý khi thay đổi bộ lọc
    const handleFilterChange = () => {
        setPagination({ ...pagination, current: 1 });
        fetchProducts();
    };

    // Hàm xử lý xem chi tiết sản phẩm
    const viewProduct = (record) => {
        setSelectedProductId(record.id);
        setShowProductDetailPopup(true);
    };

    // Hàm xử lý sau khi sản phẩm được cập nhật để tải lại danh sách
    const handleProductUpdated = () => {
        fetchProducts();
    };

    // Hàm xử lý chuyển đến trang chỉnh sửa sản phẩm
    const editProduct = (record) => {
        navigate(`/home/update-product/${record.id}`);
    };

    // Hàm hiển thị xác nhận và xóa sản phẩm
    const confirmDelete = (record) => {
        Modal.confirm({
            title: 'Xóa bài viết',
            content: 'Bạn có chắc chắn muốn xóa bài viết này?',
            okText: 'Xóa',
            cancelText: 'Hủy',
            async onOk() {
                try {
                    await deleteProduct(record.id);
                    message.success('Xóa bài viết thành công');
                    fetchProducts();
                } catch (error) {
                    message.error('Xóa bài viết thất bại');
                }
            },
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-8 pt-16">
            <ProductDetail
                open={showProductDetailPopup}
                onClose={() => setShowProductDetailPopup(false)}
                productId={selectedProductId}
                onProductUpdated={handleProductUpdated}
            />

            {/* Filters Card */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-6 border border-white/50 mb-8">
                <div className="flex gap-4 flex-wrap">
                    <Input
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onPressEnter={handleSearch}
                        placeholder="Tìm kiếm sản phẩm..."
                        className="rounded-xl border-2 border-emerald-200 focus:border-emerald-500 hover:border-emerald-300 transition-all"
                        style={{ width: 320, height: 46 }}
                        allowClear
                        prefix={<SearchOutlined className="text-emerald-500 text-lg" />}
                    />

                    <Select
                        value={selectedFirstClass}
                        onChange={(value) => {
                            setSelectedFirstClass(value);
                            setPagination({ ...pagination, current: 1 });
                        }}
                        placeholder="Loại sản phẩm"
                        style={{ width: 180 }}
                        size="large"
                        allowClear
                    >
                        <Option value={null}>Tất cả loại</Option>
                        <Option value="QUAN_AO">👕 Quần áo</Option>
                        <Option value="TUI_XACH">👜 Túi xách</Option>
                        <Option value="PHU_KIEN">💍 Phụ kiện</Option>
                    </Select>

                    <Select
                        value={selectedDel}
                        onChange={(value) => {
                            setSelectedDel(value);
                            setPagination({ ...pagination, current: 1 });
                        }}
                        placeholder="Trạng thái"
                        style={{ width: 160 }}
                        size="large"
                        allowClear
                    >
                        <Option value={null}>Tất cả</Option>
                        <Option value="false">👁️ Hiển thị</Option>
                        <Option value="true">🚫 Bị ẩn</Option>
                    </Select>

                    <Input
                        value={selectedUserId}
                        onChange={(e) => {
                            setSelectedUserId(e.target.value);
                            handleFilterChange();
                        }}
                        placeholder="User ID..."
                        className="rounded-xl border-2 border-emerald-200"
                        style={{ width: 130, height: 46 }}
                        allowClear
                        prefix={<SearchOutlined className="text-emerald-500" />}
                    />
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-white/50">
                <Table
                    columns={columns}
                    dataSource={products}
                    loading={loading}
                    pagination={{
                        ...pagination,
                        className: 'm-6',
                        showSizeChanger: true,
                        showTotal: (total) => (
                            <span className="text-gray-600 font-medium">
                                Tổng cộng <span className="text-emerald-600 font-bold">{total}</span> sản phẩm
                            </span>
                        ),
                    }}
                    rowKey="id"
                    onChange={handleTableChange}
                    className="product-management-table"
                    rowClassName={(record, index) =>
                        index % 2 === 0 ? 'bg-emerald-50/30' : 'bg-white'
                    }
                />
            </div>

            <style>{`
                .product-management-table .ant-table-thead > tr > th {
                    background: linear-gradient(135deg, #10b981 0%, #0d9488 100%) !important;
                    color: white !important;
                    font-weight: 600 !important;
                    font-size: 14px !important;
                    padding: 18px 16px !important;
                    border: none !important;
                }
                .product-management-table .ant-table-tbody > tr:hover > td {
                    background: linear-gradient(to right, #f0fdf4, #ccfbf1) !important;
                }
                .product-management-table .ant-table-tbody > tr > td {
                    padding: 16px !important;
                    border-bottom: 1px solid #d1fae5 !important;
                }
                .product-management-table .ant-pagination-item-active {
                    background: linear-gradient(135deg, #10b981 0%, #0d9488 100%) !important;
                    border-color: #10b981 !important;
                }
                .product-management-table .ant-pagination-item-active a {
                    color: white !important;
                }
            `}</style>
        </div >
    );
};

export default ProductManagement;
