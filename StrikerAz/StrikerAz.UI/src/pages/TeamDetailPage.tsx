import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { teamsApi, matchRequestsApi, reportsApi } from '../api/agent';
import { useAuth } from '../context/AuthContext';
import type { TeamDetail, JoinRequestResponse } from '../types';

interface ExtendedTeamDetail extends TeamDetail {
    requiredPositions?: Record<string, number>;
}
import { ArrowLeft, Users, User, CheckCircle, XCircle, Send, Trash2, Edit2, Swords, MapPin, MessageSquare, Calendar, Upload, AlertTriangle } from 'lucide-react';
import { useRef } from 'react';

const TeamDetailPage = () => {
    const { teamId } = useParams<{ teamId: string }>();
    const navigate = useNavigate();
    const { user, myTeamId } = useAuth();
    const [team, setTeam] = useState<ExtendedTeamDetail | null>(null);
    const [requests, setRequests] = useState<JoinRequestResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [position, setPosition] = useState('');
    const [actionMsg, setActionMsg] = useState('');
    const [error, setError] = useState('');
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const logoInputRef = useRef<HTMLInputElement>(null);

    // ─── Challenge state ───────────────────────────────────────────────────────
    const [showChallenge, setShowChallenge] = useState(false);
    const [matchDate, setMatchDate] = useState('');
    const [challengeLocation, setChallengeLocation] = useState('');
    const [challengeMessage, setChallengeMessage] = useState('');
    const [challenging, setChallenging] = useState(false);
    const [challengeError, setChallengeError] = useState('');
    const [challengeSuccess, setChallengeSuccess] = useState('');

    // ─── Report state ─────────────────────────────────────────────────────────
    const [showReport, setShowReport] = useState(false);
    const [reportReason, setReportReason] = useState('');
    const [reporting, setReporting] = useState(false);

    // ─── Edit Team state ──────────────────────────────────────────────────────
    const [isEditingTeam, setIsEditingTeam] = useState(false);
    const [submittingEdit, setSubmittingEdit] = useState(false);
    const [editData, setEditData] = useState({
        name: '',
        description: '',
        targetPlayerCount: 11,
        requiredPositions: {} as Record<string, number>
    });

    const currentAuthId = user ? ((user as any).userId || (user as any).id) : null;
    const teamCaptainId = team ? ((team.captain as any).userId || (team.captain as any).id) : null;
    const isCaptain = !!(currentAuthId && teamCaptainId && currentAuthId === teamCaptainId);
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

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!teamId) return;
        setSubmittingEdit(true);
        setError('');
        try {
            const res = await teamsApi.update(teamId, editData);
            setTeam(res.data);
            setIsEditingTeam(false);
            setActionMsg('Komanda məlumatları uğurla yeniləndi!');
            setTimeout(() => setActionMsg(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Yenilənmə zamanı xəta baş verdi.');
        } finally {
            setSubmittingEdit(false);
        }
    };

    const updatePositionCount = (pos: string, delta: number) => {
        setEditData(prev => {
            const currentCount = prev.requiredPositions?.[pos] || 0;
            const newCount = Math.max(0, currentCount + delta);
            const newPositions = { ...prev.requiredPositions, [pos]: newCount };
            const newTotalCount = Object.values(newPositions).reduce((sum: number, count: number) => sum + count, 0);

            return {
                ...prev,
                requiredPositions: newPositions,
                targetPlayerCount: newTotalCount
            };
        });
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

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !teamId) return;

        setUploadingLogo(true);
        setError('');
        try {
            const res = await teamsApi.uploadLogo(teamId, file);
            setTeam(prev => prev ? { ...prev, logoUrl: res.data.logoUrl } : null);
            setActionMsg('Komanda loqosu yeniləndi.');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Şəkil yüklənərkən xəta baş verdi.');
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleReport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!teamId || !reportReason.trim() || reporting) return;
        setReporting(true);
        try {
            await reportsApi.reportTeam(teamId, reportReason);
            alert('Şikayətiniz qeydə alındı və Adminə göndərildi.');
            setShowReport(false);
            setReportReason('');
        } catch (err: any) {
            alert(err?.response?.data?.message || 'Şikayət göndərilərkən xəta baş verdi!');
        } finally {
            setReporting(false);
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                {!isCaptain && (
                    <button
                        onClick={() => setShowReport(true)}
                        className="btn btn-ghost btn-sm"
                        style={{ color: '#dc2626', gap: 6 }}
                    >
                        <AlertTriangle size={15} /> Komandanı Şikayət Et
                    </button>
                )}
            </div>

            {/* Header */}
            <div className="team-detail-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div
                            className="team-logo-container"
                            style={{
                                width: 80,
                                height: 80,
                                borderRadius: 16,
                                backgroundColor: 'var(--bg-secondary)',
                                color: 'var(--text-muted)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2rem',
                                fontWeight: 700,
                                backgroundImage: team.logoUrl ? `url(https://localhost:7091${team.logoUrl})` : 'none',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                flexShrink: 0,
                                cursor: isCaptain ? 'pointer' : 'default',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                            onClick={() => isCaptain && logoInputRef.current?.click()}
                        >
                            {!team.logoUrl && team.name.charAt(0)}
                            {isCaptain && (
                                <div className="logo-upload-overlay" style={{
                                    position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', color: 'white',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    opacity: 0, transition: 'opacity 0.2s'
                                }}>
                                    <Upload size={20} />
                                </div>
                            )}
                        </div>
                        <input
                            type="file"
                            ref={logoInputRef}
                            style={{ display: 'none' }}
                            accept="image/*"
                            onChange={handleLogoUpload}
                        />

                        <div>
                            <h1 className="team-detail-title">
                                {team.name}
                                {uploadingLogo && <span style={{ fontSize: 12, color: 'var(--primary-color)', marginLeft: 8, fontWeight: 500 }}>Yüklənir...</span>}
                            </h1>
                            <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: '0.95rem' }}>{team.description}</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {isCaptain && (
                            <>
                                <button className="btn btn-ghost btn-sm" onClick={() => {
                                    const teamWithPositions = team as ExtendedTeamDetail;
                                    setEditData({
                                        name: team.name,
                                        description: team.description || '',
                                        targetPlayerCount: team.targetPlayerCount || 11,
                                        requiredPositions: teamWithPositions.requiredPositions || {
                                            'Qapıçı': 0,
                                            'Müdafiəçi': 0,
                                            'Yarımmüdafiəçi': 0,
                                            'Hücumçu': 0
                                        }
                                    }); setIsEditingTeam(true);
                                }}>
                                    <Edit2 size={14} /> Redaktə
                                </button>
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

                {/* Add basic hover styles for logo overlay */}
                <style>{`
                    .team-logo-container:hover .logo-upload-overlay { opacity: 1 !important; }
                `}</style>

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

            {/* ─── Report Modal ─── */}
            {showReport && (
                <div className="modal-overlay" onClick={() => setShowReport(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 500, padding: 0, overflow: 'hidden', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
                        <div className="modal-header" style={{ padding: '24px 32px 20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#dc2626', margin: 0, fontSize: '1.4rem', fontWeight: 700 }}>
                                <AlertTriangle size={24} /> Komandanı Şikayət Et
                            </h2>
                            <button className="btn btn-ghost" onClick={() => setShowReport(false)} style={{ padding: '6px' }}><XCircle size={24} color="var(--text-muted)" /></button>
                        </div>
                        <div className="modal-body" style={{ padding: '32px' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
                                Qaydaları pozan və ya qeyri-etik davranış sərgiləyən komandanı şikayət edə bilərsiniz. Şikayətiniz administratorlar tərəfindən həssaslıqla incələnəcək.
                            </p>
                            <form onSubmit={handleReport} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '10px', display: 'block', fontSize: '0.95rem' }}>Şikayətin Səbəbi</label>
                                    <textarea
                                        className="input"
                                        rows={5}
                                        placeholder="Zəhmət olmasa problemi təfərrüatlı şəkildə qeyd edin (məsələn: təhqir, spam...)"
                                        value={reportReason}
                                        onChange={e => setReportReason(e.target.value)}
                                        maxLength={500}
                                        style={{
                                            resize: 'vertical',
                                            minHeight: '140px',
                                            lineHeight: '1.6',
                                            borderColor: reportReason.length > 480 ? '#ef4444' : 'var(--border-color)',
                                            borderWidth: '2px',
                                            backgroundColor: 'var(--bg-secondary)',
                                            padding: '16px',
                                            borderRadius: '12px',
                                            fontSize: '1rem',
                                            color: '#fff',
                                            transition: 'all 0.2s',
                                            outline: 'none',
                                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                                        }}
                                        required
                                    />
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                                        <span style={{ fontSize: '0.8rem', fontWeight: 500, color: reportReason.length > 480 ? '#ef4444' : 'var(--text-muted)' }}>
                                            {reportReason.length}/500 simvol
                                        </span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8, paddingTop: 24, borderTop: '1px solid var(--border-color)' }}>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowReport(false)} style={{ padding: '12px 24px', fontWeight: 600, borderRadius: '10px' }}>Ləğv Et</button>
                                    <button type="submit" className="btn btn-primary" disabled={reporting || reportReason.trim().length < 5} style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', padding: '12px 28px', fontWeight: 600, borderRadius: '10px', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)' }}>
                                        {reporting ? 'Göndərilir...' : 'Şikayəti Göndər'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Edit Team Modal ─── */}
            {isEditingTeam && (
                <div className="modal-overlay" onClick={() => setIsEditingTeam(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 550, padding: 0, overflow: 'hidden', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
                        <div className="modal-header" style={{ padding: '24px 32px 20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-primary)', margin: 0, fontSize: '1.4rem', fontWeight: 700 }}>
                                <Edit2 size={24} color="var(--primary-color)" /> Komanda Məlumatlarını Yenilə
                            </h2>
                            <button className="btn btn-ghost" onClick={() => setIsEditingTeam(false)} style={{ padding: '6px' }}><XCircle size={24} color="var(--text-muted)" /></button>
                        </div>
                        <div className="modal-body" style={{ padding: '32px' }}>
                            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '10px', display: 'block', fontSize: '0.95rem' }}>Komandanın Adı</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={editData.name}
                                        onChange={e => setEditData({ ...editData, name: e.target.value })}
                                        required
                                        maxLength={100}
                                        style={{ backgroundColor: 'var(--bg-secondary)', border: '2px solid var(--border-color)', borderRadius: '12px', padding: '14px 16px', fontSize: '1rem', color: '#fff', transition: 'border-color 0.2s', outline: 'none' }}
                                    />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px', display: 'block', fontSize: '0.95rem' }}>Tələb Olunan Mövqelər</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                        {['Qapıçı', 'Müdafiəçi', 'Yarımmüdafiəçi', 'Hücumçu'].map(pos => (
                                            <div key={pos} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-secondary)', padding: '10px 14px', borderRadius: 12, border: '1px solid var(--border-color)' }}>
                                                <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>{pos}</span>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                    <button type="button" onClick={() => updatePositionCount(pos, -1)} disabled={(editData.requiredPositions?.[pos] || 0) === 0} style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 6, color: 'var(--text-primary)', cursor: (editData.requiredPositions?.[pos] || 0) === 0 ? 'not-allowed' : 'pointer', opacity: (editData.requiredPositions?.[pos] || 0) === 0 ? 0.5 : 1 }}>-</button>
                                                    <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 600, color: '#fff' }}>{editData.requiredPositions?.[pos] || 0}</span>
                                                    <button type="button" onClick={() => updatePositionCount(pos, 1)} style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 6, color: 'var(--text-primary)', cursor: 'pointer' }}>+</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="form-group" style={{ marginBottom: 0, padding: '16px', background: 'rgba(99,102,241,0.05)', borderRadius: 12, border: '1px solid rgba(99,102,241,0.2)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Ümumi Oyunçu Sayı:</span>
                                        <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent)' }}>{editData.targetPlayerCount}</span>
                                    </div>
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '10px', display: 'block', fontSize: '0.95rem' }}>Komanda Haqqında (Təsvir)</label>
                                    <textarea
                                        className="input"
                                        rows={4}
                                        value={editData.description}
                                        onChange={e => setEditData({ ...editData, description: e.target.value })}
                                        maxLength={500}
                                        style={{ backgroundColor: 'var(--bg-secondary)', border: '2px solid var(--border-color)', borderRadius: '12px', padding: '16px', fontSize: '1rem', color: '#fff', resize: 'vertical', minHeight: '100px', outline: 'none', transition: 'border-color 0.2s' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8, paddingTop: 24, borderTop: '1px solid var(--border-color)' }}>
                                    <button type="button" className="btn btn-secondary" onClick={() => setIsEditingTeam(false)} style={{ padding: '12px 24px', fontWeight: 600, borderRadius: '10px' }}>Ləğv Et</button>
                                    <button type="submit" className="btn btn-primary" disabled={submittingEdit || !editData.name.trim()} style={{ padding: '12px 28px', fontWeight: 600, borderRadius: '10px', background: 'linear-gradient(135deg, var(--primary-color), #4f46e5)', border: 'none', boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)' }}>
                                        {submittingEdit ? 'Saxlanılır...' : 'Dəyişiklikləri Saxla'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Challenge Form (inline, collapsible) ─── */}
            {
                canChallenge && showChallenge && (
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
                )
            }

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
                                {isCaptain && (
                                    <button
                                        className="btn btn-sm btn-ghost"
                                        style={{ color: '#ef4444', marginLeft: 'auto', padding: '4px 8px' }}
                                        onClick={async () => {
                                            if (window.confirm(`Həqiqətən ${member.fullName} adlı oyunçunu komandadan uzaqlaşdırmaq istəyirsiniz?`)) {
                                                try {
                                                    await teamsApi.removeMember(team.id, member.userId);
                                                    setTeam(prev => prev ? { ...prev, roster: prev.roster.filter(m => m.userId !== member.userId) } : prev);
                                                    setActionMsg("Oyunçu komandadan uzaqlaşdırıldı");
                                                    setTimeout(() => setActionMsg(''), 3000);
                                                } catch (err: any) {
                                                    setError(err?.response?.data?.error || "Oyunçunu uzaqlaşdırarkən xəta baş verdi");
                                                }
                                            }
                                        }}
                                        title="Oyunçunu Qov"
                                    >
                                        <XCircle size={18} />
                                    </button>
                                )}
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
                            {team && team.requiredPositions && Object.keys(team.requiredPositions).length > 0 && Object.values(team.requiredPositions).every(count => count <= 0) ? (
                                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🚫</div>
                                    <h3 style={{ color: 'var(--text-primary)', fontWeight: 700 }}>Boş yer yoxdur</h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 4 }}>Bu komandanın bütün mövqeləri doludu.</p>
                                </div>
                            ) : (
                                <>
                                    <div className="form-group">
                                        <label className="form-label">Mövqeniz</label>
                                        <select className="form-select" value={position} onChange={e => setPosition(e.target.value)}>
                                            <option value="">Mövqe seçin...</option>
                                            {['Qapıçı', 'Müdafiəçi', 'Yarımmüdafiəçi', 'Hücumçu', 'Qanad'].map(pos => {
                                                const isDefined = team?.requiredPositions && Object.keys(team.requiredPositions).length > 0;
                                                const count = isDefined ? (team.requiredPositions![pos] || 0) : null;
                                                const disabled = isDefined && count! <= 0;

                                                return (
                                                    <option key={pos} value={pos} disabled={disabled}>
                                                        {pos} {isDefined ? (disabled ? '(Dolu)' : `(${count} boş yer)`) : ''}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>
                                    <button className="btn btn-primary" onClick={handleApply} disabled={applying || !position}>
                                        <Send size={15} />
                                        {applying ? 'Göndərilir...' : 'Müraciət Göndər'}
                                    </button>
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeamDetailPage;
