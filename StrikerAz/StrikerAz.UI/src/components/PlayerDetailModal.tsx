import { useState } from 'react';
import { X, MapPin, User as UserIcon, Star, AlertTriangle, XCircle } from 'lucide-react';
import type { PlayerSummary } from '../types';
import { profileApi, reportsApi } from '../api/agent';

interface PlayerDetailModalProps {
    player: PlayerSummary;
    onClose: () => void;
}

const PlayerDetailModal = ({ player, onClose }: PlayerDetailModalProps) => {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    // Report State
    const [isReporting, setIsReporting] = useState(false);
    const [reportReason, setReportReason] = useState('');
    const [isSubmittingReport, setIsSubmittingReport] = useState(false);

    const handleRate = async (score: number) => {
        if (!player.canRate || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await profileApi.ratePlayer(player.id, score);
            setRating(score);
            setSubmitSuccess(true);
            setTimeout(() => setSubmitSuccess(false), 3000);
        } catch (error) {
            console.error('Rating failed:', error);
            alert('Qiymətləndirmə zamanı xəta baş verdi!');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reportReason.trim() || isSubmittingReport) return;
        try {
            setIsSubmittingReport(true);
            await reportsApi.reportUser(player.id, reportReason);
            alert('Şikayətiniz qeydə alındı. Təşəkkürlər.');
            setIsReporting(false);
            setReportReason('');
        } catch (error: any) {
            console.error('Report failed:', error);
            alert(error?.response?.data?.message || 'Xəta baş verdi');
        } finally {
            setIsSubmittingReport(false);
        }
    };

    {/* ─── Report Modal ─── */ }
    if (isReporting) {
        return (
            <div className="modal-overlay" onClick={() => setIsReporting(false)} style={{ zIndex: 1100 }}>
                <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 500, padding: 0, overflow: 'hidden', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
                    <div className="modal-header" style={{ padding: '24px 32px 20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#dc2626', margin: 0, fontSize: '1.4rem', fontWeight: 700 }}>
                            <AlertTriangle size={24} /> Futbolçunu Şikayət Et
                        </h2>
                        <button className="btn btn-ghost" onClick={() => setIsReporting(false)} style={{ padding: '6px' }}><XCircle size={24} color="var(--text-muted)" /></button>
                    </div>
                    <div className="modal-body" style={{ padding: '32px' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
                            Qaydaları pozan və ya qeyri-etik davranış sərgiləyən istifadəçini şikayət edə bilərsiniz. Şikayətiniz administratorlar tərəfindən həssaslıqla incələnəcək.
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
                                <button type="button" className="btn btn-secondary" onClick={() => setIsReporting(false)} style={{ padding: '12px 24px', fontWeight: 600, borderRadius: '10px' }}>Ləğv Et</button>
                                <button type="submit" className="btn btn-primary" disabled={isSubmittingReport || reportReason.trim().length < 5} style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', padding: '12px 28px', fontWeight: 600, borderRadius: '10px', boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)' }}>
                                    {isSubmittingReport ? 'Göndərilir...' : 'Şikayəti Göndər'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 450 }}>
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <h2 style={{ margin: 0 }}>Futbolçu Məlumatı</h2>
                        <button
                            onClick={() => setIsReporting(true)}
                            style={{
                                background: 'rgba(220, 38, 38, 0.1)',
                                border: '1px solid rgba(220, 38, 38, 0.3)',
                                cursor: 'pointer',
                                color: '#dc2626',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '0.85rem',
                                padding: '4px 8px',
                                borderRadius: '6px',
                                fontWeight: 500,
                                transition: 'all 0.2s'
                            }}
                        >
                            <AlertTriangle size={14} /> Şikayət Et
                        </button>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={20} /></button>
                </div>

                <div className="modal-body" style={{ textAlign: 'center' }}>
                    <div
                        style={{
                            width: 100,
                            height: 100,
                            borderRadius: '50%',
                            backgroundColor: 'var(--bg-secondary)',
                            color: 'var(--text-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '2rem',
                            fontWeight: 600,
                            margin: '0 auto 16px',
                            backgroundImage: player.profilePictureUrl ? `url(https://localhost:7091${player.profilePictureUrl})` : 'none',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center'
                        }}
                    >
                        {!player.profilePictureUrl && player.fullName.charAt(0)}
                    </div >

                    <h3 style={{ fontSize: '1.25rem', marginBottom: 4, color: 'var(--text-primary)' }}>{player.fullName}</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 12 }}>@{player.strikerAzId}</p>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 24 }}>
                        <Star size={18} fill="var(--primary-color)" color="var(--primary-color)" />
                        <span style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                            {player.averageRating > 0 ? player.averageRating.toFixed(1) : 'Yeni'}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            ({player.totalRatings} rəy)
                        </span>
                    </div>

                    {
                        player.canRate && (
                            <div style={{ marginBottom: 24, padding: 16, backgroundColor: 'var(--bg-secondary)', borderRadius: 8 }}>
                                <p style={{ marginBottom: 12, fontWeight: 500, color: 'var(--text-primary)' }}>Oyunçunu qiymətləndir</p>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            onClick={() => handleRate(star)}
                                            onMouseEnter={() => setHoverRating(star)}
                                            onMouseLeave={() => setHoverRating(0)}
                                            disabled={isSubmitting}
                                            style={{ background: 'none', border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer', padding: 4 }}
                                        >
                                            <Star
                                                size={28}
                                                fill={(hoverRating || rating) >= star ? 'var(--primary-color)' : 'none'}
                                                color={(hoverRating || rating) >= star ? 'var(--primary-color)' : 'var(--border-color)'}
                                                style={{ transition: 'all 0.2s' }}
                                            />
                                        </button>
                                    ))}
                                </div>
                                {submitSuccess && <p style={{ color: 'var(--success-color)', fontSize: '0.85rem', marginTop: 12 }}>Təşəkkürlər! Rəyiniz qeydə alındı.</p>}
                            </div>
                        )
                    }

                    < div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, textAlign: 'left' }}>
                        <div style={{ padding: 12, backgroundColor: 'var(--bg-secondary)', borderRadius: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 13, marginBottom: 4 }}>
                                <UserIcon size={14} /> Yaş
                            </div>
                            <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{player.age ? `${player.age} yaş` : 'Qeyd edilməyib'}</div>
                        </div>
                        <div style={{ padding: 12, backgroundColor: 'var(--bg-secondary)', borderRadius: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 13, marginBottom: 4 }}>
                                Mövqe
                            </div>
                            <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                                {player.playablePositions ? player.playablePositions.split(',').join(', ') : (player.position || 'Qeyd edilməyib')}
                            </div>
                        </div>
                        <div style={{ padding: 12, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, gridColumn: 'span 2' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 13, marginBottom: 4 }}>
                                <MapPin size={14} /> Oynaya biləcəyi ərazilər
                            </div>
                            <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                                {player.playableLocations ? player.playableLocations.split(',').join(', ') : 'İstənilən ərazi'}
                            </div>
                        </div>
                    </div >
                </div >
            </div >
        </div >
    );
};

export default PlayerDetailModal;
