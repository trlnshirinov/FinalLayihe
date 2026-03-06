public record JoinRequestResponse(
    Guid Id,
    Guid UserId,
    string FullName,
    string Position,
    string Status,
    DateTime CreatedAt
);