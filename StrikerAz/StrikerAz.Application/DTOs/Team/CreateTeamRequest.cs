public record CreateTeamRequest(
    string Name,
    string Description,
    int TargetPlayerCount,
    Dictionary<string, int> RequiredPositions
);