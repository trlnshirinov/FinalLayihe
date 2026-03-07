import { useState, useEffect, useCallback } from 'react';
import { teamsApi } from '../api/agent';
import type { TeamSummary } from '../types';
import TeamCard from '../components/TeamCard';
import CreateTeamModal from '../components/CreateTeamModal';
import { useAuth } from '../context/AuthContext';
import { Plus, Search } from 'lucide-react';

const POSITIONS = ['', 'Qapıçı', 'Müdafiəçi', 'Yarımmüdafiəçi', 'Hücumçu', 'Qanad'];
const SORT_OPTIONS = [
    { value: '', label: 'Sıralama' },
    { value: 'name', label: 'Ad' },
    { value: 'age', label: 'Ort. Yaş' },
];

const TeamsPage = () => {
    const { refreshMyTeam } = useAuth();
    const [teams, setTeams] = useState<TeamSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [position, setPosition] = useState('');
    const [sortBy, setSortBy] = useState('');
    const [showCreate, setShowCreate] = useState(false);


    const fetchTeams = useCallback(async () => {
        setLoading(true);
        try {
            const res = await teamsApi.getAll({ search: search || undefined, position: position || undefined, sortBy: sortBy || undefined });
            setTeams(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [search, position, sortBy]);

    useEffect(() => {
        const delay = setTimeout(fetchTeams, 400);
        return () => clearTimeout(delay);
    }, [fetchTeams]);

    return (
        <div className="page-content">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Komandalar</h1>
                    <p className="page-subtitle">{teams.length} komanda tapıldı</p>
                </div>
                <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => setShowCreate(true)}>
                    <Plus size={16} />
                    Komanda Yarat
                </button>
            </div>

            <div className="filters-row">
                <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        className="search-input"
                        placeholder="Komanda axtar..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ paddingLeft: 36 }}
                    />
                </div>
                <select className="filter-select" value={position} onChange={e => setPosition(e.target.value)}>
                    {POSITIONS.map(p => <option key={p} value={p}>{p || 'Bütün mövqelər'}</option>)}
                </select>
                <select className="filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            </div>

            {loading ? (
                <div className="loading-wrapper">
                    <div className="spinner" />
                    <span>Komandalar yüklənir...</span>
                </div>
            ) : teams.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">⚽</div>
                    <h3>Komanda tapılmadı</h3>
                    <p>Axtarış parametrlərini dəyişin və ya yeni komanda yaradın.</p>
                </div>
            ) : (
                <div className="teams-grid">
                    {teams.map(team => <TeamCard key={team.id} team={team} />)}
                </div>
            )}

            {showCreate && (
                <CreateTeamModal onClose={() => setShowCreate(false)} onCreated={async () => { await refreshMyTeam(); fetchTeams(); }} />
            )}
        </div>
    );
};

export default TeamsPage;
