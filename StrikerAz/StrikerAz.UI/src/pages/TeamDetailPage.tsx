import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { teamsApi, matchRequestsApi } from '../api/agent';
import { useAuth } from '../context/AuthContext';
import type { TeamDetail, JoinRequestResponse } from '../types';
import { ArrowLeft, Users, User, CheckCircle, XCircle, Send, Trash2, Edit2, Swords, MapPin, MessageSquare, Calendar } from 'lucide-react';

const TeamDetailPage = () => {
    const { teamId } = useParams<{ teamId: string }>();
    const navigate = useNavigate();
    const { user, myTeamId } = useAuth();
    const [team, setTeam] = useState<TeamDetail | null>(null);
    const [requests, setRequests] = useState<JoinRequestResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [position, setPosition] = useState('');
    const [actionMsg, setActionMsg] = useState('');
    const [error, setError] = useState('');

    // ─── Challenge state ───────────────────────────────────────────────────────
    const [showChallenge, setShowChallenge] = useState(false);
    const [matchDate, setMatchDate] = useState('');
    const [challengeLocation, setChallengeLocation] = useState('');
    const [challengeMessage, setChallengeMessage] = useState('');
    const [challenging, setChallenging] = useState(false);
    const [challengeError, setChallengeError] = useState('');
    const [challengeSuccess, setChallengeSuccess] = useState('');

    const isCaptain = user && team && user.userId === team.captain.userId;
    const isInRoster = user && team && team.roster.some(m => m.userId === user.userId);
    const canChallenge = !isCaptain && !isInRoster && myTeamId && myTeamId !== teamId;

    useEffect(() => {
        if (!teamId) return;
        const load = async () => {
            try {
                const res = await teamsApi.getById(teamId);
                setTeam(res.data);
            } catch {
                setError('Komanda tapılmadı.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [teamId]);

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

    const handleChallenge = async (e: React.FormEvent) => {
        e.preventDefault();
        setChallengeError('');
        setChallengeSuccess('');
        if (!matchDate || !challengeLocation) {
            setChallengeError('Tarix və yer mütləq doldurulmalıdır.');
            return;
        }
        setChallenging(true);
        try {
            await matchRequestsApi.create({
                targetTeamId: teamId!,
                matchDate: new Date(matchDate).toISOString(),
                location: challengeLocation,
                message: challengeMessage,
            });
            setChallengeSuccess('Oyun dəvəti uğurla göndərildi! ✅');
            setMatchDate('');
            setChallengeLocation('');
            setChallengeMessage('');
            setTimeout(() => setShowChallenge(false), 2000);
        } catch (err: any) {
            setChallengeError(err?.response?.data?.message || 'Dəvət göndərilmədi. Yenidən cəhd edin.');
        } finally {
            setChallenging(false);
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
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {isCaptain && (
                            <>
                                <button className="btn btn-ghost btn-sm"><Edit2 size={14} /> Redaktə</button>
                                <button className="btn btn-danger btn-sm" onClick={handleDelete}><Trash2 size={14} /> Sil</button>
                            </>
                        )}
                        {canChallenge && (
                            <button
                                onClick={() => { setShowChallenge(!showChallenge); setChallengeError(''); setChallengeSuccess(''); }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 6,
                                    padding: '8px 16px', borderRadius: 10, border: 'none',
                                    background: showChallenge ? 'rgba(249,115,22,0.15)' : 'linear-gradient(135deg, #f97316, #ef4444)',
                                    color: showChallenge ? '#f97316' : '#fff',
                                    fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    outline: showChallenge ? '1px solid #f97316' : 'none',
                                }}
                            >
                                <Swords size={16} />
                                {showChallenge ? 'Formu Bağla' : 'Oyun Dəvəti Göndər'}
                            </button>
                        )}
                    </div>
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

            {/* ─── Challenge Form (inline, collapsible) ─── */}
            {canChallenge && showChallenge && (
                <div style={{
                    background: 'var(--bg-card)', border: '1px solid rgba(249,115,22,0.3)',
                    borderRadius: 16, padding: 24, marginBottom: 24,
                    boxShadow: '0 0 0 1px rgba(249,115,22,0.1)'
                }}>
                    <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                        ⚔️ <span>{team.name}</span> komandasına oyun dəvəti
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 20 }}>
                        Dəvəti qəbul etdikdə hər iki komanda oyun oynaya bilər.
                    </p>

                    <form onSubmit={handleChallenge} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                    <Calendar size={13} /> Oyun Tarixi və Saatı
                                </label>
                                <input
                                    type="datetime-local"
                                    className="form-input"
                                    value={matchDate}
                                    onChange={e => setMatchDate(e.target.value)}
                                    min={new Date().toISOString().slice(0, 16)}
                                    required
                                />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                    <MapPin size={13} /> Yer / Meydan
                                </label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Məs: Baku City Stadium, Sahə 3"
                                    value={challengeLocation}
                                    onChange={e => setChallengeLocation(e.target.value)}
                                    maxLength={255}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                <MessageSquare size={13} /> Əlavə mesaj (istəyə bağlı)
                            </label>
                            <textarea
                                className="form-input"
                                placeholder="Əlavə məlumat, şərtlər..."
                                value={challengeMessage}
                                onChange={e => setChallengeMessage(e.target.value)}
                                rows={2}
                                maxLength={1000}
                                style={{ resize: 'vertical' }}
                            />
                        </div>

                        {challengeError && (
                            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 14px', color: '#ef4444', fontSize: '0.85rem' }}>
                                {challengeError}
                            </div>
                        )}
                        {challengeSuccess && (
                            <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 8, padding: '10px 14px', color: '#22c55e', fontSize: '0.85rem' }}>
                                {challengeSuccess}
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                            <button type="button" className="btn btn-ghost" onClick={() => setShowChallenge(false)}>
                                Ləğv et
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={challenging} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                {challenging ? 'Göndərilir...' : <><Send size={15} /> Dəvət Göndər</>}
                            </button>
                        </div>
                    </form>
                </div>
            )}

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
                                <select className="form-select" value={position} onChange={e => setPosition(e.target.value)}>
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
