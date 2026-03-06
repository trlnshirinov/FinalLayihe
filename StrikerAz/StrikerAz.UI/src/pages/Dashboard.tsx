import { useEffect, useState } from 'react';
import { StrikerService } from '../api/agent';

const Dashboard = () => {
    const [players, setPlayers] = useState<any[]>([]);

    useEffect(() => {
        // Səhifə açılanda backend-dən oyunçuları gətirir
        StrikerService.getPlayers()
            .then(res => setPlayers(res.data))
            .catch(err => console.error("Xəta baş verdi:", err));
    }, []);

    return (
        <div>
            <h2>StrikerAz Oyunçu Siyahısı</h2>
            <ul>
                {players.map((p, index) => (
                    <li key={index}>{p.name}</li>
                ))}
            </ul>
        </div>
    );
};

export default Dashboard;