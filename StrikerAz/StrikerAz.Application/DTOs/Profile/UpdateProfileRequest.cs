public record UpdateProfileRequest(
    string FullName,
    string MobileNumber,
    int Age,
    string Position,
    string? PlayablePositions,
    string? PlayableLocations
);