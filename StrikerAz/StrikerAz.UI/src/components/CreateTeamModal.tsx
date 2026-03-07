import { useState } from 'react';
import { teamsApi } from '../api/agent';
import type { CreateTeamRequest } from '../types';
import { X, Plus } from 'lucide-react';

interface Props {
    onClose: () => void;
    onCreated: () => void;
}

const CreateTeamModal = ({ onClose, onCreated }: Props) => {
    const [form, setForm] = useState<CreateTeamRequest>({
        name: '',
        description: '',
        targetPlayerCount: 11,
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: name === 'targetPlayerCount' ? Number(value) : value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await teamsApi.create(form);
            localStorage.setItem('myTeamId', res.data.id);
            onCreated();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.error ?? 'Komanda yaradılmadı.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <div className="modal-header">
                    <h2 className="modal-title">Yeni Komanda Yarat</h2>
                    <button className="modal-close" onClick={onClose}><X size={18} /></button>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Komanda Adı</label>
                        <input
                            className="form-input"
                            name="name"
                            placeholder="məs. Baku FC"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Açıqlama</label>
                        <textarea
                            className="form-input"
                            name="description"
                            placeholder="Komanda haqqında qısa məlumat..."
                            value={form.description}
                            onChange={handleChange as any}
                            rows={3}
                            style={{ resize: 'vertical' }}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Hədəf Oyunçu Sayı</label>
                        <input
                            className="form-input"
                            type="number"
                            name="targetPlayerCount"
                            min={2}
                            max={22}
                            value={form.targetPlayerCount}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-ghost" onClick={onClose}>Ləğv et</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            <Plus size={16} />
                            {loading ? 'Yaradılır...' : 'Yarat'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTeamModal;
