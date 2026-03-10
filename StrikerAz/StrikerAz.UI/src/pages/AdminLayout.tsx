import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield } from 'lucide-react';

const AdminLayout = () => {
    const { user, isAuthenticated } = useAuth();

    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (user?.role !== 'Admin') return <Navigate to="/" replace />; // Role-based protection

    return (
        <div className="admin-layout" style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            <div className="admin-header" style={{
                background: 'var(--card-bg)', borderBottom: '1px solid var(--border-color)',
                padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px'
            }}>
                <Shield size={24} color="var(--primary-color)" />
                <h1 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>Admin Dashboard</h1>
            </div>
            <div className="admin-content" style={{ flex: 1, overflowY: 'auto', padding: '24px', background: 'var(--bg-primary)' }}>
                <Outlet />
            </div>
        </div>
    );
};

export default AdminLayout;
