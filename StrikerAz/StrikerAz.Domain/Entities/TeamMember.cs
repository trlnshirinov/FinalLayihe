public class TeamMember
{
    public Guid TeamId { get; set; }
    public Guid UserId { get; set; }
    public string Position { get; set; } = string.Empty;
    public DateTime JoinedAt { get; set; }

    // Navigation properties
    public Team Team { get; set; } = null!;
    public User User { get; set; } = null!;
}