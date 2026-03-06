public record UserProfileResponse(
    Guid UserId,
    string StrikerAzId,
    string FullName,
    string Email,
    string? MobileNumber,
    int? Age,
    string? Position,
    string? ProfilePictureUrl
);