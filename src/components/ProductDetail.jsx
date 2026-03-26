import React, { useState, useEffect } from 'react';
import { Modal, Tag, message } from 'antd';
import { ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { getDetailProduct, hideProduct } from '../apis/productService';
import { getImageByProduct } from '../apis/imageService';

const ProductDetail = ({ open, onClose, productId, onProductUpdated }) => {
    const [productDetail, setProductDetail] = useState(null);
    const [galleryImages, setGalleryImages] = useState([]);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isTogglingVisibility, setIsTogglingVisibility] = useState(false);

    useEffect(() => {
        if (open && productId) {
            fetchProductDetail();
        }
    }, [open, productId]);

    // Hàm tải chi tiết sản phẩm và hình ảnh từ API
    const fetchProductDetail = async () => {
        setLoading(true);
        try {
            console.log('Fetching product detail for ID:', productId);
            const res = await getDetailProduct(productId);
            console.log('Product detail response:', res);
            if (res.data) {
                console.log('Product data:', res.data);
                setProductDetail(res.data);
                // Fetch images
                const imgRes = await getImageByProduct(productId);
                console.log('Images response:', imgRes);
                console.log('Images data:', imgRes.data);
                console.log('Images array:', Array.isArray(imgRes.data));

                // Handle different response structures
                let images = [];
                if (Array.isArray(imgRes.data)) {
                    images = imgRes.data;
                } else if (Array.isArray(imgRes)) {
                    images = imgRes;
                } else if (imgRes.data?.data && Array.isArray(imgRes.data.data)) {
                    images = imgRes.data.data;
                }

                console.log('Final images array:', images);
                if (images.length > 0) {
                    setGalleryImages(images);
                    setCurrentImageIndex(0);
                } else {
                    setGalleryImages([]);
                }
            } else {
                console.log('No data in response');
            }
        } catch (error) {
            message.error('Lỗi khi tải chi tiết sản phẩm');
            console.error('Error fetching product detail:', error);
        } finally {
            setLoading(false);
        }
    };

    // Hàm xử lý ẩn/hiện sản phẩm
    const handleToggleVisibility = async () => {
        setIsTogglingVisibility(true);
        try {
            await hideProduct(productId);
            message.success(`${productDetail.del ? 'Hiển thị' : 'Ẩn'} sản phẩm thành công`);
            await fetchProductDetail();
            if (onProductUpdated) {
                onProductUpdated();
            }
        } catch (error) {
            message.error('Lỗi khi thay đổi trạng thái sản phẩm');
            console.error(error);
        } finally {
            setIsTogglingVisibility(false);
        }
    };

    // Hàm chuyển sang ảnh trước trong gallery
    const prevImage = () => {
        if (galleryImages.length > 0) {
            setCurrentImageIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
        }
    };

    // Hàm chuyển sang ảnh tiếp theo trong gallery
    const nextImage = () => {
        if (galleryImages.length > 0) {
            setCurrentImageIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
        }
    };

    // Hàm trả về màu sắc tương ứng với loại sản phẩm
    const getClassColor = (firstClass) => {
        switch (firstClass) {
            case 'QUAN_AO':
                return 'text-blue-600';
            case 'TUI_XACH':
                return 'text-green-600';
            case 'PHU_KIEN':
                return 'text-purple-600';
            default:
                return 'text-gray-600';
        }
    };

    // Hàm trả về tên hiển thị tương ứng với loại sản phẩm
    const getClassDisplay = (firstClass) => {
        switch (firstClass) {
            case 'QUAN_AO':
                return 'Quần áo';
            case 'TUI_XACH':
                return 'Túi xách';
            case 'PHU_KIEN':
                return 'Phụ kiện';
            default:
                return firstClass;
        }
    };

    // Hàm trả về tên hiển thị giới tính
    const getGenderDisplay = (gender) => {
        if (gender === true) return 'Nam';
        if (gender === false) return 'Nữ';
        return 'Không xác định';
    };

    // Hàm định dạng số tiền theo định dạng Việt Nam
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(value);
    };

    // Hàm định dạng ngày giờ
    const formatDateTime = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const totalInventory = productDetail?.inventories?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            width={800}
            centered
        >
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="animate-spin w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full mb-4"></div>
                    <p className="text-gray-600 text-lg">Đang tải thông tin sản phẩm...</p>
                </div>
            ) : !productDetail ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="text-6xl mb-4">❌</div>
                    <p className="text-gray-600 text-lg">Không tìm thấy thông tin sản phẩm</p>
                    <button
                        onClick={onClose}
                        className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                        Đóng
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Gradient Header */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-2xl p-6 mb-6 -mt-6 -mx-6">
                        <div className="flex items-center justify-center gap-4">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center shadow-lg">
                                <Eye className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-4xl font-bold text-white">Chi tiết sản phẩm</h1>
                        </div>
                    </div>

                    {/* 📋 Hình thức */}
                    <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                                <span className="text-2xl">📋</span>
                            </div>
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Hình thức</h2>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Loại hình <span className="text-red-500">*</span></label>
                            <div className="px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50">
                                <span className={`font-bold ${getClassColor(productDetail.criteriaDTO?.firstClass)}`}>
                                    {getClassDisplay(productDetail.criteriaDTO?.firstClass)}
                                </span>
                            </div>
                        </div>

                        {/* Phân loại */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Phân loại</label>
                            <div className="px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50">
                                <span className="font-bold">{productDetail.criteriaDTO?.secondClass || 'N/A'}</span>
                            </div>
                        </div>


                        {/* Hiển thị */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Hiển thị</label>
                            <div className="px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50">
                                <Tag color={productDetail.del ? 'red' : 'green'} className="font-bold">
                                    {productDetail.del ? 'Đã ẩn' : 'Đang hiển thị'}
                                </Tag>
                            </div>
                        </div>
                    </div>

                    {/* 🖼️ Hình ảnh */}
                    <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                                <span className="text-2xl">🖼️</span>
                            </div>
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Hình ảnh</h2>
                        </div>

                        {galleryImages.length > 0 ? (
                            <>
                                <div className="relative w-full h-96 bg-black text-white flex items-center justify-center mb-4 rounded-2xl overflow-hidden shadow-2xl">
                                    <button
                                        className="absolute left-0 px-4 py-2 text-3xl hover:bg-gray-800/80 rounded-l-2xl transition-colors z-10"
                                        onClick={prevImage}
                                        disabled={galleryImages.length === 0}
                                    >
                                        <ChevronLeft size={32} />
                                    </button>

                                    <img
                                        src={galleryImages[currentImageIndex]}
                                        alt="gallery image"
                                        className="max-w-full max-h-full object-contain"
                                    />

                                    <button
                                        className="absolute right-0 px-4 py-2 text-3xl hover:bg-gray-800/80 rounded-r-2xl transition-colors z-10"
                                        onClick={nextImage}
                                        disabled={galleryImages.length === 0}
                                    >
                                        <ChevronRight size={32} />
                                    </button>
                                </div>

                                {/* Thumbnails */}
                                <div className="flex space-x-2 overflow-x-auto mb-6 items-center justify-center pb-2">
                                    {galleryImages.map((img, index) => (
                                        <div
                                            key={index}
                                            onClick={() => setCurrentImageIndex(index)}
                                            className={`cursor-pointer flex-shrink-0 w-20 h-20 border-2 rounded-xl overflow-hidden transition-all hover:scale-105 ${currentImageIndex === index ? 'border-indigo-500 ring-2 ring-indigo-300 shadow-lg' : 'border-gray-300'
                                                }`}
                                        >
                                            <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl">
                                <div className="text-lg font-medium">Không có hình ảnh</div>
                            </div>
                        )}
                    </div>

                    {/* 📝 Thông tin mô tả */}
                    <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                                <span className="text-2xl">📝</span>
                            </div>
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Thông tin mô tả</h2>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Tiêu đề</label>
                            <div className="px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50">
                                <span>{productDetail.title}</span>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Giá</label>
                            <div className="px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50">
                                <span className="font-bold text-red-600 text-lg">{formatCurrency(productDetail.criteriaDTO?.price || productDetail.price)}</span>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Mô tả</label>
                            <div className="px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 min-h-[100px]">
                                <span className="whitespace-pre-wrap">{productDetail.content || productDetail.description}</span>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Ngày tạo</label>
                            <div className="px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50">
                                <span>{formatDateTime(productDetail.createAt)}</span>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Người đăng</label>
                            <div className="px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50">
                                <span>{productDetail.userDTO?.fullName || 'N/A'} ({productDetail.userDTO?.email || 'N/A'})</span>
                            </div>
                        </div>
                    </div>

                    {/* 📦 Số lượng size tồn kho */}
                    <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                                <span className="text-2xl">📦</span>
                            </div>
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Số lượng size tồn kho</h2>
                        </div>

                        {productDetail.inventories && productDetail.inventories.length > 0 ? (
                            <>
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                                    {productDetail.inventories.map((inventory, idx) => (
                                        <div
                                            key={inventory.id || idx}
                                            className="flex flex-col items-center p-3 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 hover:border-indigo-300 hover:shadow-md transition-all"
                                        >
                                            <div className="text-sm font-semibold text-indigo-800 mb-1">
                                                Size {inventory.sizeDTO?.name || inventory.size?.name || 'N/A'}
                                            </div>
                                            <div className="text-lg font-bold text-indigo-600">
                                                {inventory.quantity || 0}
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1">
                                                {inventory.quantity > 0 ? 'Còn hàng' : 'Hết hàng'}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold text-gray-700">Tổng tồn kho:</span>
                                        <span className="font-bold text-lg text-green-600">
                                            {totalInventory} sản phẩm
                                        </span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl">
                                <div className="text-lg font-medium">Không có thông tin tồn kho size</div>
                                <div className="text-sm mt-1">Sản phẩm có thể không phải là quần áo hoặc chưa có dữ liệu tồn kho</div>
                            </div>
                        )}
                    </div>

                    {/* Toggle visibility button */}
                    <div className="flex justify-center">
                        <button
                            onClick={handleToggleVisibility}
                            disabled={isTogglingVisibility}
                            className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed min-w-[250px] justify-center ${productDetail.del
                                ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-green-300 disabled:to-emerald-300'
                                : 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 disabled:from-orange-300 disabled:to-red-300'
                                }`}
                        >
                            {!isTogglingVisibility ? (
                                productDetail.del ? <Eye size={20} /> : <EyeOff size={20} />
                            ) : (
                                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                            )}
                            {isTogglingVisibility ? 'Đang xử lý...' : (productDetail.del ? 'Hiển thị sản phẩm' : 'Ẩn sản phẩm')}
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    );
};

export default ProductDetail;
