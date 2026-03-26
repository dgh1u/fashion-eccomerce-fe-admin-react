import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Select, message, Modal } from 'antd';
import { FolderUp, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { createProduct } from '../apis/productService';
import { uploadMultipleImages } from '../apis/imageService';
import SizeInventoryForm from '../components/SizeInventoryForm';

const { Option } = Select;
const { confirm } = Modal;

const COLOR_LIST = [
    { id: 1, name: 'Đỏ' },
    { id: 2, name: 'Xanh' },
    { id: 3, name: 'Vàng' },
    { id: 4, name: 'Trắng' },
    { id: 5, name: 'Đen' },
];

const MATERIAL_LIST = [
    { id: 1, name: 'Cotton' },
    { id: 2, name: 'Polyester' },
    { id: 3, name: 'Nylon' },
    { id: 4, name: 'Jean' },
    { id: 5, name: 'Spandex' },
    { id: 6, name: 'Satin' },
];

export default function CreateProduct() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        criteria: {
            firstClass: 'QUAN_AO',
            secondClass: '',
            gender: null,
            price: '',
            originalPrice: '',
            color: '',
            material: '',
        },
    });
    const [uploadedImages, setUploadedImages] = useState([]);
    const [inventoryData, setInventoryData] = useState({});
    const [isInventoryValid, setIsInventoryValid] = useState(false);
    const sizeInventoryRef = useRef(null);

    // Hàm trả về danh sách tùy chọn phân loại cấp 2 dựa trên phân loại cấp 1
    const getSecondClassOptions = () => {
        switch (formData.criteria.firstClass) {
            case 'QUAN_AO':
                return ['Áo thun', 'Áo sơ mi', 'Áo kiểu', 'Áo khoác', 'Quần dài', 'Quần ngắn', 'Váy', 'Đồ lót', 'Đồ mặc nhà'];
            case 'TUI_XACH':
                return ['Ví', 'Túi xách', 'Balo', 'Vali'];
            case 'PHU_KIEN':
                return ['Nón&Mũ', 'Khăn Choàng', 'Tất', 'Găng tay'];
            default:
                return [];
        }
    };

    // Hàm trả về nhãn phân loại cấp 2 dựa trên phân loại cấp 1
    const getSecondClassLabel = () => {
        switch (formData.criteria.firstClass) {
            case 'QUAN_AO': return 'Loại quần áo';
            case 'TUI_XACH': return 'Loại túi xách';
            case 'PHU_KIEN': return 'Loại phụ kiện';
            default: return 'Phân loại';
        }
    };

    // Hàm trả về placeholder phân loại cấp 2 dựa trên phân loại cấp 1
    const getSecondClassPlaceholder = () => {
        switch (formData.criteria.firstClass) {
            case 'QUAN_AO': return 'Chọn loại quần áo';
            case 'TUI_XACH': return 'Chọn loại túi xách';
            case 'PHU_KIEN': return 'Chọn loại phụ kiện';
            default: return 'Chọn phân loại';
        }
    };

    // Hàm xử lý khi người dùng chọn nhiều file ảnh
    const handleMultipleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);

        if (uploadedImages.length + selectedFiles.length > 8) {
            message.error(`Bạn chỉ có thể tải lên tối đa 8 ảnh. Hiện tại đã có ${uploadedImages.length} ảnh.`);
            e.target.value = null;
            return;
        }

        for (const file of selectedFiles) {
            if (file.size > 10 * 1024 * 1024) {
                message.error(`File "${file.name}" vượt quá 10MB`);
                e.target.value = null;
                return;
            }
        }

        const newImages = selectedFiles.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
        }));

        setUploadedImages([...uploadedImages, ...newImages]);
        e.target.value = null;
    };

    // Hàm xóa một ảnh đã tải lên
    const removeUploadedImage = (index) => {
        if (uploadedImages[index]) {
            URL.revokeObjectURL(uploadedImages[index].preview);
            const newImages = [...uploadedImages];
            newImages.splice(index, 1);
            setUploadedImages(newImages);
        }
    };

    // Hàm di chuyển ảnh sang trái
    const moveImageLeft = (index) => {
        if (index > 0) {
            const newImages = [...uploadedImages];
            [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]];
            setUploadedImages(newImages);
        }
    };

    // Hàm di chuyển ảnh sang phải
    const moveImageRight = (index) => {
        if (index < uploadedImages.length - 1) {
            const newImages = [...uploadedImages];
            [newImages[index], newImages[index + 1]] = [newImages[index + 1], newImages[index]];
            setUploadedImages(newImages);
        }
    };

    // Hàm xử lý kiểm tra tính hợp lệ của dữ liệu tồn kho
    const handleInventoryValidation = (isValid) => {
        setIsInventoryValid(isValid);
    };

    // Hàm kiểm tra tính hợp lệ của biểu mẫu trước khi tạo sản phẩm
    const validateForm = () => {
        // Validate số lượng ảnh (2-8 ảnh)
        if (uploadedImages.length < 2) {
            message.error('Bạn phải tải lên ít nhất 2 ảnh');
            return false;
        }
        if (uploadedImages.length > 8) {
            message.error('Bạn chỉ được tải lên tối đa 8 ảnh');
            return false;
        }

        // Validate cho QUAN_AO
        if (formData.criteria.firstClass === 'QUAN_AO') {
            if (!isInventoryValid) {
                message.error('Vui lòng nhập số lượng tồn kho cho ít nhất 1 size');
                return false;
            }

            if (!formData.title.trim()) {
                message.error('Tiêu đề không được để trống');
                return false;
            }
            if (formData.title.trim().length < 10 || formData.title.trim().length > 50) {
                message.error('Tiêu đề phải từ 10 đến 50 ký tự');
                return false;
            }

            if (!formData.content.trim()) {
                message.error('Nội dung mô tả không được để trống');
                return false;
            }
            if (formData.content.trim().length < 50 || formData.content.trim().length > 500) {
                message.error('Nội dung mô tả phải từ 50 đến 500 ký tự');
                return false;
            }

            if (!formData.criteria.price) {
                message.error('Giá sản phẩm không được để trống');
                return false;
            }
            if (!formData.criteria.originalPrice) {
                message.error('Giá gốc không được để trống');
                return false;
            }
            if (!formData.criteria.secondClass) {
                message.error('Loại quần áo không được để trống');
                return false;
            }

            if (!formData.criteria.color) {
                message.error('Màu sắc không được để trống');
                return false;
            }
            if (!formData.criteria.material) {
                message.error('Chất liệu không được để trống');
                return false;
            }
        }

        // Validate cho các loại sản phẩm khác (TUI_XACH, PHU_KIEN)
        if (['TUI_XACH', 'PHU_KIEN'].includes(formData.criteria.firstClass)) {
            if (!formData.title.trim()) {
                message.error('Tiêu đề không được để trống');
                return false;
            }
            if (formData.title.trim().length < 10 || formData.title.trim().length > 50) {
                message.error('Tiêu đề phải từ 10 đến 50 ký tự');
                return false;
            }

            if (!formData.content.trim()) {
                message.error('Nội dung mô tả không được để trống');
                return false;
            }
            if (formData.content.trim().length < 50 || formData.content.trim().length > 500) {
                message.error('Nội dung mô tả phải từ 50 đến 500 ký tự');
                return false;
            }

            if (!formData.criteria.price) {
                message.error('Giá sản phẩm không được để trống');
                return false;
            }
            if (!formData.criteria.originalPrice) {
                message.error('Giá gốc không được để trống');
                return false;
            }
            if (!formData.criteria.secondClass) {
                message.error(`${getSecondClassLabel()} không được để trống`);
                return false;
            }
        }

        return true;
    };

    // Hàm xử lý tạo sản phẩm mới và tải lên hình ảnh
    const handleCreateProduct = () => {
        if (!validateForm()) return;

        confirm({
            title: 'Xác nhận đăng bài',
            content: 'Bạn có chắc chắn muốn đăng sản phẩm này không? ',
            async onOk() {
                setLoading(true);
                try {
                    const productData = {
                        ...formData,
                        inventory: inventoryData,
                    };

                    const { data: product } = await createProduct(productData);
                    const productId = product.id;

                    const imagesToUpload = uploadedImages.map((img) => img.file);
                    if (imagesToUpload.length > 0) {
                        await uploadMultipleImages(productId, imagesToUpload);
                    }

                    message.success('Đăng tin thành công!');
                    resetForm();
                    navigate('/home/product');
                } catch (error) {
                    const errorMessage = error.message;
                    if (errorMessage.includes('Số dư không đủ')) {
                        message.error('Không thể đăng bài: Số dư không đủ 2000 đồng. Vui lòng nạp thêm tiền để có thể Đăng tin!');
                    } else {
                        message.error('Đã có lỗi xảy ra');
                    }
                } finally {
                    setLoading(false);
                }
            },
            onCancel() {
                message.info('Đã hủy đăng tin');
            },
        });
    };

    // Hàm xóa hết dữ liệu trong biểu mẫu và đặt lại về trạng thái ban đầu
    const resetForm = () => {
        setFormData({
            title: '',
            content: '',
            criteria: {
                firstClass: 'QUAN_AO',
                secondClass: '',
                gender: null,
                price: '',
                originalPrice: '',
                color: '',
                material: '',
            },
        });
        uploadedImages.forEach((img) => URL.revokeObjectURL(img.preview));
        setUploadedImages([]);
        setInventoryData({});
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header with gradient */}
                <div className="bg-gradient-to-r from-teal-600 to-emerald-600 rounded-2xl shadow-2xl p-8 mb-6">
                    <div className="flex items-center justify-center gap-4">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-lg rounded-xl flex items-center justify-center">
                            <FolderUp className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold text-white">Đăng tải sản phẩm mới</h1>
                    </div>
                </div>

                {/* Phân loại */}
                <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">📦</span>
                        </div>
                        <h2 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">Phân loại sản phẩm</h2>
                    </div>

                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Loại hình <span className="text-red-500">*</span>
                    </label>
                    <Select
                        value={formData.criteria.firstClass}
                        onChange={(value) => {
                            setFormData({
                                ...formData,
                                criteria: { ...formData.criteria, firstClass: value, secondClass: '' },
                            });
                        }}
                        placeholder="Chọn loại hình"
                        className="w-full"
                        size="large"
                    >
                        <Option value="QUAN_AO">Quần áo</Option>
                        <Option value="TUI_XACH">Túi xách</Option>
                        <Option value="PHU_KIEN">Phụ kiện</Option>
                    </Select>

                    <div className="mt-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            {getSecondClassLabel()} <span className="text-red-500">*</span>
                        </label>
                        <Select
                            value={formData.criteria.secondClass}
                            onChange={(value) => setFormData({ ...formData, criteria: { ...formData.criteria, secondClass: value } })}
                            placeholder={getSecondClassPlaceholder()}
                            className="w-full"
                            size="large"
                        >
                            {getSecondClassOptions().map((option) => (
                                <Option key={option} value={option}>
                                    {option}
                                </Option>
                            ))}
                        </Select>
                    </div>


                </div>

                {/* Thông tin mô tả */}
                <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">📝</span>
                        </div>
                        <h2 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">Thông tin mô tả</h2>
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Tiêu đề <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Nhập tiêu đề sản phẩm"
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400 transition-all"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Nội dung mô tả <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            placeholder="Nhập mô tả chi tiết về sản phẩm"
                            rows="5"
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400 transition-all resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Giá (sau giảm) <span className="text-red-500">*</span>
                            </label>
                            <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-teal-400 focus-within:border-teal-400 transition-all">
                                <input
                                    type="number"
                                    value={formData.criteria.price}
                                    onChange={(e) =>
                                        setFormData({ ...formData, criteria: { ...formData.criteria, price: Number(e.target.value) } })
                                    }
                                    placeholder="1000000"
                                    className="w-full px-4 py-3 border-none outline-none"
                                />
                                <span className="px-4 py-3 bg-gray-50 border-l-2 border-gray-200 font-semibold text-gray-600">đ</span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Giá gốc <span className="text-red-500">*</span>
                            </label>
                            <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-teal-400 focus-within:border-teal-400 transition-all">
                                <input
                                    type="number"
                                    value={formData.criteria.originalPrice}
                                    onChange={(e) =>
                                        setFormData({ ...formData, criteria: { ...formData.criteria, originalPrice: Number(e.target.value) } })
                                    }
                                    placeholder="1500000"
                                    className="w-full px-4 py-3 border-none outline-none"
                                />
                                <span className="px-4 py-3 bg-gray-50 border-l-2 border-gray-200 font-semibold text-gray-600">đ</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Màu sắc <span className="text-red-500">*</span>
                            </label>
                            <Select
                                value={formData.criteria.color}
                                onChange={(value) => setFormData({ ...formData, criteria: { ...formData.criteria, color: value } })}
                                placeholder="Chọn màu sắc"
                                className="w-full"
                                size="large"
                            >
                                {COLOR_LIST.map((color) => (
                                    <Option key={color.id} value={color.name}>
                                        {color.name}
                                    </Option>
                                ))}
                            </Select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Chất liệu <span className="text-red-500">*</span>
                            </label>
                            <Select
                                value={formData.criteria.material}
                                onChange={(value) => setFormData({ ...formData, criteria: { ...formData.criteria, material: value } })}
                                placeholder="Chọn chất liệu"
                                className="w-full"
                                size="large"
                            >
                                {MATERIAL_LIST.map((material) => (
                                    <Option key={material.id} value={material.name}>
                                        {material.name}
                                    </Option>
                                ))}
                            </Select>
                        </div>
                    </div>
                </div>

                {/* Size và Inventory */}
                <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6">
                    <SizeInventoryForm
                        ref={sizeInventoryRef}
                        value={inventoryData}
                        onChange={setInventoryData}
                        onValidate={handleInventoryValidation}
                    />
                </div>

                {/* Hình ảnh */}
                <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">🖼️</span>
                        </div>
                        <h2 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">Hình ảnh sản phẩm</h2>
                    </div>

                    <div className="mb-6">
                        <div className="relative border-2 border-dashed border-teal-400 rounded-2xl h-56 flex flex-col justify-center items-center cursor-pointer hover:bg-teal-50/50 transition-all bg-gradient-to-br from-teal-50/30 to-emerald-50/30 group">
                            <div className="flex flex-col items-center">
                                <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg">
                                    <FolderUp className="w-10 h-10 text-white" />
                                </div>
                                <span className="text-gray-700 font-semibold text-lg">Tải ảnh từ thiết bị</span>
                                <span className="text-gray-500 text-sm mt-1">Kéo thả hoặc nhấp để chọn ảnh</span>
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleMultipleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                        </div>
                    </div>

                    <div className="mb-6 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl p-4 border border-teal-200">
                        <div className="text-sm text-gray-700 space-y-1">
                            <div className="flex items-center gap-2"><span className="text-teal-600 font-bold">•</span> Tải lên tối đa 8 ảnh trong một bài đăng</div>
                            <div className="flex items-center gap-2"><span className="text-teal-600 font-bold">•</span> Dung lượng ảnh tối đa 10MB</div>
                            <div className="flex items-center gap-2"><span className="text-teal-600 font-bold">•</span> Hình ảnh phải liên quan đến sản phẩm</div>
                            <div className="flex items-center gap-2"><span className="text-teal-600 font-bold">•</span> Không chèn văn bản, số điện thoại lên ảnh</div>
                        </div>
                    </div>

                    {uploadedImages.length > 0 && (
                        <>
                            <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                                <div className="flex items-center gap-2 text-sm text-gray-700">
                                    <ChevronLeft className="text-blue-600" size={18} />
                                    <ChevronRight className="text-blue-600" size={18} />
                                    <span className="font-semibold">Dùng nút mũi tên để sắp xếp - Ảnh đầu tiên sẽ là ảnh đại diện</span>
                                </div>
                            </div>
                            <div className="grid grid-cols-4 gap-3 mb-4">
                                {uploadedImages.map((img, index) => (
                                    <div key={index} className="relative group">
                                        <img src={img.preview} alt={`Preview ${index + 1}`} className="w-full h-32 object-cover rounded-xl shadow-md" />

                                        {/* Move Left Button */}
                                        {index > 0 && (
                                            <button
                                                onClick={() => moveImageLeft(index)}
                                                className="absolute top-1/2 left-1 -translate-y-1/2 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                                                title="Di chuyển sang trái"
                                            >
                                                <ChevronLeft size={16} />
                                            </button>
                                        )}

                                        {/* Move Right Button */}
                                        {index < uploadedImages.length - 1 && (
                                            <button
                                                onClick={() => moveImageRight(index)}
                                                className="absolute top-1/2 right-1 -translate-y-1/2 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                                                title="Di chuyển sang phải"
                                            >
                                                <ChevronRight size={16} />
                                            </button>
                                        )}

                                        {/* Delete Button */}
                                        <button
                                            onClick={() => removeUploadedImage(index)}
                                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                                            title="Xóa ảnh"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                        {/* Image Label */}
                                        {index === 0 ? (
                                            <div className="absolute bottom-2 left-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-xs px-2 py-1 rounded-lg font-semibold shadow-lg">
                                                Thumbnail
                                            </div>
                                        ) : (
                                            <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded-lg">
                                                Ảnh {index + 1}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    <div className="flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-teal-100 to-emerald-100 rounded-xl">
                        <span className="text-gray-700 font-semibold">Đã chọn: {uploadedImages.length}/8 ảnh</span>
                        {uploadedImages.length < 2 && <span className="text-red-600 font-bold">(Tối thiểu 2 ảnh)</span>}
                    </div>
                </div>

                {/* Submit Button */}
                <button
                    onClick={handleCreateProduct}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                            <span>Đang tạo sản phẩm...</span>
                        </>
                    ) : (
                        <>
                            <FolderUp size={24} />
                            <span>Đăng sản phẩm ngay</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
