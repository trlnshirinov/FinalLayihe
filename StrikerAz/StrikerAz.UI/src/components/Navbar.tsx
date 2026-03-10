import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/agent';
import { Bell, Users, User, LogOut, Shield } from 'lucide-react';

const Navbar = () => {
    const { user, logout, unreadCount } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const isActive = (path: string) => location.pathname.startsWith(path);

    const handleLogout = async () => {
        const refreshToken = localStorage.getItem('refreshToken') ?? '';
        try { await authApi.logout(refreshToken); } catch { /* ignore */ }
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                <span className="ball-icon">⚽</span>
                <span>StrikerAz</span>
            </div>

            <div className="navbar-links">
                <button
                    className={`nav-link${location.pathname === '/' ? ' active' : ''}`}
                    onClick={() => navigate('/')}
                >
                    Ana Səhifə
                </button>
                <button
                    className={`nav-link${isActive('/teams') ? ' active' : ''}`}
                    onClick={() => navigate('/teams')}
                >
                    <Users size={16} />
                    Komandalar
                </button>

                <button
                    className={`nav-link${isActive('/my-team') ? ' active' : ''}`}
                    onClick={() => navigate('/my-team')}
                >
                    <Shield size={16} />
                    Komandam
                </button>

                <button
                    className={`nav-link${isActive('/notifications') ? ' active' : ''}`}
                    onClick={() => navigate('/notifications')}
                    style={{ position: 'relative' }}
                >
                    <Bell size={16} />
                    Bildirişlər
                    {unreadCount > 0 && (
                        <span style={{
                            position: 'absolute',
                            top: 2, right: 2,
                            background: '#ef4444',
                            color: '#fff',
                            borderRadius: '50%',
                            width: 18, height: 18,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.65rem', fontWeight: 700,
                            lineHeight: 1, minWidth: 18,
                        }}>
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                    )}
                </button>

                <button
                    className={`nav-link${isActive('/profile') ? ' active' : ''}`}
                    onClick={() => navigate('/profile')}
                >
                    <User size={16} />
                    Profil
                </button>

                {user?.role === 'Admin' && (
                    <button
                        className={`nav-link${isActive('/admin') ? ' active' : ''}`}
                        onClick={() => navigate('/admin')}
                        style={{ color: '#ecfdf5', background: 'var(--primary-color)', padding: '6px 16px', borderRadius: '4px', marginLeft: '8px' }}
                    >
                        Admin Panel
                    </button>
                )}

                <button className="logout-btn" onClick={handleLogout}>
                    <LogOut size={16} />
                    Çıxış
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
