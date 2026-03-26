import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { message } from 'antd';
import { getAllSizes } from '../apis/sizeService';

const SizeInventoryForm = forwardRef(({ value = {}, onChange, onValidate }, ref) => {
    const [sizes, setSizes] = useState([]);
    const [inventoryData, setInventoryData] = useState({});
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    // Computed values
    const totalQuantity = Object.values(inventoryData).reduce((sum, qty) => sum + (Number(qty) || 0), 0);
    const availableSizes = Object.values(inventoryData).filter((qty) => Number(qty) > 0).length;
    const isValid = totalQuantity > 0 && Object.keys(errors).length === 0;

    // Load sizes on mount
    useEffect(() => {
        const loadSizes = async () => {
            try {
                setLoading(true);
                const response = await getAllSizes();
                if (response.success) {
                    setSizes(response.data);
                    const initialData = {};
                    response.data.forEach((size) => {
                        initialData[size.id] = value[size.id] || 0;
                    });
                    setInventoryData(initialData);
                } else {
                    message.error('Không thể tải danh sách size');
                }
            } catch (error) {
                console.error('Error loading sizes:', error);
                message.error('Lỗi khi tải danh sách size');
            } finally {
                setLoading(false);
            }
        };
        loadSizes();
    }, []);

    // Update parent when inventory changes
    useEffect(() => {
        if (onChange) {
            onChange(inventoryData);
        }
    }, [inventoryData, onChange]);

    // Notify parent of validation status
    useEffect(() => {
        if (onValidate) {
            onValidate(isValid);
        }
    }, [isValid, onValidate]);

    // Hàm kiểm tra tính hợp lệ của số lượng tồn kho
    const validateQuantity = (sizeId, quantity) => {
        const newErrors = { ...errors };
        delete newErrors[sizeId];

        if (quantity < 0) {
            newErrors[sizeId] = 'Số lượng không được âm';
        } else if (quantity > 9999) {
            newErrors[sizeId] = 'Số lượng tối đa là 9999';
        }

        setErrors(newErrors);
    };

    // Hàm xử lý khi số lượng tồn kho thay đổi
    const handleQuantityChange = (sizeId, value) => {
        const quantity = Number(value) || 0;
        setInventoryData({ ...inventoryData, [sizeId]: quantity });
        validateQuantity(sizeId, quantity);
    };

    // Hàm trả về mô tả chi tiết của size
    const getSizeDescription = (sizeName) => {
        const descriptions = {
            S: 'Small',
            M: 'Medium',
            L: 'Large',
            XL: 'Extra Large',
            '2XL': '2X Large',
            '3XL': '3X Large',
        };
        return descriptions[sizeName] || sizeName;
    };

    useImperativeHandle(ref, () => ({
        validate: () => isValid,
        getData: () => inventoryData,
    }));

    if (loading) {
        return <div className="text-center py-4">Đang tải...</div>;
    }

    return (
        <div className="size-inventory-form">
            <div className="py-2 mb-4">
                <span className="font-bold text-base">Quản lý Size và Số lượng</span>
                <p className="text-sm text-gray-600 mt-1">Nhập số lượng tồn kho cho từng size. Để 0 nếu size đó không có sẵn.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {sizes.map((size) => (
                    <div key={size.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                            <label className="font-medium text-gray-700">Size {size.name}</label>
                            <span className="text-xs text-gray-500">{getSizeDescription(size.name)}</span>
                        </div>

                        <div className="relative">
                            <input
                                type="number"
                                value={inventoryData[size.id] || 0}
                                onChange={(e) => handleQuantityChange(size.id, e.target.value)}
                                min="0"
                                max="9999"
                                placeholder={`Số lượng size ${size.name}`}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">cái</div>
                        </div>

                        {errors[size.id] && <div className="text-red-500 text-xs mt-1">{errors[size.id]}</div>}
                    </div>
                ))}
            </div>

            {/* Tóm tắt */}
            <div className="mt-6 bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">Tóm tắt tồn kho:</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span className="text-gray-600">Tổng số lượng:</span>
                        <span className="font-medium ml-2">{totalQuantity} cái</span>
                    </div>
                    <div>
                        <span className="text-gray-600">Số size có hàng:</span>
                        <span className="font-medium ml-2">{availableSizes} sizes</span>
                    </div>
                    <div>
                        <span className="text-gray-600">Trạng thái:</span>
                        <span className={`font-medium ml-2 ${totalQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {totalQuantity > 0 ? 'Có hàng' : 'Hết hàng'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Lưu ý */}
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                            <path
                                fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h4 className="text-sm font-medium text-blue-800">Lưu ý quan trọng:</h4>
                        <ul className="mt-2 text-sm text-blue-700 list-disc list-inside space-y-1">
                            <li>Phải có ít nhất 1 size với số lượng &gt; 0</li>
                            <li>Số lượng tối đa cho mỗi size là 9999</li>
                            <li>Có thể cập nhật số lượng sau khi tạo sản phẩm</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
});

SizeInventoryForm.displayName = 'SizeInventoryForm';

export default SizeInventoryForm;
