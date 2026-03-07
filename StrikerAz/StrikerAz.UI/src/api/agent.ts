import axios from 'axios';
import type {
    LoginRequest, LoginResponse, RegisterRequest, RegisterResponse,
    RefreshTokenRequest, ForgotPasswordRequest,
    UserProfile, UpdateProfileRequest,
    TeamSummary, TeamDetail, CreateTeamRequest, UpdateTeamRequest,
    ApplyToTeamRequest, JoinRequestResponse,
    NotificationItem,
    MatchRequestItem, CreateMatchRequest, RespondMatchRequest
} from '../types';

const agent = axios.create({
    baseURL: 'https://localhost:7091/api',
});

// ─── Request Interceptor: Bearer token əlavə et ───────────────────────────────
agent.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ─── Response Interceptor: 401 gəldikdə refresh et ──────────────────────────
agent.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true;
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                try {
                    const res = await axios.post<LoginResponse>(
                        'https://localhost:7091/api/auth/refresh',
                        { refreshToken }
                    );
                    localStorage.setItem('accessToken', res.data.accessToken);
                    localStorage.setItem('refreshToken', res.data.refreshToken);
                    original.headers.Authorization = `Bearer ${res.data.accessToken}`;
                    return agent(original);
                } catch {
                    localStorage.clear();
                    window.location.href = '/login';
                }
            }
        }
        return Promise.reject(error);
    }
);

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authApi = {
    register: (data: RegisterRequest) =>
        agent.post<RegisterResponse>('/auth/register', data),
    login: (data: LoginRequest) =>
        agent.post<LoginResponse>('/auth/login', data),
    logout: (refreshToken: string) =>
        agent.post('/auth/logout', { refreshToken }),
    refresh: (data: RefreshTokenRequest) =>
        agent.post<LoginResponse>('/auth/refresh', data),
    forgotPassword: (data: ForgotPasswordRequest) =>
        agent.post('/auth/forgot-password', data),
};

// ─── Profile API ──────────────────────────────────────────────────────────────
export const profileApi = {
    getMe: () => agent.get<UserProfile>('/profile/me'),
    updateMe: (data: UpdateProfileRequest) =>
        agent.put<UserProfile>('/profile/me', data),
};

// ─── Teams API ────────────────────────────────────────────────────────────────
export const teamsApi = {
    getAll: (params?: { search?: string; position?: string; sortBy?: string }) =>
        agent.get<TeamSummary[]>('/teams', { params }),
    getById: (teamId: string) =>
        agent.get<TeamDetail>(`/teams/${teamId}`),
    getMyTeam: () =>
        agent.get<TeamDetail>('/teams/my'),
    create: (data: CreateTeamRequest) =>
        agent.post<TeamDetail>('/teams', data),
    update: (teamId: string, data: UpdateTeamRequest) =>
        agent.put<TeamDetail>(`/teams/${teamId}`, data),
    delete: (teamId: string) =>
        agent.delete(`/teams/${teamId}`),
    apply: (teamId: string, data: ApplyToTeamRequest) =>
        agent.post(`/teams/${teamId}/apply`, data),
    getRequests: (teamId: string) =>
        agent.get<JoinRequestResponse[]>(`/teams/${teamId}/requests`),
    acceptRequest: (teamId: string, requestId: string) =>
        agent.post(`/teams/${teamId}/requests/${requestId}/accept`),
    rejectRequest: (teamId: string, requestId: string) =>
        agent.post(`/teams/${teamId}/requests/${requestId}/reject`),
};

// ─── Notifications API ────────────────────────────────────────────────────────
export const notificationsApi = {
    getAll: () => agent.get<NotificationItem[]>('/notifications'),
    getUnreadCount: () => agent.get<{ count: number }>('/notifications/unread-count'),
    markAllRead: () => agent.post('/notifications/mark-read', {}),
};

// ─── Match Requests API ───────────────────────────────────────────────────────
export const matchRequestsApi = {
    create: (data: CreateMatchRequest) =>
        agent.post<MatchRequestItem>('/matchrequests', data),
    getTeamRequests: (teamId: string) =>
        agent.get<MatchRequestItem[]>(`/matchrequests/team/${teamId}`),
    respond: (id: string, data: RespondMatchRequest) =>
        agent.put<MatchRequestItem>(`/matchrequests/${id}/respond`, data),
};

export default agent;