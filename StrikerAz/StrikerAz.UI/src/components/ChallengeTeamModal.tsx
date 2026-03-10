import { useState } from 'react';
import { matchRequestsApi } from '../api/agent';
import { X, MapPin, Calendar, MessageSquare, Send } from 'lucide-react';

interface Props {
    targetTeamId: string;
    targetTeamName: string;
    preferredDays?: string[];
    preferredTimes?: string[];
    onClose: () => void;
    onSuccess: () => void;
}

const ChallengeTeamModal = ({ targetTeamId, targetTeamName, preferredDays, preferredTimes, onClose, onSuccess }: Props) => {
    const [matchDate, setMatchDate] = useState('');
    const [location, setLocation] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!matchDate || !location) {
            setError('Tarix və yer mütləq doldurulmalıdır.');
            return;
        }

        const selectedDate = new Date(matchDate);

        // Validate Preferred Days
        if (preferredDays && preferredDays.length > 0) {
            const daysMap = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə'];
            const selectedDayStr = daysMap[selectedDate.getDay()];
            if (!preferredDays.includes(selectedDayStr)) {
                setError(`Seçdiyiniz gün komandanın tələblərinə uyğun deyil. Uyğun günlər: ${preferredDays.join(', ')}`);
                return;
            }
        }

        // Validate Preferred Times
        if (preferredTimes && preferredTimes.length > 0) {
            const h = selectedDate.getHours();
            let selectedTimeCategory = '';
            if (h >= 8 && h < 12) selectedTimeCategory = 'Səhər (08:00 - 12:00)';
            else if (h >= 12 && h < 18) selectedTimeCategory = 'Günorta (12:00 - 18:00)';
            else if (h >= 18 && h < 22) selectedTimeCategory = 'Axşam (18:00 - 22:00)';
            else if (h >= 22 || h < 2) selectedTimeCategory = 'Gecə (22:00 - 02:00)';
            else {
                setError(`Seçdiyiniz saat aralığı komanda tərəfindən qəbul edilmir.`);
                return;
            }

            if (!preferredTimes.includes(selectedTimeCategory)) {
                setError(`Seçdiyiniz saat komandanın tələblərinə uyğun deyil. Uyğun saatlar: ${preferredTimes.join(', ')}`);
                return;
            }
        }

        setLoading(true);
        try {
            await matchRequestsApi.create({
                targetTeamId,
                matchDate: selectedDate.toISOString(),
                location,
                message,
            });
            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Sorğu göndərilmədi. Yenidən cəhd edin.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal" style={{ maxWidth: 460, width: '100%' }}>
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        ⚔️ Oyun Dəvəti
                    </h2>
                    <button className="modal-close" onClick={onClose}><X size={20} /></button>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>
                    <strong style={{ color: 'var(--accent)' }}>{targetTeamName}</strong> komandasına oyun dəvəti göndərirsiniz.
                </p>

                {(preferredDays?.length || preferredTimes?.length) ? (
                    <div style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10, padding: 12, marginBottom: 20, fontSize: '0.85rem' }}>
                        <div style={{ color: 'var(--text-primary)', marginBottom: 6, fontWeight: 600 }}>Komandanın üstün tutduğu vaxtlar:</div>
                        {preferredDays && preferredDays.length > 0 && <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>📅 <b>Günlər:</b> {preferredDays.join(', ')}</div>}
                        {preferredTimes && preferredTimes.length > 0 && <div style={{ color: 'var(--text-secondary)' }}>⏰ <b>Saatlar:</b> {preferredTimes.join(', ')}</div>}
                    </div>
                ) : null}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="form-group">
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Calendar size={14} /> Oyun Tarixi və Saatı
                        </label>
                        <input
                            type="datetime-local"
                            className="form-input"
                            value={matchDate}
                            onChange={(e) => setMatchDate(e.target.value)}
                            min={new Date().toLocaleDateString('en-CA')} // To ensure they don't select past days but can select today
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MapPin size={14} /> Yer / Meydan
                        </label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Məs: Baku City Stadium, Sahə 3"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            maxLength={255}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MessageSquare size={14} /> Əlavə mesaj (istəyə bağlı)
                        </label>
                        <textarea
                            className="form-input"
                            placeholder="Əlavə məlumat və ya şərtlər..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            maxLength={1000}
                            rows={3}
                            style={{ resize: 'vertical', minHeight: 80 }}
                        />
                    </div>

                    {error && (
                        <div style={{
                            background: 'rgba(255,80,80,0.12)', border: '1px solid rgba(255,80,80,0.3)',
                            borderRadius: 8, padding: '10px 14px', color: '#ff5050', fontSize: '0.85rem'
                        }}>
                            {error}
                        </div>
                    )}

                    <div className="modal-actions">
                        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>
                            Ləğv et
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {loading ? 'Göndərilir...' : <><Send size={15} /> Dəvət Göndər</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChallengeTeamModal;
