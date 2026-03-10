import { useState, useEffect } from 'react';
import type { CreateMatchListing } from '../types';
import { X, Users, Calendar, Clock } from 'lucide-react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CreateMatchListing) => Promise<void>;
    initialData?: CreateMatchListing | null;
}

const AddToMatchListModal = ({ isOpen, onClose, onSubmit, initialData }: Props) => {
    const defaultData: CreateMatchListing = {
        currentPlayerCount: 5,
        preferredDays: [],
        preferredTimes: []
    };

    const [formData, setFormData] = useState<CreateMatchListing>(defaultData);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setFormData(initialData || defaultData);
            setError('');
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const days = ['Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə', 'Bazar'];
    const times = ['Səhər (08:00 - 12:00)', 'Günorta (12:00 - 18:00)', 'Axşam (18:00 - 22:00)', 'Gecə (22:00 - 02:00)'];

    const toggleDay = (day: string) => {
        setFormData(prev => ({
            ...prev,
            preferredDays: prev.preferredDays.includes(day)
                ? prev.preferredDays.filter(d => d !== day)
                : [...prev.preferredDays, day]
        }));
    };

    const toggleTime = (time: string) => {
        setFormData(prev => ({
            ...prev,
            preferredTimes: prev.preferredTimes.includes(time)
                ? prev.preferredTimes.filter(t => t !== time)
                : [...prev.preferredTimes, time]
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.preferredDays.length === 0) {
            setError('Ən azı bir gün seçilməlidir.');
            return;
        }

        if (formData.preferredTimes.length === 0) {
            setError('Ən azı bir saat intervalı seçilməlidir.');
            return;
        }

        setLoading(true);
        try {
            await onSubmit(formData);
            onClose();
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Xəta baş verdi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal" style={{ maxWidth: 500, width: '100%' }}>
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        ⚔️ Komandanı Siyahıya Əlavə Et
                    </h2>
                    <button type="button" className="modal-close" onClick={onClose}><X size={20} /></button>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: 24 }}>
                    Komandanızı "Rəqib Axtaranlar" siyahısına əlavə edərək digər komandaların sizə oyun dəvəti göndərməsinə şərait yaradın.
                </p>

                {error && (
                    <div style={{
                        background: 'rgba(255,80,80,0.12)', border: '1px solid rgba(255,80,80,0.3)',
                        borderRadius: 8, padding: '10px 14px', color: '#ff5050', fontSize: '0.85rem', marginBottom: 20
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div className="form-group">
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Users size={16} color="var(--accent)" /> Hazırda komandada neçə oyunçu var?
                        </label>
                        <input
                            type="number"
                            className="form-input"
                            min={1} max={30}
                            value={formData.currentPlayerCount}
                            onChange={(e) => setFormData(p => ({ ...p, currentPlayerCount: parseInt(e.target.value) || 1 }))}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Calendar size={16} color="var(--accent)" /> Oynamaq üçün üstün tutduğunuz günlər
                        </label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {days.map(d => (
                                <button
                                    key={d} type="button"
                                    onClick={() => toggleDay(d)}
                                    style={{
                                        padding: '8px 14px', borderRadius: 10, fontSize: '0.85rem', fontWeight: 500,
                                        border: formData.preferredDays.includes(d) ? '1px solid var(--accent)' : '1px solid var(--border)',
                                        cursor: 'pointer', transition: 'all 0.2s',
                                        background: formData.preferredDays.includes(d) ? 'rgba(99,102,241,0.15)' : 'var(--bg-body)',
                                        color: formData.preferredDays.includes(d) ? 'var(--accent)' : 'var(--text-secondary)'
                                    }}
                                >
                                    {d}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Clock size={16} color="var(--accent)" /> Üstün tutduğunuz saat intervalları
                        </label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {times.map(t => (
                                <button
                                    key={t} type="button"
                                    onClick={() => toggleTime(t)}
                                    style={{
                                        padding: '8px 14px', borderRadius: 10, fontSize: '0.85rem', fontWeight: 500,
                                        border: formData.preferredTimes.includes(t) ? '1px solid var(--accent)' : '1px solid var(--border)',
                                        cursor: 'pointer', transition: 'all 0.2s',
                                        background: formData.preferredTimes.includes(t) ? 'rgba(99,102,241,0.15)' : 'var(--bg-body)',
                                        color: formData.preferredTimes.includes(t) ? 'var(--accent)' : 'var(--text-secondary)'
                                    }}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="modal-actions" style={{ marginTop: 10 }}>
                        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>
                            İmtina
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ background: 'linear-gradient(135deg, var(--accent), #4f46e5)', border: 'none', boxShadow: '0 4px 14px rgba(99,102,241,0.3)', color: '#fff' }}>
                            {loading ? 'Siyahıya Əlavə Edilir...' : 'Siyahıya Əlavə Et'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddToMatchListModal;
