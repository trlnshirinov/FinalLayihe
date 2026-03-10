import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { teamsApi } from '../api/agent';
import type { TeamDetail } from '../types';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

// Common Football Positions Map
const POSITIONS_GRID = {
    // Goalkeeper
    'Goalkeeper': { row: 5, col: 3 },
    'GK': { row: 5, col: 3 },

    // Defenders
    'Defender': { row: 4, col: 3 },
    'CB': { row: 4, col: 3 },
    'LB': { row: 4, col: 1 },
    'RB': { row: 4, col: 5 },
    'LWB': { row: 4, col: 0 },
    'RWB': { row: 4, col: 6 },

    // Midfielders
    'Midfielder': { row: 3, col: 3 },
    'CDM': { row: 3, col: 3 },
    'CM': { row: 2, col: 3 },
    'CAM': { row: 1, col: 3 },
    'LM': { row: 2, col: 1 },
    'RM': { row: 2, col: 5 },

    // Forwards
    'Forward': { row: 0, col: 3 },
    'ST': { row: 0, col: 3 },
    'CF': { row: 0, col: 3 },
    'LW': { row: 0, col: 1 },
    'RW': { row: 0, col: 5 },
} as Record<string, { row: number, col: number }>;

const MyTeamPitch = () => {
    const { myTeamId } = useAuth();
    const navigate = useNavigate();
    const [team, setTeam] = useState<TeamDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!myTeamId) {
            setLoading(false);
            return;
        }

        const fetchTeam = async () => {
            try {
                const res = await teamsApi.getById(myTeamId);
                setTeam(res.data);
            } catch (err) {
                console.error("Failed to load team:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchTeam();
    }, [myTeamId]);

    if (loading) return (
        <div className="page-content">
            <div className="loading-wrapper"><div className="spinner" /><span>Komanda Yüklənir...</span></div>
        </div>
    );

    if (!myTeamId || !team) return (
        <div className="page-content" style={{ textAlign: 'center', marginTop: '40px' }}>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '16px' }}>Hələ ki, hər hansı bir komandaya üzv deyilsiniz.</h2>
            <button className="btn btn-primary" onClick={() => navigate('/teams')}>Komandalar Siyahısına Bax</button>
        </div>
    );

    // Group players by position if multiple have the same position
    const renderPlayers = () => {
        const allPlayers = [
            ...team.roster,
            { userId: team.captain.userId, fullName: team.captain.fullName, position: team.roster.find(r => r.userId === team.captain.userId)?.position || 'Captain (Mövcud deyil)' }
        ];

        // Ensure we don't render captain twice if they are somehow also in the roster array
        const uniquePlayers = Array.from(new Map(allPlayers.map(p => [p.userId, p])).values());

        return uniquePlayers.map((player) => {
            const posData = POSITIONS_GRID[player.position] || { row: 6, col: 3 }; // Default if unknown

            return (
                <div
                    key={player.userId}
                    style={{
                        position: 'absolute',
                        // 6 rows (0 to 5) -> percentage
                        top: `${(posData.row / 5) * 85 + 5}%`,
                        // 7 cols (0 to 6) -> percentage
                        left: `${(posData.col / 6) * 85 + 5}%`,
                        transform: 'translate(-50%, -50%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        zIndex: 10
                    }}
                >
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary-color)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                        border: '2px solid #fff'
                    }}>
                        {player.fullName.charAt(0)}
                    </div>
                    <div style={{
                        marginTop: '4px',
                        backgroundColor: 'rgba(0,0,0,0.7)',
                        color: 'white',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        whiteSpace: 'nowrap'
                    }}>
                        {player.fullName.split(' ')[0]}
                    </div>
                    <div style={{
                        color: '#fbbf24', // Goldish generic text
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                    }}>
                        {player.position}
                    </div>
                </div>
            );
        });
    };

    return (
        <div className="page-content" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <button className="back-btn" onClick={() => navigate(-1)}>
                <ArrowLeft size={16} /> Geri
            </button>

            <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{team.name} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>- Taktiki Düzülüş</span></h1>
                <button className="btn btn-outline btn-sm" onClick={() => navigate(`/teams/${team.id}`)}>Komanda Səhifəsi</button>
            </div>

            <div style={{
                position: 'relative',
                width: '100%',
                maxWidth: '600px',
                height: '800px', // Vertical mobile pitch 
                margin: '0 auto',
                backgroundColor: '#2e7d32', // Green grass
                backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
                `,
                backgroundSize: '100% 10%, 10% 100%', // Mowed grass effect
                border: '4px solid #fff',
                borderRadius: '8px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
                overflow: 'hidden'
            }}>
                {/* Center Circle */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '120px',
                    height: '120px',
                    border: '3px solid rgba(255,255,255,0.6)',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -50%)'
                }} />

                {/* Center Line */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: 0,
                    width: '100%',
                    height: '3px',
                    backgroundColor: 'rgba(255,255,255,0.6)',
                    transform: 'translateY(-50%)'
                }} />

                {/* Top Penalty Area */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: '20%',
                    width: '60%',
                    height: '15%',
                    border: '3px solid rgba(255,255,255,0.6)',
                    borderTop: 'none'
                }} />

                {/* Bottom Penalty Area */}
                <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: '20%',
                    width: '60%',
                    height: '15%',
                    border: '3px solid rgba(255,255,255,0.6)',
                    borderBottom: 'none'
                }} />

                {renderPlayers()}
            </div>
        </div>
    );
};

export default MyTeamPitch;
