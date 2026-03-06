import { useState, useEffect } from 'react';
import { notificationsApi } from '../api/agent';
import type { NotificationItem } from '../types';
import { Bell } from 'lucide-react';

const formatTime = (dt: string) => {
    const d = new Date(dt);
    return d.toLocaleString('az-AZ', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

const NotificationsPage = () => {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        notificationsApi.getAll()
            .then(res => setNotifications(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const unread = notifications.filter(n => !n.isRead).length;

    return (
        <div className="page-content">
            <div className="page-header" style={{ marginBottom: 24 }}>
                <div>
                    <h1 className="page-title">Bildirişlər</h1>
                    <p className="page-subtitle">{unread > 0 ? `${unread} oxunmamış bildiriş` : 'Hamısı oxunub'}</p>
                </div>
            </div>

            {loading ? (
                <div className="loading-wrapper"><div className="spinner" /><span>Yüklənir...</span></div>
            ) : notifications.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon"><Bell size={48} style={{ color: 'var(--text-muted)' }} /></div>
                    <h3>Bildiriş yoxdur</h3>
                    <p>Yeni bildirişlər burada görünəcək.</p>
                </div>
            ) : (
                <div className="notifications-list">
                    {notifications.map(n => (
                        <div key={n.id} className={`notification-item${!n.isRead ? ' unread' : ''}`}>
                            <div className="notif-icon">🔔</div>
                            <div className="notif-content">
                                <div className="notif-message">{n.message}</div>
                                <div className="notif-time">{formatTime(n.createdAt)}</div>
                            </div>
                            {!n.isRead && <div className="notif-dot" />}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NotificationsPage;
