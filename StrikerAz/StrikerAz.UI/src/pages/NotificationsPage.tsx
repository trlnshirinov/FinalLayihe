import { useState, useEffect } from 'react';
import { notificationsApi, matchRequestsApi, teamsApi } from '../api/agent';
import { useAuth } from '../context/AuthContext';
import type { NotificationItem, MatchRequestItem } from '../types';
import { Bell, Swords, Check, X, Calendar, MapPin, MessageSquare, Users } from 'lucide-react';

const formatTime = (dt: string) => {
    const d = new Date(dt);
    return d.toLocaleString('az-AZ', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, { label: string; color: string }> = {
        Pending: { label: '⏳ Gözləyir', color: '#f97316' },
        Accepted: { label: '✅ Qəbul edildi', color: '#22c55e' },
        Rejected: { label: '❌ Rədd edildi', color: '#ef4444' },
    };
    const s = map[status] ?? { label: status, color: 'gray' };
    return (
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: s.color, background: `${s.color}18`, borderRadius: 6, padding: '3px 8px', display: 'inline-block' }}>
            {s.label}
        </span>
    );
};

const NotificationsPage = () => {
    const { myTeamId, refreshUnreadCount } = useAuth();
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [matchRequests, setMatchRequests] = useState<MatchRequestItem[]>([]);
    const [loadingNotifs, setLoadingNotifs] = useState(true);
    const [loadingRequests, setLoadingRequests] = useState(true);
    const [respondingId, setRespondingId] = useState<string | null>(null);
    const [joinRespondingId, setJoinRespondingId] = useState<string | null>(null);
    const [tab, setTab] = useState<'notifications' | 'matchRequests'>('notifications');

    useEffect(() => {
        notificationsApi.getAll()
            .then(res => setNotifications(res.data))
            .catch(console.error)
            .finally(() => setLoadingNotifs(false));
    }, []);

    useEffect(() => {
        if (!myTeamId) { setLoadingRequests(false); return; }
        matchRequestsApi.getTeamRequests(myTeamId)
            .then(res => setMatchRequests(res.data))
            .catch(console.error)
            .finally(() => setLoadingRequests(false));
    }, [myTeamId]);

    // Mark all as read when opening the page
    useEffect(() => {
        notificationsApi.markAllRead()
            .then(() => refreshUnreadCount())
            .catch(() => { });
    }, []);

    // Handle match request accept/reject
    const handleMatchRespond = async (id: string, status: 'Accepted' | 'Rejected') => {
        setRespondingId(id);
        try {
            const res = await matchRequestsApi.respond(id, { status });
            setMatchRequests(prev => prev.map(r => r.id === id ? res.data : r));
        } catch (err: any) {
            alert(err?.response?.data?.message || 'Xəta baş verdi');
        } finally {
            setRespondingId(null);
        }
    };

    // Handle join request accept/reject directly from notification
    const handleJoinRespond = async (notif: NotificationItem, action: 'accept' | 'reject') => {
        if (!notif.relatedId || !notif.relatedTeamId) return;
        setJoinRespondingId(notif.id);
        try {
            if (action === 'accept') {
                await teamsApi.acceptRequest(notif.relatedTeamId, notif.relatedId);
            } else {
                await teamsApi.rejectRequest(notif.relatedTeamId, notif.relatedId);
            }
            // Update notification visually to show it's been acted on
            setNotifications(prev => prev.map(n =>
                n.id === notif.id
                    ? { ...n, message: n.message + (action === 'accept' ? ' ✅ Qəbul edildi' : ' ❌ Rədd edildi'), type: undefined }
                    : n
            ));
        } catch (err: any) {
            alert(err?.response?.data?.error || 'Xəta baş verdi');
        } finally {
            setJoinRespondingId(null);
        }
    };

    const unread = notifications.filter(n => !n.isRead).length;
    const pendingRequests = matchRequests.filter(r => r.status === 'Pending').length;

    return (
        <div className="page-content">
            <div className="page-header" style={{ marginBottom: 24 }}>
                <div>
                    <h1 className="page-title">Bildirişlər</h1>
                    <p className="page-subtitle">Bildiriş və oyun dəvətlərini idarə edin</p>
                </div>
            </div>

            {/* ─── Tabs ─── */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--bg-card)', borderRadius: 12, padding: 4, width: 'fit-content' }}>
                <button onClick={() => setTab('notifications')} style={{
                    padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem',
                    background: tab === 'notifications' ? 'var(--accent)' : 'transparent',
                    color: tab === 'notifications' ? '#fff' : 'var(--text-secondary)',
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6
                }}>
                    <Bell size={15} />
                    Bildirişlər
                    {unread > 0 && (
                        <span style={{ background: '#ef4444', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>
                            {unread}
                        </span>
                    )}
                </button>
                {myTeamId && (
                    <button onClick={() => setTab('matchRequests')} style={{
                        padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem',
                        background: tab === 'matchRequests' ? 'var(--accent)' : 'transparent',
                        color: tab === 'matchRequests' ? '#fff' : 'var(--text-secondary)',
                        transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6
                    }}>
                        <Swords size={15} />
                        Oyun Dəvətləri
                        {pendingRequests > 0 && (
                            <span style={{ background: '#f97316', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>
                                {pendingRequests}
                            </span>
                        )}
                    </button>
                )}
            </div>

            {/* ─── Notifications Tab ─── */}
            {tab === 'notifications' && (
                loadingNotifs ? (
                    <div className="loading-wrapper"><div className="spinner" /><span>Yüklənir...</span></div>
                ) : notifications.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><Bell size={48} style={{ color: 'var(--text-muted)' }} /></div>
                        <h3>Bildiriş yoxdur</h3>
                        <p>Yeni bildirişlər burada görünəcək.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {notifications.map(n => (
                            <div key={n.id} style={{
                                background: 'var(--bg-card)',
                                border: `1px solid ${n.type === 'JoinRequest' ? 'rgba(99,102,241,0.3)' : 'var(--border)'}`,
                                borderLeft: `4px solid ${n.type === 'JoinRequest' ? '#6366f1' : 'var(--accent)'}`,
                                borderRadius: 12, padding: '14px 18px',
                                display: 'flex', flexDirection: 'column', gap: 10,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                    <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>
                                        {n.type === 'JoinRequest' ? <Users size={22} style={{ color: '#6366f1', marginTop: 2 }} /> : '🔔'}
                                    </span>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', margin: 0, lineHeight: 1.5 }}>{n.message}</p>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 4 }}>{formatTime(n.createdAt)}</p>
                                    </div>
                                </div>

                                {/* Join Request action buttons or Result */}
                                {n.type === 'JoinRequest' && n.relatedId && n.relatedTeamId && (
                                    <>
                                        {n.message.includes('Qəbul edildi') ? (
                                            <div style={{ paddingLeft: 34, color: '#22c55e', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <Check size={18} /> Qəbul edildi
                                            </div>
                                        ) : n.message.includes('Rədd edildi') ? (
                                            <div style={{ paddingLeft: 34, color: '#ef4444', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <X size={18} /> Rədd edildi
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', gap: 8, paddingLeft: 34 }}>
                                                <button
                                                    onClick={() => handleJoinRespond(n, 'accept')}
                                                    disabled={joinRespondingId === n.id}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: 5,
                                                        padding: '7px 16px', borderRadius: 8, border: 'none',
                                                        background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                                                        color: '#fff', fontWeight: 600, fontSize: '0.85rem',
                                                        cursor: joinRespondingId === n.id ? 'not-allowed' : 'pointer',
                                                        opacity: joinRespondingId === n.id ? 0.6 : 1,
                                                    }}
                                                >
                                                    <Check size={14} /> Qəbul Et
                                                </button>
                                                <button
                                                    onClick={() => handleJoinRespond(n, 'reject')}
                                                    disabled={joinRespondingId === n.id}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: 5,
                                                        padding: '7px 16px', borderRadius: 8,
                                                        border: '1px solid rgba(239,68,68,0.4)',
                                                        background: 'rgba(239,68,68,0.08)',
                                                        color: '#ef4444', fontWeight: 600, fontSize: '0.85rem',
                                                        cursor: joinRespondingId === n.id ? 'not-allowed' : 'pointer',
                                                        opacity: joinRespondingId === n.id ? 0.6 : 1,
                                                    }}
                                                >
                                                    <X size={14} /> Rədd Et
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                )
            )}

            {/* ─── Match Requests Tab ─── */}
            {tab === 'matchRequests' && myTeamId && (
                loadingRequests ? (
                    <div className="loading-wrapper"><div className="spinner" /><span>Yüklənir...</span></div>
                ) : matchRequests.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><Swords size={48} style={{ color: 'var(--text-muted)' }} /></div>
                        <h3>Oyun dəvəti yoxdur</h3>
                        <p>Göndərdiyiniz və ya aldığınız oyun dəvətləri burada görünəcək.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {matchRequests.map(req => {
                            const isIncoming = req.targetTeamId === myTeamId;
                            return (
                                <div key={req.id} style={{
                                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                                    borderRadius: 14, padding: 20,
                                    borderLeft: `4px solid ${req.status === 'Pending' ? '#f97316' : req.status === 'Accepted' ? '#22c55e' : '#ef4444'}`
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 6 }}>
                                                {isIncoming
                                                    ? <><span style={{ color: '#f97316' }}>{req.requesterTeam.name}</span> ⚔️ Sizə oyun dəvəti göndərdi</>
                                                    : <>Siz ⚔️ <span style={{ color: 'var(--accent)' }}>{req.targetTeam.name}</span>-ə dəvət göndərdiniz</>
                                                }
                                            </div>
                                            <StatusBadge status={req.status} />
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>{formatTime(req.createdAt)}</div>
                                    </div>

                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Calendar size={14} /> {formatTime(req.matchDate)}</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><MapPin size={14} /> {req.location}</span>
                                    </div>

                                    {req.message && (
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 12px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 8 }}>
                                            <MessageSquare size={14} style={{ marginTop: 2, flexShrink: 0 }} />
                                            <span>{req.message}</span>
                                        </div>
                                    )}

                                    {isIncoming && req.status === 'Pending' && (
                                        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                                            <button onClick={() => handleMatchRespond(req.id, 'Accepted')} disabled={respondingId === req.id} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 18px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#fff', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', opacity: respondingId === req.id ? 0.6 : 1 }}>
                                                <Check size={15} /> Qəbul Et
                                            </button>
                                            <button onClick={() => handleMatchRespond(req.id, 'Rejected')} disabled={respondingId === req.id} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 18px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.5)', background: 'rgba(239,68,68,0.08)', color: '#ef4444', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', opacity: respondingId === req.id ? 0.6 : 1 }}>
                                                <X size={15} /> Rədd Et
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )
            )}
        </div>
    );
};

export default NotificationsPage;
