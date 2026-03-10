import { useState } from 'react';
import { teamsApi } from '../api/agent';
import type { CreateTeamRequest } from '../types';
import { X, Plus, Upload } from 'lucide-react';
import { useRef } from 'react';

interface Props {
    onClose: () => void;
    onCreated: () => void;
}

interface ExtendedCreateTeamRequest extends CreateTeamRequest {
    requiredPositions: Record<string, number>;
}

const CreateTeamModal = ({ onClose, onCreated }: Props) => {
    const [form, setForm] = useState<ExtendedCreateTeamRequest>({
        name: '',
        description: '',
        targetPlayerCount: 11,
        requiredPositions: {
            'Qapıçı': 1,
            'Müdafiəçi': 4,
            'Yarımmüdafiəçi': 4,
            'Hücumçu': 2
        }
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const updatePositionCount = (pos: string, delta: number) => {
        setForm(prev => {
            const currentCount = prev.requiredPositions?.[pos] || 0;
            const newCount = Math.max(0, currentCount + delta);
            const newPositions = { ...prev.requiredPositions, [pos]: newCount };
            const newTotalCount: number = Object.values(newPositions).reduce((sum: number, count: number) => sum + count, 0);

            return {
                ...prev,
                requiredPositions: newPositions,
                targetPlayerCount: newTotalCount
            };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await teamsApi.create(form);
            const newTeamId = res.data.id;

            if (selectedFile) {
                try {
                    await teamsApi.uploadLogo(newTeamId, selectedFile);
                } catch (uploadErr) {
                    console.error("Loqo yüklənə bilmədi", uploadErr);
                    // Qeyd: Komanda yaradıldı, ancaq loqo uğursuz olduqca xəta qaytarmırıq.
                }
            }

            localStorage.setItem('myTeamId', newTeamId);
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
                    <div className="form-group" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
                        <div
                            style={{
                                width: 80, height: 80, borderRadius: 16,
                                backgroundColor: 'var(--bg-secondary)',
                                border: '1px dashed var(--border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', overflow: 'hidden', position: 'relative',
                                marginBottom: 12
                            }}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {previewUrl ? (
                                <img src={previewUrl} alt="Logo preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <div style={{ color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                                    <Upload size={24} />
                                </div>
                            )}
                        </div>
                        <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            ref={fileInputRef}
                            onChange={handleFileChange}
                        />
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Komanda Loqosu (istəyə bağlı)</span>
                    </div>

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
                        <label className="form-label" style={{ marginBottom: 12, display: 'block' }}>Tələb Olunan Mövqelər</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            {['Qapıçı', 'Müdafiəçi', 'Yarımmüdafiəçi', 'Hücumçu'].map(pos => (
                                <div key={pos} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-secondary)', padding: '10px 14px', borderRadius: 12, border: '1px solid var(--border)' }}>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>{pos}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <button type="button" onClick={() => updatePositionCount(pos, -1)} disabled={(form.requiredPositions?.[pos] || 0) === 0} style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', cursor: (form.requiredPositions?.[pos] || 0) === 0 ? 'not-allowed' : 'pointer', opacity: (form.requiredPositions?.[pos] || 0) === 0 ? 0.5 : 1 }}>-</button>
                                        <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 600 }}>{form.requiredPositions?.[pos] || 0}</span>
                                        <button type="button" onClick={() => updatePositionCount(pos, 1)} style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', cursor: 'pointer' }}>+</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="form-group" style={{ marginTop: 24, padding: '16px', background: 'rgba(99,102,241,0.05)', borderRadius: 12, border: '1px solid rgba(99,102,241,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Ümumi Oyunçu Sayı:</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent)' }}>{form.targetPlayerCount}</span>
                        </div>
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
