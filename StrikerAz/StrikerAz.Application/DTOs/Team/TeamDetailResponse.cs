public record TeamDetailResponse(
    Guid Id,
    string Name,
    string Description,
    CaptainInfo Captain,
    List<RosterMember> Roster,
    List<string> OpenPositions,
    Dictionary<string, int> RequiredPositions,
    double AverageAge,
    int TargetPlayerCount,
    string? LogoUrl
);