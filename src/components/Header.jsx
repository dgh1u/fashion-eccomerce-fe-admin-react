import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import {
    LogOut,
    Home,
    Users,
    Wallet,
    ChartPie,
    Activity,
    ShoppingCart,
    PackagePlus,
    Package,
} from 'lucide-react';

const Header = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, avatar, logout } = useAuthStore();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const pageTitles = {
        '/home/dashboard': { title: 'Dashboard', subtitle: 'Tổng quan hệ thống', Icon: ChartPie, gradient: 'from-blue-500 to-cyan-500' },
        '/home/action': { title: 'Hoạt động', subtitle: 'Lịch sử hệ thống', Icon: Activity, gradient: 'from-purple-500 to-pink-500' },
        '/home/user': { title: 'Người dùng', subtitle: 'Quản lý tài khoản', Icon: Users, gradient: 'from-green-500 to-emerald-500' },
        '/home/payment': { title: 'Giao dịch', subtitle: 'Lịch sử thanh toán', Icon: Wallet, gradient: 'from-orange-500 to-amber-500' },
        '/home/order': { title: 'Đơn hàng', subtitle: 'Quản lý đơn hàng', Icon: ShoppingCart, gradient: 'from-rose-500 to-red-500' },
        '/home/create-product': { title: 'Đăng sản phẩm', subtitle: 'Tạo sản phẩm mới', Icon: PackagePlus, gradient: 'from-indigo-500 to-purple-500' },
        '/home/product': { title: 'Sản phẩm', subtitle: 'Danh sách sản phẩm', Icon: Package, gradient: 'from-teal-500 to-cyan-500' },
    };

    const currentPage = pageTitles[location.pathname] || { title: 'Trang chính', subtitle: '', Icon: Home, gradient: 'from-gray-500 to-slate-500' };
    const { title, subtitle, Icon, gradient } = currentPage;

    const handleLogout = async () => {
        try {
            await logout();
            setIsDropdownOpen(false);
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isDropdownOpen && !event.target.closest('.dropdown-container')) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [isDropdownOpen]);

    return (
        <header className="bg-white border-b border-gray-200 shadow-sm">
            <div className="flex justify-between items-center px-6 py-4">
                {/* Left Section - Page Title */}
                <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-800">{title}</h1>
                        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
                    </div>
                </div>

                {/* Right Section - Actions & User */}
                <div className="flex items-center gap-4">
                    {/* User Profile Dropdown */}
                    <div className="relative dropdown-container">
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-all duration-200"
                        >
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-gray-800">{user?.fullName || 'Người dùng'}</p>
                                <p className="text-xs text-gray-500">{user?.role?.name || 'Admin'}</p>
                            </div>
                            {avatar ? (
                                <img
                                    src={avatar}
                                    alt="Avatar"
                                    className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-200"
                                />
                            ) : (
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center ring-2 ring-gray-200">
                                    <span className="text-white font-semibold text-sm">
                                        {user?.fullName?.charAt(0)?.toUpperCase() || '?'}
                                    </span>
                                </div>
                            )}
                        </button>

                        {/* Dropdown Menu */}
                        {isDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden z-50">
                                {/* User Info Header */}
                                <div className="px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600">
                                    <p className="text-sm font-semibold text-white">{user?.fullName || 'Người dùng'}</p>
                                    <p className="text-xs text-blue-100">{user?.email || 'email@example.com'}</p>
                                </div>

                                {/* Menu Items */}
                                <div className="p-2">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-red-600 rounded-lg transition-all hover:bg-red-50 group"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center group-hover:bg-red-200 transition-colors">
                                            <LogOut className="w-4 h-4 text-red-600" />
                                        </div>
                                        <span className="font-medium">Đăng xuất</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
