import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/agent';
import { useAuth } from '../context/AuthContext';
import type { LoginRequest } from '../types';
import { LogIn } from 'lucide-react';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState<LoginRequest>({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await authApi.login(form);
            login(res.data);
            navigate('/teams');
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Giriş uğursuz oldu. Yenidən cəhd edin.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <span className="auth-logo-icon">⚽</span>
                    <h1>StrikerAz</h1>
                    <p>Futbol komandanı tap, ozunu göstər</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">E-poçt</label>
                        <input
                            className="form-input"
                            type="email"
                            name="email"
                            placeholder="email@example.com"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Şifrə</label>
                        <input
                            className="form-input"
                            type="password"
                            name="password"
                            placeholder="••••••••"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button className="btn btn-primary" type="submit" disabled={loading}>
                        <LogIn size={16} />
                        {loading ? 'Daxil olunur...' : 'Daxil ol'}
                    </button>
                </form>

                <div className="auth-footer">
                    Hesabın yoxdur?{' '}
                    <a onClick={() => navigate('/register')}>Qeydiyyat</a>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
