import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { teamsApi } from '../api/agent';
import { useAuth } from '../context/AuthContext';
import type { TeamDetail, JoinRequestResponse } from '../types';
import { ArrowLeft, Users, User, CheckCircle, XCircle, Send, Trash2, Edit2 } from 'lucide-react';

const TeamDetailPage = () => {
    const { teamId } = useParams<{ teamId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [team, setTeam] = useState<TeamDetail | null>(null);
    const [requests, setRequests] = useState<JoinRequestResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [position, setPosition] = useState('');
    const [actionMsg, setActionMsg] = useState('');
    const [error, setError] = useState('');

    const isCaptain = user && team && user.userId === team.captain.userId;
    const isInRoster = user && team && team.roster.some(m => m.userId === user.userId);

    useEffect(() => {
        if (!teamId) return;
        const load = async () => {
            try {
                const res = await teamsApi.getById(teamId);
                setTeam(res.data);
                if (isCaptain) {
                    const reqs = await teamsApi.getRequests(teamId);
                    setRequests(reqs.data);
                }
            } catch {
                setError('Komanda tapılmadı.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [teamId]);

    // fetch requests when captain status known
    useEffect(() => {
        if (isCaptain && teamId) {
            teamsApi.getRequests(teamId).then(r => setRequests(r.data)).catch(() => { });
        }
    }, [isCaptain, teamId]);

    const handleApply = async () => {
        if (!teamId) return;
        if (!position) { setError('Zəhmət olmasa mövqenizi seçin.'); return; }
        setApplying(true);
        setError('');
        try {
            await teamsApi.apply(teamId, { position });
            setActionMsg('Müraciətiniz göndərildi!');
            setPosition('');
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Müraciət göndərilmədi.');
        } finally {
            setApplying(false);
        }
    };

    const handleAccept = async (requestId: string) => {
        if (!teamId) return;
        try {
            await teamsApi.acceptRequest(teamId, requestId);
            setRequests(prev => prev.filter(r => r.id !== requestId));
            const res = await teamsApi.getById(teamId);
            setTeam(res.data);
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Xəta baş verdi.');
        }
    };

    const handleReject = async (requestId: string) => {
        if (!teamId) return;
        try {
            await teamsApi.rejectRequest(teamId, requestId);
            setRequests(prev => prev.filter(r => r.id !== requestId));
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Xəta baş verdi.');
        }
    };

    const handleDelete = async () => {
        if (!teamId || !confirm('Komandanı silmək istədiyinizə əminsiniz?')) return;
        try {
            await teamsApi.delete(teamId);
            navigate('/teams');
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Silinmə uğursuz oldu.');
        }
    };

    if (loading) return (
        <div className="page-content">
            <div className="loading-wrapper"><div className="spinner" /><span>Yüklənir...</span></div>
        </div>
    );

    if (error && !team) return (
        <div className="page-content">
            <button className="back-btn" onClick={() => navigate('/teams')}><ArrowLeft size={16} /> Geri</button>
            <div className="alert alert-error">{error}</div>
        </div>
    );

    if (!team) return null;

    const fillPct = Math.min(100, (team.roster.length / (team.roster.length + team.openPositions.length || 1)) * 100);

    return (
        <div className="page-content">
            <button className="back-btn" onClick={() => navigate('/teams')}>
                <ArrowLeft size={16} /> Komandalar
            </button>

            {error && <div className="alert alert-error">{error}</div>}
            {actionMsg && <div className="alert alert-success">{actionMsg}</div>}

            {/* Header */}
            <div className="team-detail-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <h1 className="team-detail-title">{team.name}</h1>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: '0.95rem' }}>{team.description}</p>
                    </div>
                    {isCaptain && (
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn btn-ghost btn-sm"><Edit2 size={14} /> Redaktə</button>
                            <button className="btn btn-danger btn-sm" onClick={handleDelete}><Trash2 size={14} /> Sil</button>
                        </div>
                    )}
                </div>

                <div className="team-detail-meta">
                    <span className="meta-item"><User size={14} /> Kapitan: <strong>{team.captain.fullName}</strong></span>
                    <span className="meta-item"><Users size={14} /> <strong>{team.roster.length}</strong> üzv</span>
                    <span className="meta-item">⭐ Ort. <strong>{team.averageAge.toFixed(1)}</strong> yaş</span>
                </div>

                <div style={{ marginTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                        <span>Dolululuq</span><span>{team.roster.length} / {team.roster.length + team.openPositions.length}</span>
                    </div>
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${fillPct}%` }} />
                    </div>
                </div>

                <div className="positions-row" style={{ marginTop: 12 }}>
                    {team.openPositions.map(p => <span key={p} className="position-badge">{p}</span>)}
                </div>
            </div>

            <div className="team-sections">
                {/* Roster */}
                <div className="section-card">
                    <h2 className="section-title"><Users size={18} /> Heyət</h2>
                    {team.roster.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Heyətdə oyunçu yoxdur.</p>
                    ) : (
                        team.roster.map(member => (
                            <div key={member.userId} className="roster-member">
                                <div className="member-avatar">{member.fullName.charAt(0)}</div>
                                <div className="member-info">
                                    <div className="member-name">{member.fullName}</div>
                                    <div className="member-position">{member.position}</div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Apply or Requests */}
                <div className="section-card">
                    {isCaptain ? (
                        <>
                            <h2 className="section-title"><CheckCircle size={18} /> Müraciətlər ({requests.filter(r => r.status === 'Pending').length})</h2>
                            {requests.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Gözləyən müraciət yoxdur.</p>
                            ) : (
                                requests.map(req => (
                                    <div key={req.id} className="request-item">
                                        <div className="member-avatar">{req.fullName.charAt(0)}</div>
                                        <div className="member-info">
                                            <div className="member-name">{req.fullName}</div>
                                            <div className="member-position">{req.position}</div>
                                        </div>
                                        <div className="request-actions">
                                            <button className="btn btn-sm" style={{ background: 'var(--green-dim)', color: 'var(--green)', border: '1px solid rgba(74,222,128,0.2)' }} onClick={() => handleAccept(req.id)}>
                                                <CheckCircle size={14} />
                                            </button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleReject(req.id)}>
                                                <XCircle size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </>
                    ) : isInRoster ? (
                        <div style={{ textAlign: 'center', padding: '32px 0' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🎉</div>
                            <h3 style={{ color: 'var(--text-primary)', fontWeight: 700 }}>Bu komandanın üzvüsünüz</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 4 }}>Siz artıq bu komandanın üzvüsünüz.</p>
                        </div>
                    ) : (
                        <>
                            <h2 className="section-title"><Send size={18} /> Müraciət et</h2>
                            <div className="form-group">
                                <label className="form-label">Mövqeniz</label>
                                <select
                                    className="form-select"
                                    value={position}
                                    onChange={e => setPosition(e.target.value)}
                                >
                                    <option value="">Mövqe seçin...</option>
                                    <option value="Goalkeeper">Qapıçı</option>
                                    <option value="Defender">Müdafiəçi</option>
                                    <option value="Midfielder">Yarımmüdafiəçi</option>
                                    <option value="Forward">Hücumçu</option>
                                </select>
                            </div>
                            <button className="btn btn-primary" onClick={handleApply} disabled={applying || !position}>
                                <Send size={15} />
                                {applying ? 'Göndərilir...' : 'Müraciət Göndər'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeamDetailPage;
