public record TeamSummaryResponse(
    Guid Id,
    string Name,
    string Description,
    string CaptainName,
    int CurrentPlayerCount,
    int TargetPlayerCount,
    List<string> OpenPositions,
    double AverageAge,
    string? LogoUrl
);