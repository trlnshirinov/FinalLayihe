public class Notification
{
    public Guid Id { get; set; }
    public Guid RecipientUserId { get; set; }
    public string Message { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }

    // Optional metadata for actionable notifications
    public string? Type { get; set; }           // e.g. "JoinRequest"
    public Guid? RelatedId { get; set; }        // e.g. JoinRequest.Id
    public Guid? RelatedTeamId { get; set; }    // e.g. Team.Id

    // Navigation property
    public User Recipient { get; set; } = null!;
}