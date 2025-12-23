import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

// Pages
import Login from '../pages/Login';
import NotFound from '../pages/NotFound';
import Home from '../pages/Home';
import Dashboard from '../pages/Dashboard';
import ProductManagement from '../pages/ProductManagement';
import UserManagement from '../pages/UserManagement';
import OrderManagement from '../pages/OrderManagement';
import PaymentManagement from '../pages/PaymentManagement';
import ActionManagement from '../pages/ActionManagement';
import CreateProduct from '../pages/CreateProduct';
import UpdateProduct from '../pages/UpdateProduct';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuthStore();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const AppRouter = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
                path="/home"
                element={
                    <ProtectedRoute>
                        <Home />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="user" element={<UserManagement />} />
                <Route path="product" element={<ProductManagement />} />
                <Route path="create-product" element={<CreateProduct />} />
                <Route path="update-product/:id" element={<UpdateProduct />} />
                <Route path="order" element={<OrderManagement />} />
                <Route path="payment" element={<PaymentManagement />} />
                <Route path="action" element={<ActionManagement />} />
            </Route>

            {/* Redirects */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default AppRouter;
