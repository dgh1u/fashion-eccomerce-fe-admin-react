import { useEffect, useRef } from 'react';

// Hook phát hiện click bên ngoài một phần tử để đóng dropdown hoặc modal
export const useClickOutside = (handler) => {
    const ref = useRef();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (ref.current && !ref.current.contains(event.target)) {
                handler();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [handler]);

    return ref;
};

// Hook tạo giá trị debounce để giảm số lần gọi hàm khi người dùng nhập liệu
export const useDebounce = (value, delay = 500) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

// Hook quản lý phân trang với các chức năng thay đổi trang và kích thước trang
export const usePagination = (initialPage = 1, initialPageSize = 10) => {
    const [page, setPage] = useState(initialPage);
    const [pageSize, setPageSize] = useState(initialPageSize);

    // Hàm xử lý thay đổi trang và kích thước trang
    const handlePageChange = (newPage, newPageSize) => {
        setPage(newPage);
        if (newPageSize && newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setPage(1); // Reset to first page when page size changes
        }
    };

    return {
        page,
        pageSize,
        handlePageChange,
        setPage,
        setPageSize,
    };
};
