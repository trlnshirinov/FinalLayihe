public record NotificationResponse(
    Guid Id,
    string Message,
    bool IsRead,
    DateTime CreatedAt,
    string? Type,
    Guid? RelatedId,
    Guid? RelatedTeamId
);