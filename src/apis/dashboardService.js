import axios from "../axios";

export const getDashboardSummary = async () => {
    return await axios.get("/api/dashboard/summary");
};

export const getRevenueStatistics = async (start, end, groupBy = 'day') => {
    return await axios.get("/api/dashboard/revenue", {
        params: { start, end, groupBy }
    });
};

export const getUserProductStatistics = async (start, end, groupBy = 'month') => {
    return await axios.get("/api/dashboard/product-stats", {
        params: { start, end, groupBy }
    });
};
