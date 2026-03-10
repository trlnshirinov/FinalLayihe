import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { UserProfile, LoginResponse } from '../types';
import { teamsApi, notificationsApi } from '../api/agent';

interface AuthContextType {
    isAuthenticated: boolean;
    user: UserProfile | null;
    accessToken: string | null;
    myTeamId: string | null;
    unreadCount: number;
    login: (data: LoginResponse) => void;
    logout: () => void;
    setUser: (user: UserProfile) => void;
    refreshMyTeam: () => Promise<void>;
    refreshUnreadCount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [accessToken, setAccessToken] = useState<string | null>(
        localStorage.getItem('accessToken')
    );
    const [user, setUser] = useState<UserProfile | null>(null);
    const [myTeamId, setMyTeamId] = useState<string | null>(
        localStorage.getItem('myTeamId')
    );
    const [unreadCount, setUnreadCount] = useState(0);

    const isAuthenticated = !!accessToken;

    const refreshMyTeam = async () => {
        try {
            const res = await teamsApi.getMyTeam();
            const id = res.data.id;
            setMyTeamId(id);
            localStorage.setItem('myTeamId', id);
        } catch (err: any) {
            if (err?.response?.status === 404) {
                setMyTeamId(null);
                localStorage.removeItem('myTeamId');
            }
        }
    };

    const refreshUnreadCount = async () => {
        try {
            const res = await notificationsApi.getUnreadCount();
            setUnreadCount(res.data.count);
        } catch {
            // ignore
        }
    };

    const refreshUser = async () => {
        try {
            const { profileApi } = await import('../api/agent');
            const res = await profileApi.getMe();
            setUser(res.data);
        } catch {
            // ignore
        }
    };

    // On auth load
    useEffect(() => {
        if (accessToken) {
            refreshUser();
            refreshMyTeam();
            refreshUnreadCount();
        }
    }, [accessToken]);

    // Poll unread count every 30s while authenticated
    useEffect(() => {
        if (!accessToken) return;
        const interval = setInterval(refreshUnreadCount, 30000);
        return () => clearInterval(interval);
    }, [accessToken]);

    const login = (data: LoginResponse) => {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        setAccessToken(data.accessToken);
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('myTeamId');
        setAccessToken(null);
        setUser(null);
        setMyTeamId(null);
        setUnreadCount(0);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, accessToken, myTeamId, unreadCount, login, logout, setUser, refreshMyTeam, refreshUnreadCount }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
