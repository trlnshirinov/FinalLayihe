import { useState, useEffect, useRef } from 'react';
import { profileApi } from '../api/agent';
import { useAuth } from '../context/AuthContext';
import type { UserProfile, UpdateProfileRequest } from '../types';
import { Save, Edit2, Upload } from 'lucide-react';
import Select from 'react-select';

const POSITIONS = ['Qapıçı', 'Müdafiəçi', 'Yarımmüdafiəçi', 'Hücumçu', 'Qanad'];
const LOCATIONS = ['Səbail', 'Xətai', 'Nərimanov', 'Nəsimi', 'Yasamal', 'Binəqədi', 'Nizami', 'Sabunçu', 'Xəzər', 'Suraxanı', 'Qaradağ', 'Abşeron', 'Xırdalan', 'Sumqayıt'];

const positionOptions = POSITIONS.map(p => ({ value: p, label: p }));
const locationOptions = LOCATIONS.map(l => ({ value: l, label: l }));

const customSelectStyles = {
    control: (provided: any, state: any) => ({
        ...provided,
        backgroundColor: '#1E293B', // Tünd arka plan (Dark space)
        borderColor: state.isFocused ? '#39FF14' : '#334155',
        boxShadow: state.isFocused ? '0 0 0 1px #39FF14' : 'none',
        '&:hover': {
            borderColor: '#39FF14'
        }
    }),
    menu: (provided: any) => ({
        ...provided,
        backgroundColor: '#1E293B',
        zIndex: 9999
    }),
    option: (provided: any, state: any) => ({
        ...provided,
        backgroundColor: state.isFocused ? '#2C3A4F' : '#1E293B',
        color: '#39FF14', // Neon yaşıl
        cursor: 'pointer',
        '&:active': {
            backgroundColor: '#162032'
        }
    }),
    multiValue: (provided: any) => ({
        ...provided,
        backgroundColor: '#2C3A4F',
    }),
    multiValueLabel: (provided: any) => ({
        ...provided,
        color: '#39FF14',
    }),
    multiValueRemove: (provided: any) => ({
        ...provided,
        color: '#39FF14',
        ':hover': {
            backgroundColor: 'rgba(239, 68, 68, 0.2)', // Light red tint for delete
            color: '#ef4444',
        },
    }),
    singleValue: (provided: any) => ({
        ...provided,
        color: '#39FF14',
    }),
    placeholder: (provided: any) => ({
        ...provided,
        color: '#94A3B8' // Slate 400
    }),
    input: (provided: any) => ({
        ...provided,
        color: '#39FF14' // Typing text color
    })
};

const ProfilePage = () => {
    const { setUser } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState<UpdateProfileRequest>({
        fullName: '', mobileNumber: '', age: 0, position: '', playablePositions: '', playableLocations: ''
    });

    // For Multi-Select UI state
    const [selectedPositions, setSelectedPositions] = useState<{ value: string, label: string }[]>([]);
    const [selectedLocations, setSelectedLocations] = useState<{ value: string, label: string }[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        profileApi.getMe()
            .then(res => {
                const data = res.data;
                setProfile(data);

                // Parse the comma-separated or JSON strings (assuming comma-separated for simplicity based on prompt)
                const parsedPositions = data.playablePositions ? data.playablePositions.split(',') : (data.position ? [data.position] : []);
                const parsedLocations = data.playableLocations ? data.playableLocations.split(',') : [];

                setSelectedPositions(parsedPositions.map(p => ({ value: p.trim(), label: p.trim() })));
                setSelectedLocations(parsedLocations.map(l => ({ value: l.trim(), label: l.trim() })));

                setForm({
                    fullName: data.fullName,
                    mobileNumber: data.mobileNumber ?? '',
                    age: data.age ?? 0,
                    position: data.position ?? '',
                    playablePositions: data.playablePositions ?? '',
                    playableLocations: data.playableLocations ?? ''
                });
                setUser(data);
            })
            .catch(() => setError('Profil yüklənmədi.'))
            .finally(() => setLoading(false));
    }, [setUser]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: name === 'age' ? Number(value) : value }));
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingAvatar(true);
        setError('');
        try {
            const res = await profileApi.uploadImage(file);
            setProfile(prev => prev ? { ...prev, profilePictureUrl: res.data.imageUrl } : null);
            setSuccess('Profil şəkli yeniləndi.');
            // Refresh user context to have the latest image everywhere
            if (profile) setUser({ ...profile, profilePictureUrl: res.data.imageUrl });
        } catch (err: any) {
            setError(err.response?.data?.message || 'Şəkil yüklənərkən xəta baş verdi.');
        } finally {
            setUploadingAvatar(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError('');
        setSuccess('');

        const stringPositions = selectedPositions.map(p => p.value).join(',');
        const stringLocations = selectedLocations.map(l => l.value).join(',');

        // Use primary position as the first selected one, or fallback
        const primaryPosition = selectedPositions.length > 0 ? selectedPositions[0].value : form.position;

        const updatedForm = {
            ...form,
            position: primaryPosition,
            playablePositions: stringPositions,
            playableLocations: stringLocations
        };

        try {
            const res = await profileApi.updateMe(updatedForm);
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
                    <div className="profile-header" style={{ position: 'relative' }}>
                        <div
                            className="profile-avatar"
                            style={{
                                backgroundImage: profile.profilePictureUrl ? `url(https://localhost:7091${profile.profilePictureUrl})` : 'none',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                cursor: 'pointer',
                                position: 'relative'
                            }}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {!profile.profilePictureUrl && profile.fullName.charAt(0)}
                            <div className="avatar-upload-overlay" style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: 'rgba(0,0,0,0.5)',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '50%',
                                opacity: 0,
                                transition: 'opacity 0.2s'
                            }}>
                                <Upload size={16} />
                            </div>
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept="image/*"
                            onChange={handlePhotoUpload}
                        />

                        <div>
                            <div className="profile-name">{profile.fullName} {uploadingAvatar && <span style={{ fontSize: 12, color: 'var(--primary-color)' }}>Yüklənir...</span>}</div>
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

                {/* Add basic hover styles for avatar overlay dynamically */}
                <style>{`
                    .profile-avatar:hover .avatar-upload-overlay { opacity: 1 !important; }
                `}</style>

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
                                <label className="form-label">Oynaya bildiyi mövqelər</label>
                                <Select
                                    isMulti
                                    options={positionOptions}
                                    value={selectedPositions}
                                    onChange={(newValue) => setSelectedPositions(newValue as any)}
                                    placeholder="Mövqe seçin..."
                                    styles={customSelectStyles}
                                />
                            </div>
                        </div>
                        <div className="form-row" style={{ gridTemplateColumns: '1fr' }}>
                            <div className="form-group">
                                <label className="form-label">Oynaya biləcəyi ərazilər / Məkanlar</label>
                                <Select
                                    isMulti
                                    options={locationOptions}
                                    value={selectedLocations}
                                    onChange={(newValue) => setSelectedLocations(newValue as any)}
                                    placeholder="Ərazi seçin..."
                                    styles={customSelectStyles}
                                />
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
                            { label: 'Oynaya bildiyi mövqelər', value: profile?.playablePositions ? profile.playablePositions.split(',').join(', ') : (profile?.position || '—') },
                            { label: 'Oynaya biləcəyi ərazilər', value: profile?.playableLocations ? profile.playableLocations.split(',').join(', ') : '—' },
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
