public interface ITeamService
{
    Task<TeamDetailResponse> CreateTeamAsync(Guid userId, CreateTeamRequest request);
    Task<List<TeamSummaryResponse>> GetTeamsAsync(string? search, string? position, string? sortBy);
    Task<TeamDetailResponse> GetTeamByIdAsync(Guid teamId);
    Task<TeamDetailResponse?> GetMyTeamAsync(Guid userId);
    Task<TeamDetailResponse> UpdateTeamAsync(Guid userId, Guid teamId, UpdateTeamRequest request);
    Task DeleteTeamAsync(Guid userId, Guid teamId);
    Task ApplyToTeamAsync(Guid userId, Guid teamId, ApplyToTeamRequest request);
    Task<List<JoinRequestResponse>> GetTeamRequestsAsync(Guid userId, Guid teamId);
    Task AcceptJoinRequestAsync(Guid userId, Guid teamId, Guid requestId);
    Task RejectJoinRequestAsync(Guid userId, Guid teamId, Guid requestId);
    Task RemoveMemberAsync(Guid userId, Guid teamId, Guid memberId);
}