import { useState, useEffect } from 'react';
import { profileApi } from '../api/agent';
import { useAuth } from '../context/AuthContext';
import type { UserProfile, UpdateProfileRequest } from '../types';
import { Save, Edit2 } from 'lucide-react';

const POSITIONS = ['Qapıçı', 'Müdafiəçi', 'Yarımmüdafiəçi', 'Hücumçu', 'Qanad'];

const ProfilePage = () => {
    const { setUser } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState<UpdateProfileRequest>({ fullName: '', mobileNumber: '', age: 0, position: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        profileApi.getMe()
            .then(res => {
                setProfile(res.data);
                setForm({
                    fullName: res.data.fullName,
                    mobileNumber: res.data.mobileNumber ?? '',
                    age: res.data.age ?? 0,
                    position: res.data.position ?? '',
                });
                setUser(res.data);
            })
            .catch(() => setError('Profil yüklənmədi.'))
            .finally(() => setLoading(false));
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: name === 'age' ? Number(value) : value }));
    };

    const handleSave = async () => {
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            const res = await profileApi.updateMe(form);
            setProfile(res.data);
            setUser(res.data);
            setEditing(false);
            setSuccess('Profil uğurla yeniləndi!');
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Yeniləmə uğursuz oldu.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="page-content">
            <div className="loading-wrapper"><div className="spinner" /><span>Profil yüklənir...</span></div>
        </div>
    );

    return (
        <div className="page-content">
            <div className="page-header" style={{ marginBottom: 24 }}>
                <div>
                    <h1 className="page-title">Profilim</h1>
                    <p className="page-subtitle">Şəxsi məlumatlarınızı idarə edin</p>
                </div>
            </div>

            <div className="profile-card">
                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                {profile && (
                    <div className="profile-header">
                        <div className="profile-avatar">{profile.fullName.charAt(0)}</div>
                        <div>
                            <div className="profile-name">{profile.fullName}</div>
                            <div className="profile-id">@{profile.strikerAzId}</div>
                            <div className="profile-email">{profile.email}</div>
                        </div>
                        <button
                            className="btn btn-ghost btn-sm"
                            style={{ marginLeft: 'auto' }}
                            onClick={() => setEditing(!editing)}
                        >
                            <Edit2 size={14} /> {editing ? 'Ləğv et' : 'Redaktə'}
                        </button>
                    </div>
                )}

                {editing ? (
                    <div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Ad Soyad</label>
                                <input className="form-input" name="fullName" value={form.fullName} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Mobil nömrə</label>
                                <input className="form-input" name="mobileNumber" placeholder="+994 XX XXX XX XX" value={form.mobileNumber} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Yaş</label>
                                <input className="form-input" type="number" name="age" min={10} max={60} value={form.age} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Mövqe</label>
                                <select className="form-select" name="position" value={form.position} onChange={handleChange}>
                                    <option value="">Seçin</option>
                                    {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                        </div>
                        <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={handleSave} disabled={saving}>
                            <Save size={15} />
                            {saving ? 'Saxlanılır...' : 'Saxla'}
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 32px' }}>
                        {[
                            { label: 'Ad Soyad', value: profile?.fullName },
                            { label: 'E-poçt', value: profile?.email },
                            { label: 'Mobil', value: profile?.mobileNumber || '—' },
                            { label: 'Yaş', value: profile?.age ?? '—' },
                            { label: 'Mövqe', value: profile?.position || '—' },
                        ].map(item => (
                            <div key={item.label}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{item.label}</div>
                                <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 500 }}>{item.value}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfilePage;
