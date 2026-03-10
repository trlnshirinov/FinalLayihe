public record CreateMatchListingDto(
    int CurrentPlayerCount,
    List<string> PreferredDays,   // e.g. ["Monday","Wednesday","Friday"]
    List<string> PreferredTimes   // e.g. ["Morning","Evening"]
);

public record MatchListingDto(
    Guid Id,
    Guid TeamId,
    string TeamName,
    string CaptainName,
    int CurrentPlayerCount,
    List<string> PreferredDays,
    List<string> PreferredTimes,
    DateTime CreatedAt
);
