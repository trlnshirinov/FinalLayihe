// ─── Auth Types ───────────────────────────────────────────────────────────────
export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    fullName: string;
    email: string;
    password: string;
    position?: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
}

export interface RegisterResponse {
    userId: string;
    strikerAzId: string;
    fullName: string;
    email: string;
}

export interface RefreshTokenRequest {
    refreshToken: string;
}

export interface ForgotPasswordRequest {
    email: string;
}

// ─── Profile Types ────────────────────────────────────────────────────────────
export interface UserProfile {
    userId: string;
    strikerAzId: string;
    fullName: string;
    email: string;
    mobileNumber?: string;
    age?: number;
    position?: string;
    profilePictureUrl?: string;
}

export interface UpdateProfileRequest {
    fullName: string;
    mobileNumber: string;
    age: number;
    position: string;
}

// ─── Team Types ───────────────────────────────────────────────────────────────
export interface CaptainInfo {
    userId: string;
    fullName: string;
}

export interface RosterMember {
    userId: string;
    fullName: string;
    position: string;
}

export interface TeamSummary {
    id: string;
    name: string;
    description: string;
    captainName: string;
    currentPlayerCount: number;
    targetPlayerCount: number;
    openPositions: string[];
    averageAge: number;
}

export interface TeamDetail {
    id: string;
    name: string;
    description: string;
    captain: CaptainInfo;
    roster: RosterMember[];
    openPositions: string[];
    averageAge: number;
}

export interface CreateTeamRequest {
    name: string;
    description: string;
    targetPlayerCount: number;
}

export interface UpdateTeamRequest {
    name: string;
    description: string;
    targetPlayerCount: number;
}

export interface ApplyToTeamRequest {
    position: string;
}

export interface JoinRequestResponse {
    id: string;
    userId: string;
    fullName: string;
    position: string;
    status: string;
    createdAt: string;
}

// ─── Notification Types ───────────────────────────────────────────────────────
export interface NotificationItem {
    id: string;
    message: string;
    isRead: boolean;
    createdAt: string;
    type?: string;           // e.g. "JoinRequest"
    relatedId?: string;      // e.g. JoinRequest ID
    relatedTeamId?: string;  // e.g. Team ID
}

// ─── Match Request Types ──────────────────────────────────────────────────────
export interface MatchRequestTeamInfo {
    id: string;
    name: string;
    captainName: string;
}

export interface MatchRequestItem {
    id: string;
    requesterTeamId: string;
    requesterTeam: MatchRequestTeamInfo;
    targetTeamId: string;
    targetTeam: MatchRequestTeamInfo;
    matchDate: string;
    location: string;
    message: string;
    status: 'Pending' | 'Accepted' | 'Rejected';
    createdAt: string;
    processedAt?: string;
}

export interface CreateMatchRequest {
    targetTeamId: string;
    matchDate: string;
    location: string;
    message: string;
}

export interface RespondMatchRequest {
    status: 'Accepted' | 'Rejected';
}

