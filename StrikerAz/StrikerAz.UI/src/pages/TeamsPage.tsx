import { useState, useEffect, useCallback } from 'react';
import { teamsApi, playersApi, matchListingsApi } from '../api/agent';
import type { TeamSummary, PlayerSummary, MatchListingItem, CreateMatchListing } from '../types';
import TeamCard from '../components/TeamCard';
import CreateTeamModal from '../components/CreateTeamModal';
import AddToMatchListModal from '../components/AddToMatchListModal';
import ChallengeTeamModal from '../components/ChallengeTeamModal';
import PlayerDetailModal from '../components/PlayerDetailModal';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, Users, Swords, Contact2, Calendar, Clock, CheckCircle2 } from 'lucide-react';

const POSITIONS = ['', 'Qapıçı', 'Müdafiəçi', 'Yarımmüdafiəçi', 'Hücumçu', 'Qanad'];
const SORT_OPTIONS = [
    { value: '', label: 'Sıralama' },
    { value: 'name', label: 'Ad' },
    { value: 'age', label: 'Ort. Yaş' },
];

const TeamsPage = () => {
    const { myTeamId, refreshMyTeam } = useAuth();

    // Tabs state
    const [activeTab, setActiveTab] = useState<'teams' | 'players' | 'matchListings'>('teams');

    // Data states
    const [teams, setTeams] = useState<TeamSummary[]>([]);
    const [players, setPlayers] = useState<PlayerSummary[]>([]);
    const [matchListings, setMatchListings] = useState<MatchListingItem[]>([]);

    // Loading states
    const [loadingTeams, setLoadingTeams] = useState(true);
    const [loadingPlayers, setLoadingPlayers] = useState(true);
    const [loadingListings, setLoadingListings] = useState(true);

    // Teams Filters
    const [search, setSearch] = useState('');
    const [position, setPosition] = useState('');
    const [sortBy, setSortBy] = useState('');

    // Modals
    const [showCreateTeam, setShowCreateTeam] = useState(false);
    const [showAddListing, setShowAddListing] = useState(false);
    const [selectedPlayer, setSelectedPlayer] = useState<PlayerSummary | null>(null);
    const [challengeTarget, setChallengeTarget] = useState<{ id: string, name: string, preferredDays?: string[], preferredTimes?: string[] } | null>(null);

    // ─── Fetch Data ───
    const fetchTeams = useCallback(async () => {
        setLoadingTeams(true);
        try {
            const res = await teamsApi.getAll({ search: search || undefined, position: position || undefined, sortBy: sortBy || undefined });
            setTeams(res.data);
        } catch (err) { console.error(err); }
        finally { setLoadingTeams(false); }
    }, [search, position, sortBy]);

    const fetchPlayers = useCallback(async () => {
        setLoadingPlayers(true);
        try {
            const res = await playersApi.getAll();
            setPlayers(res.data);
        } catch (err) { console.error(err); }
        finally { setLoadingPlayers(false); }
    }, []);

    const fetchMatchListings = useCallback(async () => {
        setLoadingListings(true);
        try {
            const res = await matchListingsApi.getAll();
            setMatchListings(res.data);
        } catch (err) { console.error(err); }
        finally { setLoadingListings(false); }
    }, []);

    // Initial loads
    useEffect(() => {
        const delay = setTimeout(fetchTeams, 400);
        return () => clearTimeout(delay);
    }, [fetchTeams]);

    useEffect(() => {
        if (activeTab === 'players' && players.length === 0) fetchPlayers();
        if (activeTab === 'matchListings' && matchListings.length === 0) fetchMatchListings();
    }, [activeTab, fetchPlayers, fetchMatchListings, players.length, matchListings.length]);

    // Handle Match Listing Creation
    const handleAddListing = async (data: CreateMatchListing) => {
        await matchListingsApi.upsert(data);
        await fetchMatchListings();
    };

    const handleRemoveListing = async () => {
        if (!window.confirm("Komandanızı siyahıdan silmək istədiyinizə əminsiniz?")) return;
        try {
            await matchListingsApi.remove();
            await fetchMatchListings();
        } catch (err: any) {
            alert(err?.response?.data?.message || 'Xəta baş verdi');
        }
    };

    const hasListing = myTeamId && matchListings.some(l => l.teamId === myTeamId);

    return (
        <div className="page-content">
            <div className="page-header" style={{ marginBottom: 16 }}>
                <div>
                    <h1 className="page-title">Kəşf Et</h1>
                    <p className="page-subtitle">Komandalar, oyunçular və oyun yoldaşları tapın</p>
                </div>
            </div>

            {/* ─── TABS ─── */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 24, background: 'var(--bg-card)', borderRadius: 12, padding: 6, overflowX: 'auto' }}>
                <button onClick={() => setActiveTab('teams')} style={{
                    padding: '10px 20px', borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
                    background: activeTab === 'teams' ? 'var(--accent)' : 'transparent',
                    color: activeTab === 'teams' ? '#fff' : 'var(--text-secondary)',
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0
                }}>
                    <Users size={18} /> Komandalar
                </button>
                <button onClick={() => setActiveTab('players')} style={{
                    padding: '10px 20px', borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
                    background: activeTab === 'players' ? 'var(--accent)' : 'transparent',
                    color: activeTab === 'players' ? '#fff' : 'var(--text-secondary)',
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0
                }}>
                    <Contact2 size={18} /> Futbolçular
                </button>
                <button onClick={() => setActiveTab('matchListings')} style={{
                    padding: '10px 20px', borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
                    background: activeTab === 'matchListings' ? 'var(--accent)' : 'transparent',
                    color: activeTab === 'matchListings' ? '#fff' : 'var(--text-secondary)',
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0
                }}>
                    <Swords size={18} /> Oyun Axtaranlar
                </button>
            </div>


            {/* ─── TAB CONTENT: TEAMS ─── */}
            {activeTab === 'teams' && (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                        <div className="filters-row" style={{ flex: 1, margin: 0 }}>
                            <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input className="search-input" placeholder="Komanda axtar..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
                            </div>
                            <select className="filter-select" value={position} onChange={e => setPosition(e.target.value)}>
                                {POSITIONS.map(p => <option key={p} value={p}>{p || 'Bütün mövqelər'}</option>)}
                            </select>
                            <select className="filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </div>
                        {!myTeamId && (
                            <button className="btn btn-primary" onClick={() => setShowCreateTeam(true)}>
                                <Plus size={16} /> Komanda Yarat
                            </button>
                        )}
                    </div>

                    {loadingTeams ? (
                        <div className="loading-wrapper"><div className="spinner" /><span>Komandalar yüklənir...</span></div>
                    ) : teams.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">⚽</div>
                            <h3>Komanda tapılmadı</h3>
                            <p>{(search || position) ? "Axtarış parametrlərini dəyişin." : "Sistemdə hələ heç bir komanda yoxdur."}</p>
                        </div>
                    ) : (
                        <div className="teams-grid">
                            {teams.map(team => <TeamCard key={team.id} team={team} />)}
                        </div>
                    )}
                </>
            )}


            {/* ─── TAB CONTENT: PLAYERS ─── */}
            {activeTab === 'players' && (
                <>
                    {loadingPlayers ? (
                        <div className="loading-wrapper"><div className="spinner" /><span>Futbolçular yüklənir...</span></div>
                    ) : players.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon"><Contact2 size={48} /></div>
                            <h3>Futbolçu tapılmadı</h3>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                            {players.map(player => (
                                <div key={player.id}
                                    onClick={() => setSelectedPlayer(player)}
                                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: '20px', display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', transition: 'transform 0.2s', ':hover': { transform: 'translateY(-2px)' } } as any}>
                                    <div style={{ width: 50, height: 50, borderRadius: '50%', background: player.profilePictureUrl ? `url(https://localhost:7091${player.profilePictureUrl})` : 'linear-gradient(135deg, var(--accent) 0%, #818cf8 100%)', backgroundSize: 'cover', backgroundPosition: 'center', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 700, boxShadow: '0 4px 12px rgba(99,102,241,0.2)' }}>
                                        {!player.profilePictureUrl && player.fullName.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>{player.fullName}</h3>
                                        <div style={{ display: 'flex', gap: 12, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                            {player.position && <span style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4 }}>{player.position}</span>}
                                            {player.age && <span style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4 }}>{player.age} yaş</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}


            {/* ─── TAB CONTENT: MATCH LISTINGS ─── */}
            {activeTab === 'matchListings' && (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 16 }}>
                        <div style={{ flex: 1, minWidth: 280 }}>
                            <h2 style={{ fontSize: '1.4rem', margin: '0 0 8px', color: 'var(--text-primary)', fontWeight: 800 }}>Rəqib Axtaran Komandalar</h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>Mövcud komandalara oyun dəvəti göndərin və ya öz komandanızı siyahıya əlavə edin.</p>
                        </div>
                        {myTeamId && (
                            <button
                                className="btn"
                                onClick={() => hasListing ? handleRemoveListing() : setShowAddListing(true)}
                                style={{
                                    background: hasListing ? 'rgba(239,68,68,0.1)' : 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                                    color: hasListing ? '#ef4444' : '#ffffff',
                                    border: hasListing ? '1px solid rgba(239,68,68,0.3)' : 'none',
                                    padding: '12px 24px',
                                    borderRadius: 12,
                                    fontWeight: 700,
                                    fontSize: '0.95rem',
                                    letterSpacing: '0.3px',
                                    boxShadow: hasListing ? 'none' : '0 8px 20px rgba(99,102,241,0.35)',
                                    transform: 'translateY(0)',
                                    transition: 'all 0.3s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8
                                }}
                                onMouseEnter={e => {
                                    if (!hasListing) {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = '0 12px 24px rgba(99,102,241,0.45)';
                                    }
                                }}
                                onMouseLeave={e => {
                                    if (!hasListing) {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 8px 20px rgba(99,102,241,0.35)';
                                    }
                                }}
                            >
                                {hasListing ? 'Siyahıdan Çıxart' : <><Swords size={18} /> Mənim Komandamı Siyahıya Əlavə Et</>}
                            </button>
                        )}
                    </div>

                    {loadingListings ? (
                        <div className="loading-wrapper"><div className="spinner" /><span>Siyahı yüklənir...</span></div>
                    ) : matchListings.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon"><Swords size={48} /></div>
                            <h3>Hələ heç bir rəqib yoxdur</h3>
                            {myTeamId && <p>İlk komandanı siz əlavə edin!</p>}
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
                            {matchListings.map(listing => {
                                const isMyTeam = listing.teamId === myTeamId;
                                return (
                                    <div key={listing.id} style={{
                                        background: isMyTeam ? 'rgba(99,102,241,0.03)' : 'var(--bg-card)',
                                        border: isMyTeam ? '1px solid var(--accent)' : '1px solid rgba(255,255,255,0.08)',
                                        borderRadius: 16, padding: '24px', position: 'relative', overflow: 'hidden',
                                        boxShadow: isMyTeam ? '0 0 0 1px var(--accent), 0 4px 20px rgba(99,102,241,0.15)' : '0 8px 16px rgba(0,0,0,0.1)',
                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                    }}
                                        className="match-listing-card"
                                        onMouseEnter={e => {
                                            if (!isMyTeam) {
                                                e.currentTarget.style.transform = 'translateY(-2px)';
                                                e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.15)';
                                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
                                            }
                                        }}
                                        onMouseLeave={e => {
                                            if (!isMyTeam) {
                                                e.currentTarget.style.transform = 'translateY(0)';
                                                e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
                                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                                            }
                                        }}
                                    >
                                        {isMyTeam && (
                                            <div style={{ position: 'absolute', top: 0, right: 0, background: 'var(--accent)', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '4px 12px', borderBottomLeftRadius: 12 }}>
                                                SİZİN KOMANDA
                                            </div>
                                        )}

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                                            <div>
                                                <h3 style={{ margin: '0 0 4px', fontSize: '1.3rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    {listing.teamName} {!isMyTeam && <CheckCircle2 size={16} color="#22c55e" />}
                                                </h3>
                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Kapitan: <span style={{ color: 'var(--text-secondary)' }}>{listing.captainName}</span></span>
                                            </div>
                                            <div style={{ background: isMyTeam ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.05)', color: isMyTeam ? '#818cf8' : 'var(--text-secondary)', padding: '6px 12px', borderRadius: 8, fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <Users size={16} /> {listing.currentPlayerCount} oyunçu
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                                            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                                <Calendar size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                                    {listing.preferredDays.map(d => <span key={d} style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.06)', padding: '4px 10px', borderRadius: 6, color: 'var(--text-primary)', fontWeight: 500 }}>{d}</span>)}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                                <Clock size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                                    {listing.preferredTimes.map(t => <span key={t} style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.06)', padding: '4px 10px', borderRadius: 6, color: 'var(--text-primary)', fontWeight: 500 }}>{t}</span>)}
                                                </div>
                                            </div>
                                        </div>

                                        {!isMyTeam && myTeamId && (
                                            <button
                                                onClick={() => setChallengeTarget({ id: listing.teamId, name: listing.teamName, preferredDays: listing.preferredDays, preferredTimes: listing.preferredTimes })}
                                                style={{
                                                    width: '100%', padding: '12px', borderRadius: 10, border: 'none',
                                                    background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem',
                                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                                    transition: 'all 0.2s', borderTop: '1px solid rgba(255,255,255,0.05)',
                                                }}
                                                onMouseEnter={e => {
                                                    e.currentTarget.style.background = 'var(--text-primary)';
                                                    e.currentTarget.style.color = 'var(--bg-body)';
                                                }}
                                                onMouseLeave={e => {
                                                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                                    e.currentTarget.style.color = 'var(--text-primary)';
                                                }}
                                            >
                                                <Swords size={18} /> Oyun Dəvəti Göndər
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}


            {/* ─── MODALS ─── */}
            {showCreateTeam && (
                <CreateTeamModal onClose={() => setShowCreateTeam(false)} onCreated={async () => { await refreshMyTeam(); fetchTeams(); }} />
            )}

            <AddToMatchListModal
                isOpen={showAddListing}
                onClose={() => setShowAddListing(false)}
                onSubmit={handleAddListing}
            />

            {challengeTarget && (
                <ChallengeTeamModal
                    targetTeamId={challengeTarget.id}
                    targetTeamName={challengeTarget.name}
                    preferredDays={challengeTarget.preferredDays}
                    preferredTimes={challengeTarget.preferredTimes}
                    onClose={() => setChallengeTarget(null)}
                    onSuccess={() => alert('Dəvət uğurla göndərildi!')}
                />
            )}

            {selectedPlayer && (
                <PlayerDetailModal player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />
            )}
        </div>
    );
};

export default TeamsPage;
