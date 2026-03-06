import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { UserProfile, LoginResponse } from '../types';

interface AuthContextType {
    isAuthenticated: boolean;
    user: UserProfile | null;
    accessToken: string | null;
    login: (data: LoginResponse) => void;
    logout: () => void;
    setUser: (user: UserProfile) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [accessToken, setAccessToken] = useState<string | null>(
        localStorage.getItem('accessToken')
    );
    const [user, setUser] = useState<UserProfile | null>(null);

    const isAuthenticated = !!accessToken;

    const login = (data: LoginResponse) => {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        setAccessToken(data.accessToken);
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setAccessToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, accessToken, login, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
