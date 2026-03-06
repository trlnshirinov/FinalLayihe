import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/agent';
import type { RegisterRequest } from '../types';
import { UserPlus } from 'lucide-react';

const POSITIONS = ['Qapıçı', 'Müdafiəçi', 'Yarımmüdafiəçi', 'Hücumçu', 'Qanad'];

const RegisterPage = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState<RegisterRequest>({
        fullName: '',
        email: '',
        password: '',
        position: '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            await authApi.register(form);
            setSuccess('Qeydiyyat uğurlu oldu! İndi daxil ola bilərsiniz.');
            setTimeout(() => navigate('/login'), 1800);
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Qeydiyyat uğursuz oldu.');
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
                    <p>Komandana qoşul, gücünü göstər</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Ad Soyad</label>
                        <input
                            className="form-input"
                            type="text"
                            name="fullName"
                            placeholder="Əli Hüseynov"
                            value={form.fullName}
                            onChange={handleChange}
                            required
                        />
                    </div>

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
                            placeholder="Ən azı 6 simvol"
                            value={form.password}
                            onChange={handleChange}
                            required
                            minLength={6}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Mövqe (istəyə bağlı)</label>
                        <select
                            className="form-select"
                            name="position"
                            value={form.position}
                            onChange={handleChange}
                        >
                            <option value="">Mövqe seç</option>
                            {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>

                    <button className="btn btn-primary" type="submit" disabled={loading}>
                        <UserPlus size={16} />
                        {loading ? 'Qeydiyyat olunur...' : 'Qeydiyyatdan keç'}
                    </button>
                </form>

                <div className="auth-footer">
                    Artıq hesabın var?{' '}
                    <a onClick={() => navigate('/login')}>Daxil ol</a>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
