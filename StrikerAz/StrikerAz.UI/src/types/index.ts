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
    playablePositions?: string;
    playableLocations?: string;
    averageRating: number;
    totalRatings: number;
    canRate: boolean;
    role: string;
    isBanned: boolean;
}

export interface UpdateProfileRequest {
    fullName: string;
    mobileNumber: string;
    age: number;
    position: string;
    playablePositions?: string;
    playableLocations?: string;
}

// ─── Team Types ───────────────────────────────────────────────────────────────
export interface CaptainInfo {
    id?: string;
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
    logoUrl?: string;
    captainName: string;
    currentPlayerCount: number;
    targetPlayerCount: number;
    openPositions: string[];
    averageAge: number;
}

export interface Team {
    id: string;
    name: string;
    description: string;
    captain: {
        userId: string;
        fullName: string;
    };
    roster: Array<{
        userId: string;
        fullName: string;
        position: string;
    }>;
    openPositions: string[];
    requiredPositions?: Record<string, number>;
    averageAge: number;
    targetPlayerCount: number;
    logoUrl?: string;
}

export interface TeamDetail {
    id: string;
    name: string;
    description: string;
    logoUrl?: string;
    captain: CaptainInfo;
    roster: RosterMember[];
    openPositions: string[];
    averageAge: number;
    targetPlayerCount: number;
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
    requiredPositions: Record<string, number>;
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

// ─── Match Listing Types ──────────────────────────────────────────────────────
export interface MatchListingItem {
    id: string;
    teamId: string;
    teamName: string;
    captainName: string;
    currentPlayerCount: number;
    preferredDays: string[];
    preferredTimes: string[];
    createdAt: string;
}

export interface CreateMatchListing {
    currentPlayerCount: number;
    preferredDays: string[];
    preferredTimes: string[];
}

export interface PlayerSummary {
    id: string;
    strikerAzId: string;
    fullName: string;
    email: string;
    mobileNumber?: string;
    age?: number;
    position?: string;
    profilePictureUrl?: string;
    playablePositions?: string;
    playableLocations?: string;
    averageRating: number;
    totalRatings: number;
    canRate: boolean;
}

// ─── Admin Types ──────────────────────────────────────────────────────────────
export interface UserAdminResponse {
    id: string;
    strikerAzId: string;
    fullName: string;
    email: string;
    role: string;
    isBanned: boolean;
    createdAt: string;
}

export interface CarouselItemResponse {
    id: string;
    title: string;
    description?: string;
    imageUrl: string;
    orderIndex: number;
}

export interface ReportRequest {
    reason: string;
}

export interface ResolveReportRequest {
    adminReply?: string;
    banReportedUser: boolean;
}

export interface ReportResponse {
    id: string;
    reporterUserId: string;
    reporterName: string;
    reportedUserId?: string;
    reportedUserName?: string;
    reportedTeamId?: string;
    reportedTeamName?: string;
    reason: string;
    status: string;
    adminReply?: string;
    createdAt: string;
}
