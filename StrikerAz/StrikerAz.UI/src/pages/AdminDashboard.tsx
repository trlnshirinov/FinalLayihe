import { useState, useEffect } from 'react';
import { adminApi } from '../api/agent';
import type { UserAdminResponse, CarouselItemResponse, ReportResponse } from '../types';
import { Users, Image, Trash2, Edit2, CheckCircle2, XCircle, ShieldAlert, Shield, User } from 'lucide-react';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState<'users' | 'carousel' | 'reports'>('users');
    const [users, setUsers] = useState<UserAdminResponse[]>([]);
    const [carousels, setCarousels] = useState<CarouselItemResponse[]>([]);
    const [reports, setReports] = useState<ReportResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Carousel form state
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState({ title: '', description: '', orderIndex: 0 });
    const [imageFile, setImageFile] = useState<File | null>(null);

    // Report resolve state
    const [resolvingId, setResolvingId] = useState<string | null>(null);
    const [adminReply, setAdminReply] = useState('');
    const [banReportedUser, setBanReportedUser] = useState(false);

    useEffect(() => {
        if (activeTab === 'users') fetchUsers();
        else if (activeTab === 'carousel') fetchCarousels();
        else if (activeTab === 'reports') fetchReports();
    }, [activeTab]);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const res = await adminApi.getUsers();
            setUsers(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchCarousels = async () => {
        setIsLoading(true);
        try {
            const { carouselApi } = await import('../api/agent');
            const res = await carouselApi.getAll();
            setCarousels(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchReports = async () => {
        setIsLoading(true);
        try {
            const res = await adminApi.getReports();
            setReports(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBanToggle = async (id: string, role: string) => {
        if (role === 'Admin') return alert('Adminləri ban etmək olmaz');
        try {
            const res = await adminApi.toggleBan(id);
            setUsers(users.map(u => u.id === id ? { ...u, isBanned: res.data.isBanned } : u));
        } catch (error) {
            console.error(error);
        }
    };

    const handleRoleToggle = async (id: string) => {
        if (!confirm('İstifadəçinin rolunu dəyişmək istədiyinizə əminsiniz?')) return;
        try {
            const res = await adminApi.toggleAdmin(id);
            setUsers(users.map(u => u.id === id ? { ...u, role: res.data.role } : u));
        } catch (error: any) {
            alert(error?.response?.data?.message || 'Rol dəyişdirilə bilmədi');
        }
    };

    const handleDeleteCarousel = async (id: string) => {
        if (!confirm('Əminsiniz?')) return;
        try {
            await adminApi.deleteCarousel(id);
            setCarousels(carousels.filter(c => c.id !== id));
        } catch (error) {
            console.error(error);
        }
    };

    const handleCarouselSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const data = new FormData();
        data.append('Title', formData.title);
        data.append('Description', formData.description);
        data.append('OrderIndex', formData.orderIndex.toString());
        if (imageFile) data.append('Image', imageFile);

        try {
            setIsLoading(true);
            if (editId) {
                await adminApi.updateCarousel(editId, data);
            } else {
                await adminApi.createCarousel(data);
            }
            setIsFormOpen(false);
            setEditId(null);
            setFormData({ title: '', description: '', orderIndex: 0 });
            setImageFile(null);
            fetchCarousels();
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const openEditForm = (c: CarouselItemResponse) => {
        setEditId(c.id);
        setFormData({ title: c.title, description: c.description || '', orderIndex: c.orderIndex });
        setIsFormOpen(true);
    };

    const handleResolveReport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!resolvingId) return;
        try {
            await adminApi.resolveReport(resolvingId, { adminReply, banReportedUser });
            alert('Şikayət həll edildi!');
            setResolvingId(null);
            setAdminReply('');
            setBanReportedUser(false);
            fetchReports(); // refresh lists
        } catch (error: any) {
            alert(error?.response?.data?.message || 'Xəta baş verdi');
        }
    };

    return (
        <div style={{ padding: '0 24px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                <button
                    onClick={() => setActiveTab('users')}
                    style={{
                        padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px',
                        background: activeTab === 'users' ? 'var(--primary-color)' : 'transparent',
                        color: activeTab === 'users' ? '#fff' : 'var(--text-muted)',
                        border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 500
                    }}
                >
                    <Users size={18} /> İstifadəçilər
                </button>
                <button
                    onClick={() => setActiveTab('carousel')}
                    style={{
                        padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px',
                        background: activeTab === 'carousel' ? 'var(--primary-color)' : 'transparent',
                        color: activeTab === 'carousel' ? '#fff' : 'var(--text-muted)',
                        border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 500
                    }}
                >
                    <Image size={18} /> Karusel
                </button>
                <button
                    onClick={() => setActiveTab('reports')}
                    style={{
                        padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px',
                        background: activeTab === 'reports' ? 'var(--primary-color)' : 'transparent',
                        color: activeTab === 'reports' ? '#fff' : 'var(--text-muted)',
                        border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 500
                    }}
                >
                    <ShieldAlert size={18} /> Şikayətlər
                    {reports.filter(r => r.status === 'Pending').length > 0 && (
                        <span style={{
                            background: '#ef4444', color: 'white', fontSize: '0.7rem',
                            padding: '2px 6px', borderRadius: '10px', marginLeft: '4px'
                        }}>
                            {reports.filter(r => r.status === 'Pending').length}
                        </span>
                    )}
                </button>
            </div>

            {isLoading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Yüklənir...</div>
            ) : activeTab === 'users' ? (
                <div style={{ overflowX: 'auto', background: 'var(--card-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '16px', color: 'var(--text-muted)' }}>ID</th>
                                <th style={{ padding: '16px', color: 'var(--text-muted)' }}>Ad Soyad</th>
                                <th style={{ padding: '16px', color: 'var(--text-muted)' }}>Email</th>
                                <th style={{ padding: '16px', color: 'var(--text-muted)' }}>Rol</th>
                                <th style={{ padding: '16px', color: 'var(--text-muted)' }}>Status</th>
                                <th style={{ padding: '16px', textAlign: 'right', color: 'var(--text-muted)' }}>Əməliyyat</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u: UserAdminResponse) => (
                                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', opacity: u.isBanned ? 0.7 : 1 }}>
                                    <td style={{ padding: '16px' }}>{u.strikerAzId}</td>
                                    <td style={{ padding: '16px', fontWeight: 500 }}>{u.fullName}</td>
                                    <td style={{ padding: '16px' }}>{u.email}</td>
                                    <td style={{ padding: '16px' }}>
                                        <span style={{
                                            padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem',
                                            background: u.role === 'Admin' ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-secondary)',
                                            color: u.role === 'Admin' ? 'var(--primary-color)' : 'var(--text-secondary)'
                                        }}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        {u.isBanned ?
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444' }}><XCircle size={14} /> Banlı</span> :
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--primary-color)' }}><CheckCircle2 size={14} /> Aktiv</span>
                                        }
                                    </td>
                                    <td style={{ padding: '16px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button
                                            onClick={() => handleRoleToggle(u.id)}
                                            className="btn btn-sm"
                                            style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                                            title="Rolu dəyiş"
                                        >
                                            <Shield size={14} />
                                        </button>

                                        {u.role !== 'Admin' && (
                                            <button
                                                onClick={() => handleBanToggle(u.id, u.role)}
                                                className="btn btn-sm"
                                                style={{ background: u.isBanned ? 'var(--bg-secondary)' : '#fee2e2', color: u.isBanned ? 'var(--text-primary)' : '#dc2626' }}
                                            >
                                                {u.isBanned ? 'Banı Aç' : 'Ban Et'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : activeTab === 'carousel' ? (
                <div style={{ background: 'var(--card-bg)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Karusel Elementləri</h2>
                        <button
                            className="btn btn-primary"
                            onClick={() => { setEditId(null); setFormData({ title: '', description: '', orderIndex: 0 }); setIsFormOpen(true); }}
                        >
                            Yenisini Əlavə Et
                        </button>
                    </div>

                    {isFormOpen && (
                        <form onSubmit={handleCarouselSubmit} style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div className="form-group">
                                <label>Başlıq</label>
                                <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="input" placeholder="Başlıq daxil edin" />
                            </div>
                            <div className="form-group">
                                <label>Açıqlama</label>
                                <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="input" placeholder="Məlumat daxil edin"></textarea>
                            </div>
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Sıralama (Order Index)</label>
                                    <input type="number" required value={formData.orderIndex} onChange={e => setFormData({ ...formData, orderIndex: Number(e.target.value) })} className="input" />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Şəkil {editId && '(Dəyişmək istəmirsinizsə boş buraxın)'}</label>
                                    <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="input" required={!editId} style={{ paddingTop: '8px' }} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setIsFormOpen(false)}>Ləğv Et</button>
                                <button type="submit" className="btn btn-primary">Yadda Saxla</button>
                            </div>
                        </form>
                    )}

                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '16px', color: 'var(--text-muted)' }}>Şəkil</th>
                                <th style={{ padding: '16px', color: 'var(--text-muted)' }}>Başlıq</th>
                                <th style={{ padding: '16px', color: 'var(--text-muted)' }}>Sıralama</th>
                                <th style={{ padding: '16px', textAlign: 'right', color: 'var(--text-muted)' }}>Əməliyyat</th>
                            </tr>
                        </thead>
                        <tbody>
                            {carousels.map(c => (
                                <tr key={c.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '16px' }}>
                                        <img src={`https://localhost:7091${c.imageUrl}`} alt={c.title} style={{ height: '48px', width: '80px', objectFit: 'cover', borderRadius: '4px' }} />
                                    </td>
                                    <td style={{ padding: '16px', fontWeight: 500 }}>{c.title}</td>
                                    <td style={{ padding: '16px' }}>{c.orderIndex}</td>
                                    <td style={{ padding: '16px', textAlign: 'right' }}>
                                        <button onClick={() => openEditForm(c)} className="btn btn-sm" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', marginRight: '8px' }}>
                                            <Edit2 size={14} />
                                        </button>
                                        <button onClick={() => handleDeleteCarousel(c.id)} className="btn btn-sm" style={{ background: '#fee2e2', color: '#dc2626' }}>
                                            <Trash2 size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {carousels.length === 0 && (
                                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>Hələ ki, karusel yoxdur</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div style={{ background: 'var(--card-bg)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0, marginBottom: '16px' }}>Şikayətlər</h2>

                    {resolvingId && (
                        <div style={{
                            background: 'var(--card-bg)', border: '1px solid var(--primary-color)',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)', padding: '24px',
                            borderRadius: '12px', marginBottom: '32px', position: 'relative'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--primary-color)' }}>
                                <ShieldAlert size={22} />
                                <h3 style={{ fontSize: '1.1rem', margin: 0, fontWeight: 600 }}>Şikayəti Həll Et</h3>
                            </div>
                            <form onSubmit={handleResolveReport} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div className="form-group" style={{ margin: 0 }}>
                                    <label style={{ fontWeight: 500, marginBottom: '8px', display: 'block' }}>Şikayətçiyə Cavab (Bildiriş gedəcək)</label>
                                    <textarea
                                        className="input"
                                        value={adminReply}
                                        onChange={e => setAdminReply(e.target.value)}
                                        placeholder="Məs: Şikayətiniz araşdırıldı, zəruri tədbirlər görüldü. Təşəkkür edirik..."
                                        rows={3}
                                        required
                                        style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', resize: 'vertical', color: '#fff' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                    <input
                                        type="checkbox"
                                        id="banReported"
                                        checked={banReportedUser}
                                        onChange={e => setBanReportedUser(e.target.checked)}
                                        style={{ width: '16px', height: '16px', accentColor: '#dc2626', cursor: 'pointer' }}
                                    />
                                    <label htmlFor="banReported" style={{ color: '#dc2626', fontWeight: 600, cursor: 'pointer', margin: 0, fontSize: '0.9rem' }}>Eyni zamanda şikayət olunan istifadəçini ban et (Qadağan et)</label>
                                </div>
                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                                    <button type="button" className="btn btn-secondary" onClick={() => { setResolvingId(null); setAdminReply(''); setBanReportedUser(false); }} style={{ padding: '10px 20px' }}>Ləğv Et</button>
                                    <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)' }}>Təsdiqlə və Həll Et</button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {reports.map(r => (
                            <div key={r.id} style={{
                                border: r.status === 'Resolved' ? '1px solid var(--border-color)' : '1px solid rgba(245, 158, 11, 0.3)',
                                borderRadius: '12px', padding: '20px',
                                background: r.status === 'Resolved' ? 'var(--bg-card)' : 'rgba(245, 158, 11, 0.02)',
                                boxShadow: r.status === 'Pending' ? '0 4px 12px rgba(0,0,0,0.03)' : 'none',
                                opacity: r.status === 'Resolved' ? 0.8 : 1, transition: 'all 0.2s'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', background: r.status === 'Resolved' ? 'var(--bg-secondary)' : 'rgba(245, 158, 11, 0.1)', padding: '6px 12px', borderRadius: '20px' }}>
                                        {r.status === 'Resolved' ? <CheckCircle2 size={16} color="var(--text-muted)" /> : <ShieldAlert size={16} color="#f59e0b" />}
                                        <span style={{ fontWeight: 600, fontSize: '0.85rem', color: r.status === 'Resolved' ? 'var(--text-muted)' : '#d97706' }}>
                                            {r.status === 'Resolved' ? 'Həll Edilib' : 'Baxış Gözləyir'}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500 }}>
                                            {new Date(r.createdAt).toLocaleString('az-AZ')}
                                        </span>
                                        {r.status === 'Pending' && resolvingId !== r.id && (
                                            <button
                                                onClick={() => { setResolvingId(r.id); window.scrollTo({ top: 300, behavior: 'smooth' }); }}
                                                className="btn btn-sm"
                                                style={{ background: 'var(--primary-color)', color: 'white', fontWeight: 600, padding: '6px 16px', borderRadius: '8px' }}
                                            >
                                                Cavabla & Həll Et
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', marginBottom: '16px', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Şikayətçi</span>
                                        <strong style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>{r.reporterName}</strong>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Kimi/Nəyi şikayət edib:</span>
                                        {r.reportedUserName ?
                                            <strong style={{ color: '#dc2626', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '4px' }}><User size={14} /> İstf: {r.reportedUserName}</strong> :
                                            r.reportedTeamName ?
                                                <strong style={{ color: '#dc2626', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={14} /> Komanda: {r.reportedTeamName}</strong> :
                                                <span style={{ color: 'var(--text-muted)' }}>Məlum deyil</span>
                                        }
                                    </div>
                                </div>

                                <div style={{ padding: '0 4px' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Şikayətin Mövzusu / Səbəbi</span>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.6, fontSize: '0.95rem' }}>{r.reason}</p>
                                </div>

                                {r.adminReply && (
                                    <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', borderLeft: '4px solid #10b981' }}>
                                        <span style={{ color: '#059669', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Adminin Cavabı</span>
                                        <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.5, fontSize: '0.9rem' }}>{r.adminReply}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                        {reports.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Heç bir şikayət tapılmadı.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
