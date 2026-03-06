import { useNavigate } from 'react-router-dom';
import type { TeamSummary } from '../types';
import { Users, ArrowRight } from 'lucide-react';

interface Props {
    team: TeamSummary;
}

const TeamCard = ({ team }: Props) => {
    const navigate = useNavigate();
    const fillPct = Math.min(100, (team.currentPlayerCount / team.targetPlayerCount) * 100);

    return (
        <div className="team-card" onClick={() => navigate(`/teams/${team.id}`)}>
            <div className="team-card-header">
                <div>
                    <div className="team-card-name">{team.name}</div>
                    <div className="team-card-captain">⚽ {team.captainName}</div>
                </div>
                <ArrowRight size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '8px 0', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {team.description}
            </p>

            <div className="team-progress">
                <div className="team-progress-label">
                    <span><Users size={12} style={{ display: 'inline', marginRight: 4 }} />{team.currentPlayerCount} oyunçu</span>
                    <span>Hədəf: {team.targetPlayerCount}</span>
                </div>
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${fillPct}%` }} />
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div className="positions-row" style={{ margin: 0 }}>
                    {team.openPositions.slice(0, 3).map(pos => (
                        <span key={pos} className="position-badge">{pos}</span>
                    ))}
                    {team.openPositions.length > 3 && (
                        <span className="position-badge">+{team.openPositions.length - 3}</span>
                    )}
                </div>
                <span className="avg-age-badge">Ort. {team.averageAge.toFixed(1)} yaş</span>
            </div>
        </div>
    );
};

export default TeamCard;
