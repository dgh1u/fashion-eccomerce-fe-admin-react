import React, { useState, useEffect } from 'react';
import { Spin } from 'antd';
import { ShoppingCart, Package, Users, Box } from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { getDashboardSummary, getRevenueStatistics } from '../apis/dashboardService';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalInventory: 0,
        totalProducts: 0,
        totalOrders: 0,
    });
    const [revenueData, setRevenueData] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Hàm tải dữ liệu thống kê và doanh thu cho dashboard
    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Get summary first
            const summaryResponse = await getDashboardSummary();
            console.log('Dashboard response:', summaryResponse);

            // The backend returns the data directly (not wrapped in .data)
            if (summaryResponse) {
                // Try multiple possible field names from backend
                const totalOrders = summaryResponse.totalOrders
                    || summaryResponse.totalOrder
                    || summaryResponse.orderCount
                    || 0;

                const totalInventory = summaryResponse.totalInventory
                    || summaryResponse.totalStock
                    || summaryResponse.inventoryCount
                    || 0;

                setStats({
                    totalUsers: summaryResponse.totalUsers || 0,
                    totalInventory: totalInventory,
                    totalProducts: summaryResponse.totalProducts || 0,
                    totalOrders: totalOrders,
                });

                console.log('Parsed stats:', {
                    totalUsers: summaryResponse.totalUsers || 0,
                    totalInventory: totalInventory,
                    totalProducts: summaryResponse.totalProducts || 0,
                    totalOrders: totalOrders,
                });
            }

            // Try to get revenue data, but don't fail if it errors
            try {
                const revenueResponse = await getRevenueStatistics(null, null, 'month');
                console.log('Revenue response:', revenueResponse);
                if (revenueResponse && Array.isArray(revenueResponse)) {
                    setRevenueData(revenueResponse);
                }
            } catch (revenueError) {
                console.error('Failed to fetch revenue data:', revenueError);
                // Set empty revenue data on error
                setRevenueData([]);
            }

        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Hàm định dạng số tiền theo định dạng Việt Nam
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('vi-VN').format(value);
    };

    // Chart configurations
    const statsChartData = {
        labels: ['Người dùng', 'Đơn hàng', 'Sản phẩm', 'Tồn kho'],
        datasets: [
            {
                label: 'Thống kê tổng quan',
                data: [stats.totalUsers, stats.totalOrders, stats.totalProducts, stats.totalInventory],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.6)',
                    'rgba(34, 197, 94, 0.6)',
                    'rgba(168, 85, 247, 0.6)',
                    'rgba(249, 115, 22, 0.6)',
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(34, 197, 94, 1)',
                    'rgba(168, 85, 247, 1)',
                    'rgba(249, 115, 22, 1)',
                ],
                borderWidth: 2,
            },
        ],
    };

    const revenueChartData = {
        labels: revenueData.map(item => item.groupKey || item.period || ''),
        datasets: [
            {
                label: 'Doanh thu (VNĐ)',
                data: revenueData.map(item => item.totalRevenue || 0),
                fill: true,
                backgroundColor: 'rgba(249, 115, 22, 0.2)',
                borderColor: 'rgba(249, 115, 22, 1)',
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                yAxisID: 'y',
            },
            {
                label: 'Số giao dịch',
                data: revenueData.map(item => item.transactionCount || 0),
                fill: true,
                backgroundColor: 'rgba(34, 197, 94, 0.2)',
                borderColor: 'rgba(34, 197, 94, 1)',
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                yAxisID: 'y1',
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
            },
        },
    };

    const revenueChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        plugins: {
            legend: {
                position: 'bottom',
            },
        },
        scales: {
            y: {
                type: 'linear',
                display: true,
                position: 'left',
                title: {
                    display: true,
                    text: 'Doanh thu (VNĐ)',
                },
                ticks: {
                    callback: function (value) {
                        return new Intl.NumberFormat('vi-VN').format(value);
                    }
                }
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                title: {
                    display: true,
                    text: 'Số giao dịch',
                },
                grid: {
                    drawOnChartArea: false,
                },
                ticks: {
                    stepSize: 1,
                    callback: function (value) {
                        return Math.floor(value);
                    }
                }
            },
        },
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Spin size="large" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Người dùng</h3>
                            <p className="text-3xl font-bold mt-2 text-blue-600">{stats.totalUsers}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="text-blue-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Đơn hàng</h3>
                            <p className="text-3xl font-bold mt-2 text-green-600">{stats.totalOrders}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <ShoppingCart className="text-green-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Sản phẩm</h3>
                            <p className="text-3xl font-bold mt-2 text-purple-600">{stats.totalProducts}</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                            <Package className="text-purple-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Tồn kho</h3>
                            <p className="text-3xl font-bold mt-2 text-orange-600">
                                {stats.totalInventory}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                            <Box className="text-orange-600" size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Stats Overview Chart */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Tổng quan hệ thống</h2>
                    <div className="h-80">
                        <Doughnut data={statsChartData} options={chartOptions} />
                    </div>
                </div>

                {/* Revenue Trend Chart */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Biểu đồ doanh thu & giao dịch</h2>
                    <div className="h-80">
                        {revenueData.length > 0 ? (
                            <Line data={revenueChartData} options={revenueChartOptions} />
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-400">
                                Chưa có dữ liệu
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
