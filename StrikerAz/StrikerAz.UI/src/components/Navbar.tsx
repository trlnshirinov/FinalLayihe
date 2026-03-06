import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/agent';
import { Bell, Users, User, LogOut, Zap } from 'lucide-react';

const Navbar = () => {
    const { logout } = useAuth();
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
            <div className="navbar-brand" onClick={() => navigate('/teams')} style={{ cursor: 'pointer' }}>
                <span className="ball-icon">⚽</span>
                <span>StrikerAz</span>
            </div>

            <div className="navbar-links">
                <button
                    className={`nav-link${isActive('/teams') ? ' active' : ''}`}
                    onClick={() => navigate('/teams')}
                >
                    <Users size={16} />
                    Komandalar
                </button>

                <button
                    className={`nav-link${isActive('/notifications') ? ' active' : ''}`}
                    onClick={() => navigate('/notifications')}
                >
                    <Bell size={16} />
                    Bildirişlər
                </button>

                <button
                    className={`nav-link${isActive('/profile') ? ' active' : ''}`}
                    onClick={() => navigate('/profile')}
                >
                    <User size={16} />
                    Profil
                </button>

                <button className="logout-btn" onClick={handleLogout}>
                    <LogOut size={16} />
                    Çıxış
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
