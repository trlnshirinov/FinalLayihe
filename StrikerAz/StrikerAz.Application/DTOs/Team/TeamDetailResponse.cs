public record TeamDetailResponse(
    Guid Id,
    string Name,
    string Description,
    CaptainInfo Captain,
    List<RosterMember> Roster,
    List<string> OpenPositions,
    double AverageAge
);