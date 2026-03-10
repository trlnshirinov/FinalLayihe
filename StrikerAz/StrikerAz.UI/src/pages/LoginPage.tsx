import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../api/agent';
import { useAuth } from '../context/AuthContext';
import type { LoginRequest } from '../types';
import { LogIn } from 'lucide-react';

const LoginPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { login } = useAuth();
    const [form, setForm] = useState<LoginRequest>({ email: '', password: '' });
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (searchParams.get('verified') === 'true') {
            setSuccessMsg('Email ünvanınız uğurla təsdiqləndi! İndi daxil ola bilərsiniz.');
        }
        const urlError = searchParams.get('error');
        if (urlError) {
            setError(decodeURIComponent(urlError));
        }
    }, [searchParams]);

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

                {successMsg && <div className="alert alert-success" style={{ backgroundColor: '#d4edda', color: '#155724', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>{successMsg}</div>}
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
