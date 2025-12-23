import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Wallet,
    Users,
    ChartPie,
    Activity,
    Package,
    PackagePlus,
    ShoppingCart,
    Store
} from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();

    const menuItems = [
        { label: 'Dashboard', path: '/home/dashboard', Icon: ChartPie },
        { label: 'Người dùng', path: '/home/user', Icon: Users },
        { label: 'Giao dịch', path: '/home/payment', Icon: Wallet },
        { label: 'Đơn hàng', path: '/home/order', Icon: ShoppingCart },
        { label: 'Đăng sản phẩm', path: '/home/create-product', Icon: PackagePlus },
        { label: 'Sản phẩm', path: '/home/product', Icon: Package },

    ];

    return (
        <div className="flex flex-col h-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
            {/* Logo Section */}
            <div className="flex items-center justify-center h-28 mt-4 mb-6">
                <div className="logo-text-footer">
                    <div className="host-footer">28.Host</div>
                </div>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 px-3  space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    const Icon = item.Icon;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`
                                group relative flex items-center px-4 py-3 rounded-xl transition-all duration-200
                                ${isActive
                                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/30'
                                    : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                                }
                            `}
                        >
                            {/* Active Indicator */}
                            {isActive && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full" />
                            )}

                            {/* Icon */}
                            <div className={`
                                flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200
                                ${isActive
                                    ? 'bg-white/20'
                                    : 'bg-slate-800/50 group-hover:bg-slate-700/50'
                                }
                            `}>
                                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                            </div>

                            {/* Label */}
                            <span className={`ml-3 font-medium ${isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                                {item.label}
                            </span>

                            {/* Hover Effect */}
                            {!isActive && (
                                <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-700/50">
                <div className="flex items-center space-x-2 text-slate-400 text-xs">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span>System Online</span>
                </div>
            </div>

            <style jsx>{`
                @import url('https://fonts.googleapis.com/css2?family=Kaushan+Script&display=swap');

                .logo-text-footer {
                    font-family: "Kaushan Script", cursive;
                    line-height: 1;
                    text-align: center;
                }

                .host-footer {
                    font-size: 2.2em;
                    font-weight: 700;
                    letter-spacing: 1px;
                    color: #ffffff;
                    text-shadow: 0 0 20px rgba(59, 130, 246, 0.5);
                }
            `}</style>
        </div>
    );
};

export default Sidebar;
