import { useEffect, useRef } from 'react';

// Hook to detect click outside of an element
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

// Hook for debounced value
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

// Hook for pagination
export const usePagination = (initialPage = 1, initialPageSize = 10) => {
    const [page, setPage] = useState(initialPage);
    const [pageSize, setPageSize] = useState(initialPageSize);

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
