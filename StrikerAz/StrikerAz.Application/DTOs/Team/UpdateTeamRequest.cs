public record CaptainInfo(Guid UserId, string FullName);
public record RosterMember(Guid UserId, string FullName, string Position);

public record UpdateTeamRequest(
    string Name,
    string Description,
    int TargetPlayerCount,
    Dictionary<string, int> RequiredPositions
);
